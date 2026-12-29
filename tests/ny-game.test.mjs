// Run: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { gameState, drawGift, PRIZES, GAME_END } from '../functions/_lib/ny-game.js';
import { onRequestPost as promoPost, SERVICES } from '../functions/api/promo.js';
import { onRequestPost as leadPost } from '../functions/api/lead.js';
import { onRequestGet as gameGet, onRequestPost as gamePost } from '../functions/api/game.js';

// Minimal D1 stand-in on top of node:sqlite
function d1() {
  const db = new DatabaseSync(':memory:');
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }),
    first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
  });
  return { raw: db, prepare: sql => stmt(sql), batch: async list => { for (const s of list) await s.run(); } };
}
const NOW = Date.parse('2026-12-30T06:00:00Z');
const DAY = 86400e3;
const always = percent => ({ now: NOW, roll: () => percent });
const post = (path, body, headers = {}) => new Request('https://altyn-click.com' + path, {
  method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://altyn-click.com', ...headers }, body: JSON.stringify(body) });

test('odds add up to 100', () => assert.equal(PRIZES.reduce((s, p) => s + p[1], 0), 100));

test('page, rules text and server publish the same odds', async () => {
  const read = name => readFile(new URL('../gift/' + name, import.meta.url), 'utf8');
  const [js, html] = await Promise.all([read('gift.js'), read('index.html')]);
  assert.deepEqual(JSON.parse(js.match(/const PRIZES = (.+);/)[1]), PRIZES);
  for (const [percent, chance] of PRIZES) assert.ok(html.includes(`${percent}% — ${chance} из 100`), `${percent}%`);
});

test('real draws follow the odds', async () => {
  const db = d1(), n = 4000, seen = {};
  db.raw.exec('CREATE TABLE stock (percent INTEGER PRIMARY KEY, remaining INTEGER NOT NULL)');
  for (const [p, , stock] of PRIZES) if (stock !== null) db.raw.exec(`INSERT INTO stock VALUES (${p}, ${n})`);
  for (let i = 0; i < n; i++) { const { won } = await drawGift(db, 'p' + i, 'ip' + i, { now: NOW }); seen[won] = (seen[won] || 0) + 1; }
  // Five standard deviations: a wrong table fails, bad luck practically never does
  for (const [p, c] of PRIZES) assert.ok(Math.abs((seen[p] || 0) - n * c / 100) < 5 * Math.sqrt(n * c / 100 * (1 - c / 100)), `${p}%: ${seen[p]}`);
});

test('three draws a day, next day three more', async () => {
  const db = d1();
  for (let i = 0; i < 3; i++) assert.equal((await drawGift(db, 'a', 'ip', always(40))).left, 2 - i);
  assert.deepEqual(await drawGift(db, 'a', 'ip', always(90)), { error: 'limit' });
  assert.equal((await drawGift(db, 'a', 'ip', { now: NOW + DAY, roll: () => 40 })).left, 2);
});

test('parallel draws cannot exceed the limit', async () => {
  const db = d1();
  const r = await Promise.all(Array.from({ length: 10 }, () => drawGift(db, 'a', 'ip', always(40))));
  assert.equal(r.filter(x => x.won).length, 3);
});

test('best gift is kept, code is stable, term is 30 days from the best win', async () => {
  const db = d1();
  const a = await drawGift(db, 'a', 'ip', always(50));
  assert.equal(a.until, '2027-01-29');
  const lower = await drawGift(db, 'a', 'ip', { now: NOW + DAY, roll: () => 40 });
  assert.deepEqual([lower.won, lower.best, lower.code, lower.until], [40, 50, a.code, '2027-01-29']);
  const higher = await drawGift(db, 'a', 'ip', { now: NOW + 14 * DAY, roll: () => 60 });
  assert.deepEqual([higher.best, higher.code, higher.until], [60, a.code, '2027-02-12']);
});

test('stock runs out into 50% and returns when the player upgrades', async () => {
  const db = d1();
  await gameState(db, 'a', NOW); // creates the tables
  db.raw.exec('UPDATE stock SET remaining = 1');
  assert.equal((await drawGift(db, 'a', 'ip', always(90))).stock[90], 0);
  assert.equal((await drawGift(db, 'b', 'ip', always(90))).won, 50);
  await drawGift(db, 'c', 'ip', always(60));
  const up = await drawGift(db, 'c', 'ip', always(70));
  assert.deepEqual([up.stock[60], up.stock[70]], [1, 0]);
  // A gift below the current best must not consume stock
  assert.equal((await drawGift(db, 'a', 'ip', always(60))).stock[60], 1);
});

test('game closes after the last day in Almaty', async () => {
  const db = d1();
  const last = Date.parse(GAME_END + 'T18:59:00Z');
  assert.equal((await drawGift(db, 'a', 'ip', { now: last, roll: () => 40 })).won, 40);
  assert.deepEqual(await drawGift(db, 'a', 'ip', { now: last + 120e3, roll: () => 40 }), { error: 'over' });
  assert.equal((await gameState(db, 'a', last + 120e3)).over, true);
});

test('one network cannot farm endlessly and a refused try is refunded', async () => {
  const db = d1();
  for (let i = 0; i < 30; i++) await drawGift(db, 'p' + i, 'ip', always(40));
  assert.deepEqual(await drawGift(db, 'x', 'ip', always(40)), { error: 'network' });
  assert.equal((await gameState(db, 'x', NOW)).left, 3);
});

test('IP is never stored in clear text', async () => {
  const db = d1();
  await drawGift(db, 'a', '203.0.113.7', always(40));
  assert.ok(!JSON.stringify(db.raw.prepare('SELECT * FROM ip_days').all()).includes('203.0.113'));
});

test('promo API: live, sloppy typing, expired, unknown, regular codes', async () => {
  const db = d1();
  const env = { GAME_DB: db, PROMO_CODES: 'ОСЕНЬ2026:20' };
  const check = async code => (await promoPost({ request: post('/api/promo', { code }), env })).json();
  const { code } = await drawGift(db, 'a', 'ip', { roll: () => 60 });
  const ok = await check(code);
  assert.deepEqual([ok.ok, ok.percent, ok.code], [true, 60, code]);
  assert.ok(!('claimed' in ok) && !('game' in ok));
  assert.equal((await check(code.toLowerCase().replace('-', ' '))).code, code);
  assert.equal((await check('NY27-DEMO24')).error, 'not_found');
  assert.equal((await check('осень2026')).percent, 20);
  db.raw.exec("UPDATE players SET expires = '2026-01-01'");
  assert.equal((await check(code)).error, 'expired');
  const noDb = await promoPost({ request: post('/api/promo', { code }), env: {} });
  assert.equal((await noDb.json()).error, 'not_found');
});

test('lead carries the discount, second use of a code is flagged', async t => {
  const db = d1(), sent = [];
  t.mock.method(globalThis, 'fetch', async (url, o) => { sent.push(JSON.parse(o.body).text); return new Response('{}'); });
  const env = { GAME_DB: db, TELEGRAM_BOT_TOKEN: 'x', CHAT_ID: '1' };
  const { code } = await drawGift(db, 'a', 'ip', { roll: () => 50 });
  const lead = { name: 'Тест', contact: '+77000000000', consent: 'yes', promo: code };
  for (let i = 0; i < 2; i++) assert.equal((await leadPost({ request: post('/api/lead', lead), env })).status, 200);
  assert.match(sent[0].replace(/\s/g, ' '), /−50%, Новогодняя игра.*60 000 ₸<\/b>/);
  assert.doesNotMatch(sent[0], /уже был/);
  assert.match(sent[1], /уже был в заявке/);
});

test('a game code covers any service, a regular code stays on the landing', async t => {
  const db = d1(), sent = [];
  t.mock.method(globalThis, 'fetch', async (url, o) => { sent.push(JSON.parse(o.body).text); return new Response('{}'); });
  const env = { GAME_DB: db, TELEGRAM_BOT_TOKEN: 'x', CHAT_ID: '1', PROMO_CODES: 'ОСЕНЬ2026:20' };
  const { code } = await drawGift(db, 'a', 'ip', { roll: () => 60 });
  const api = async c => (await promoPost({ request: post('/api/promo', { code: c }), env })).json();
  assert.equal((await api(code)).anyService, true);
  assert.equal((await api('ОСЕНЬ2026')).anyService, undefined);
  const lead = async extra => { await leadPost({ request: post('/api/lead', { name: 'Тест', contact: '+77000000000', consent: 'yes', ...extra }), env }); return sent.at(-1).replace(/\s/g, ' '); };
  const game = await lead({ promo: code, service: 'game' });
  assert.match(game, /Услуга:<\/b> Игра /); assert.match(game, /вычесть 60%/); assert.doesNotMatch(game, /120 000/);
  assert.match(await lead({ promo: code, service: 'constructor' }), /Лендинг под ключ.*48 000 ₸/);
  assert.match(await lead({ promo: 'ОСЕНЬ2026', service: 'game' }), /96 000 ₸/);
});

test('lead names the ad a player came from, and nothing without tags', async t => {
  const sent = [];
  t.mock.method(globalThis, 'fetch', async (url, o) => { sent.push(JSON.parse(o.body).text); return new Response('{}'); });
  const lead = async extra => { await leadPost({ request: post('/api/lead', { name: 'Тест', contact: '+77000000000', consent: 'yes', ...extra }), env: { TELEGRAM_BOT_TOKEN: 'x', CHAT_ID: '1' } }); return sent.at(-1); };
  const game = { utm_medium: 'ny_game', utm_campaign: 'ny-game' };
  assert.match(await lead({ ...game, utm_source: 'meta', utm_content: 'rolik1' }), /Источник:<\/b> meta, rolik1\n/);
  assert.match(await lead({ ...game, utm_source: 'meta', utm_content: '<b>' }), /meta, &lt;b&gt;/);
  assert.doesNotMatch(await lead(game), /Источник/);
  assert.match(await lead({ utm_source: 'olx', utm_campaign: 'jan' }), /Источник \(utm\):<\/b> olx \/ jan/);
});

test('service list is the same in the form and on the server', async () => {
  const read = f => readFile(new URL('../' + f, import.meta.url), 'utf8');
  for (const f of ['app.js', 'i18n/en.js', 'i18n/kk.js']) {
    const block = (await read(f)).match(/services: \{([\s\S]*?)\}/)[1];
    assert.deepEqual([...block.matchAll(/(\w+): '/g)].map(m => m[1]), Object.keys(SERVICES), f);
  }
});

test('HTTP: cookie is issued, required for a draw, foreign origin refused, missing DB is 503', async () => {
  const env = { GAME_DB: d1() };
  const first = await gameGet({ request: new Request('https://altyn-click.com/api/game'), env });
  const cookie = first.headers.get('set-cookie').split(';')[0];
  assert.match(first.headers.get('set-cookie'), /HttpOnly; Secure/);
  assert.equal((await gamePost({ request: post('/api/game', {}), env })).status, 400);
  const won = await (await gamePost({ request: post('/api/game', {}, { cookie }), env })).json();
  assert.ok(won.ok && won.code.startsWith('NY27-'));
  assert.equal((await gamePost({ request: post('/api/game', {}, { cookie, origin: 'https://evil.example' }), env })).status, 403);
  assert.equal((await gameGet({ request: new Request('https://altyn-click.com/api/game'), env: {} })).status, 503);
});
