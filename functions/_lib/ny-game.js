// New Year game (/gift/): gift draw and promo codes, stored in D1 (binding GAME_DB).
// Tables are created on first use, so a fresh empty database is enough.
// Every query is parameterized; CHECKs keep the published rules true even if the code has a bug.

import { networkOf } from './guard.js';

export const GAME_END = '2027-01-13'; // last day to play, Almaty time
export const CODE_DAYS = 30; // a code lives this many days after the day it was won
export const TRIES = 3; // per player per day
// Mobile carriers put many people behind one IP, so this cap only stops scripts
const TRIES_PER_IP = 30;
// Percent, chance out of 100, stock. Must match PRIZES in gift/gift.js
export const PRIZES = [[90, 2, 3], [70, 8, 7], [60, 20, 15], [50, 45, null], [40, 25, null]];
// Third tree of the day when the best gift is still 40%: doubled odds, 40% is out. Must match LUCKY in gift/gift.js
export const LUCKY = [[90, 4], [70, 16], [60, 40], [50, 40]];
const FALLBACK = 50; // replaces a limited gift that has run out

const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // no look-alikes: 0/O, 1/I/L

// Almaty is UTC+5 without daylight saving
export const almatyDay = (now = Date.now(), plusDays = 0) =>
  new Date(now + 5 * 3600e3 + plusDays * 86400e3).toISOString().slice(0, 10);

const HOUR = 3600e3;
// Attempts per network and hour outside the game itself
export const LIMITS = { promo: 20, lead: 10 };

