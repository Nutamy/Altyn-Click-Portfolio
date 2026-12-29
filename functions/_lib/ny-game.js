// New Year game (/gift/): gift draw and promo codes, stored in D1 (binding GAME_DB).
// Tables are created on first use, so a fresh empty database is enough.

export const GAME_END = '2027-01-13'; // last day to play, Almaty time
export const CODE_DAYS = 30; // a code lives this many days after the day it was won
export const TRIES = 3; // per player per day
// Mobile carriers put many people behind one IP, so this cap only stops scripts
const TRIES_PER_IP = 30;
// Percent, chance out of 100, stock. Must match PRIZES in gift/gift.js
export const PRIZES = [[90, 2, 3], [70, 8, 7], [60, 20, 15], [50, 45, null], [40, 25, null]];
// Tenge. Codes cover any service, so a large project must not lose most of its price. Must match gift/gift.js
export const MAX_OFF = 150000;
const FALLBACK = 50; // replaces a limited gift that has run out

const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // no look-alikes: 0/O, 1/I/L

// Almaty is UTC+5 without daylight saving
export const almatyDay = (now = Date.now(), plusDays = 0) =>
  new Date(now + 5 * 3600e3 + plusDays * 86400e3).toISOString().slice(0, 10);

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, day TEXT NOT NULL, used INTEGER NOT NULL DEFAULT 0,
    best INTEGER NOT NULL DEFAULT 0, code TEXT UNIQUE, expires TEXT, claimed_at TEXT, created_at TEXT NOT NULL)`,
  'CREATE TABLE IF NOT EXISTS ip_days (ip TEXT NOT NULL, day TEXT NOT NULL, used INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (ip, day))',
  'CREATE TABLE IF NOT EXISTS stock (percent INTEGER PRIMARY KEY, remaining INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)',
];

const ready = new WeakSet();
async function prepare(db) {
  if (ready.has(db)) return;
  await db.batch([
    ...SCHEMA.map(sql => db.prepare(sql)),
    ...PRIZES.filter(p => p[2] !== null)
      .map(([percent, , n]) => db.prepare('INSERT OR IGNORE INTO stock (percent, remaining) VALUES (?, ?)').bind(percent, n)),
    db.prepare('INSERT OR IGNORE INTO meta (key, value) VALUES (?, ?)').bind('salt', crypto.randomUUID()),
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

function rollPrize() {
  let roll = randomBelow(100);
  return PRIZES.find(p => (roll -= p[1]) < 0)[0];
}

async function hashIp(db, ip) {
  const { value: salt } = await db.prepare("SELECT value FROM meta WHERE key = 'salt'").first();
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ip));
  return [...new Uint8Array(digest)].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function gameState(db, id, now = Date.now()) {
  await prepare(db);
  const day = almatyDay(now);
  const [player, stock] = await Promise.all([
    id ? db.prepare('SELECT day, used, best, code, expires FROM players WHERE id = ?').bind(id).first() : null,
    db.prepare('SELECT percent, remaining FROM stock').all(),
  ]);
  return {
    over: day > GAME_END,
    left: TRIES - (player && player.day === day ? player.used : 0),
    best: player ? player.best : 0,
    code: player ? player.code : null,
    until: player ? player.expires : null,
    stock: Object.fromEntries(stock.results.map(r => [r.percent, r.remaining])),
  };
}

// Returns { error } or { won, ...state }. `roll` is injectable for tests only.
export async function drawGift(db, id, ip, { now = Date.now(), roll = rollPrize } = {}) {
  await prepare(db);
  const day = almatyDay(now);
  if (day > GAME_END) return { error: 'over' };

  // Counters go up in single guarded statements, so parallel requests cannot buy extra tries
  await db.prepare('INSERT OR IGNORE INTO players (id, day, created_at) VALUES (?, ?, ?)').bind(id, day, new Date(now).toISOString()).run();
  const attempt = await db.prepare(
    `UPDATE players SET used = CASE WHEN day = ?1 THEN used + 1 ELSE 1 END, day = ?1
     WHERE id = ?2 AND (day <> ?1 OR used < ?3)`).bind(day, id, TRIES).run();
  if (!attempt.meta.changes) return { error: 'limit' };

  const refund = () => db.prepare('UPDATE players SET used = used - 1 WHERE id = ? AND day = ? AND used > 0').bind(id, day).run();
  const network = await db.prepare(
    `INSERT INTO ip_days (ip, day, used) VALUES (?1, ?2, 1)
     ON CONFLICT (ip, day) DO UPDATE SET used = used + 1 WHERE used < ?3`).bind(await hashIp(db, ip), day, TRIES_PER_IP).run();
  if (!network.meta.changes) { await refund(); return { error: 'network' }; }

  const limited = percent => PRIZES.some(p => p[0] === percent && p[2] !== null);
  const release = percent => db.prepare('UPDATE stock SET remaining = remaining + 1 WHERE percent = ?').bind(percent).run();
  const { best } = await db.prepare('SELECT best FROM players WHERE id = ?').bind(id).first();
  let won = roll();
  // A limited gift leaves the stock only when it really becomes the player's best one
  let reserved = false;
  if (limited(won) && won > best) {
    const r = await db.prepare('UPDATE stock SET remaining = remaining - 1 WHERE percent = ? AND remaining > 0').bind(won).run();
    reserved = r.meta.changes > 0;
    if (!reserved) won = FALLBACK;
  }
  if (won > best) {
    // The code stays the same when the gift grows; its 30 days start again
    const saved = await db.prepare('UPDATE players SET best = ?1, code = COALESCE(code, ?2), expires = ?3 WHERE id = ?4 AND best = ?5')
      .bind(won, newCode(), almatyDay(now, CODE_DAYS), id, best).run();
    if (saved.meta.changes) { if (limited(best)) await release(best); }
    else if (reserved) await release(won); // a parallel request changed the player first
  }
  return { won, ...await gameState(db, id, now) };
}

export const isGameCode = code => /^NY27/.test(code);

// Typed codes may miss the dash or have other case, so both sides are compared without separators
export async function findGameCode(db, raw) {
  await prepare(db);
  const compact = raw.toUpperCase().replace(/[\s_-]+/g, '');
  return db.prepare("SELECT code, best, expires, claimed_at FROM players WHERE REPLACE(code, '-', '') = ? AND best > 0").bind(compact).first();
}

export const markClaimed = (db, code, now = Date.now()) =>
  db.prepare('UPDATE players SET claimed_at = COALESCE(claimed_at, ?) WHERE code = ?').bind(almatyDay(now), code).run();