const limitedStock = PRIZES.filter(p => p[2] !== null);
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, day TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0 CHECK (used BETWEEN 0 AND ${TRIES}),
    best INTEGER NOT NULL DEFAULT 0 CHECK (best IN (0, ${PRIZES.map(p => p[0]).join(', ')})),
    code TEXT UNIQUE, expires TEXT, claimed_at TEXT, created_at TEXT NOT NULL,
    CHECK ((best = 0) = (code IS NULL)), CHECK ((code IS NULL) = (expires IS NULL)))`,
  // `who` is a salted hash of the network, never the address itself
  'CREATE TABLE IF NOT EXISTS hits (who TEXT NOT NULL, bucket TEXT NOT NULL, used INTEGER NOT NULL, gone_at INTEGER NOT NULL, PRIMARY KEY (who, bucket))',
  `CREATE TABLE IF NOT EXISTS stock (percent INTEGER PRIMARY KEY, remaining INTEGER NOT NULL,
    CHECK (${limitedStock.map(([percent, , n]) => `(percent = ${percent} AND remaining BETWEEN 0 AND ${n})`).join(' OR ')}))`,
  'CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)',
];

const ready = new WeakSet();
async function prepare(db) {
  if (ready.has(db)) return;
  await db.batch([
    ...SCHEMA.map(sql => db.prepare(sql)),
    ...limitedStock
      .map(([percent, , n]) => db.prepare('INSERT OR IGNORE INTO stock (percent, remaining) VALUES (?, ?)').bind(percent, n)),
    db.prepare('INSERT OR IGNORE INTO meta (key, value) VALUES (?, ?)').bind('salt', crypto.randomUUID()),
    db.prepare('DELETE FROM hits WHERE gone_at < ?').bind(Date.now()),
  ]);
  ready.add(db);
}

const randomBelow = n => {
  const limit = Math.floor(2 ** 32 / n) * n; // rejection sampling keeps the published odds exact
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf); while (buf[0] >= limit);
  return buf[0] % n;
};
const newCode = () => 'NY27-' + Array.from({ length: 6 }, () => ALPHABET[randomBelow(ALPHABET.length)]).join('');

function rollPrize(odds) {
  let roll = randomBelow(100);
  return odds.find(p => (roll -= p[1]) < 0)[0];
}

async function hashIp(db, ip) {
  const { value: salt } = await db.prepare("SELECT value FROM meta WHERE key = 'salt'").first();
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + networkOf(ip)));
  return [...new Uint8Array(digest)].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
}

// Counts one attempt in a single guarded statement. Returns null when the limit is reached,
// otherwise a function that gives the attempt back
async function hit(db, ip, bucket, max, goneAt) {
  const who = await hashIp(db, ip);
  const r = await db.prepare(
    `INSERT INTO hits (who, bucket, used, gone_at) VALUES (?1, ?2, 1, ?4)
     ON CONFLICT (who, bucket) DO UPDATE SET used = used + 1 WHERE used < ?3`).bind(who, bucket, max, goneAt).run();
  return r.meta.changes
    ? () => db.prepare('UPDATE hits SET used = used - 1 WHERE who = ? AND bucket = ? AND used > 0').bind(who, bucket).run()
    : null;
}

// Hourly limit for promo checks and leads. A missing or broken database must not lose a client, so it lets through
export async function allowed(db, kind, ip, now = Date.now()) {
  const pass = async () => {};
  if (!db) return pass;
  try {
    await prepare(db);
    return await hit(db, ip, kind + ':' + Math.floor(now / HOUR), LIMITS[kind], now + 2 * HOUR);
  } catch { return pass; }
}

export async function gameState(db, id, now = Date.now()) {
  await prepare(db);
  const day = almatyDay(now);
  const [player, stock] = await Promise.all([
    id ? db.prepare('SELECT day, used, best, code, expires, claimed_at FROM players WHERE id = ?').bind(id).first() : null,
    db.prepare('SELECT percent, remaining FROM stock').all(),
  ]);
  return {
    over: day > GAME_END,
    left: TRIES - (player && player.day === day ? player.used : 0),
    best: player ? player.best : 0,
    code: player ? player.code : null,
    until: player ? player.expires : null,
    claimed: !!(player && player.claimed_at),
    stock: Object.fromEntries(stock.results.map(r => [r.percent, r.remaining])),
  };
}

// Returns { error } or { won, ...state }. `roll` is injectable for tests only.
export async function drawGift(db, id, ip, { now = Date.now(), roll = rollPrize } = {}) {
  await prepare(db);
  const day = almatyDay(now);
  if (day > GAME_END) return { error: 'over' };

  // Counters go up in single guarded statements, so parallel requests cannot buy extra tries.
  // The network goes first: a script with random cookies must not fill the players table
  const giveBack = await hit(db, ip, 'game:' + day, TRIES_PER_IP, now + 48 * HOUR);
  if (!giveBack) return { error: 'network' };
  await db.prepare('INSERT OR IGNORE INTO players (id, day, created_at) VALUES (?, ?, ?)').bind(id, day, new Date(now).toISOString()).run();
  // A code that is already in a lead is final, otherwise a second gift would hide behind a spent code
  const attempt = await db.prepare(
    `UPDATE players SET used = CASE WHEN day = ?1 THEN used + 1 ELSE 1 END, day = ?1
     WHERE id = ?2 AND claimed_at IS NULL AND (day <> ?1 OR used < ?3) RETURNING used`).bind(day, id, TRIES).first();
  if (!attempt) {
    await giveBack();
    return { error: (await gameState(db, id, now)).claimed ? 'claimed' : 'limit' };
  }

  const limited = percent => PRIZES.some(p => p[0] === percent && p[2] !== null);
  const release = percent => db.prepare('UPDATE stock SET remaining = remaining + 1 WHERE percent = ?').bind(percent).run();
  const { best } = await db.prepare('SELECT best FROM players WHERE id = ?').bind(id).first();
  // `used` comes from the counting statement itself, so parallel requests cannot both be the third tree
  let won = roll(attempt.used === TRIES && best === 40 ? LUCKY : PRIZES);
  // A limited gift leaves the stock only when it really becomes the player's best one
  let reserved = false;
  if (limited(won) && won > best) {
    const r = await db.prepare('UPDATE stock SET remaining = remaining - 1 WHERE percent = ? AND remaining > 0').bind(won).run();
    reserved = r.meta.changes > 0;
    if (!reserved) won = FALLBACK;
  }
  if (won > best) {
    // The code stays the same when the gift grows; its 30 days start again
    const saved = await db.prepare('UPDATE players SET best = ?1, code = COALESCE(code, ?2), expires = ?3 WHERE id = ?4 AND best = ?5 AND claimed_at IS NULL')
      .bind(won, newCode(), almatyDay(now, CODE_DAYS), id, best).run();
    if (saved.meta.changes) { if (limited(best)) await release(best); }
    else if (reserved) await release(won); // a parallel request changed the player first
  }
  return { won, ...await gameState(db, id, now) };
}

export const isGameCode = code => /^NY27/.test(code);

// Typed codes may miss the dash or have other case. They are rebuilt into the stored form,
// so the lookup uses the UNIQUE index instead of scanning the table
export async function findGameCode(db, raw) {
  const m = raw.toUpperCase().replace(/[\s_-]+/g, '').match(/^NY27([2-9A-HJKMNP-Z]{6})$/);
  if (!m) return null;
  await prepare(db);
  return db.prepare('SELECT code, best, expires, claimed_at FROM players WHERE code = ?').bind('NY27-' + m[1]).first();
}

// One code, one lead: only the first request gets true, even if two arrive at once
export const claimCode = async (db, code, now = Date.now()) =>
  (await db.prepare('UPDATE players SET claimed_at = ? WHERE code = ? AND claimed_at IS NULL').bind(almatyDay(now), code).run()).meta.changes > 0;

// For the request that claimed the code but could not deliver the lead
export const releaseCode = (db, code) =>
  db.prepare('UPDATE players SET claimed_at = NULL WHERE code = ?').bind(code).run();
