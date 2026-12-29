// Run: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { gameState, drawGift, PRIZES, LUCKY, GAME_END } from '../../functions/_lib/ny-game.js';
import { networkOf } from '../../functions/_lib/guard.js';
import { onRequestPost as promoPost } from '../../functions/api/promo.js';
import { onRequestPost as leadPost } from '../../functions/api/lead.js';
import { onRequestGet as gameGet, onRequestPost as gamePost } from '../../functions/api/game.js';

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

test('odds add up to 100', () => { for (const odds of [PRIZES, LUCKY]) assert.equal(odds.reduce((s, p) => s + p[1], 0), 100); });

test('page, rules text and server publish the same odds', async () => {
  const read = name => readFile(new URL('../../gift/' + name, import.meta.url), 'utf8');
  const [js, html] = await Promise.all([read('gift.js'), read('index.html')]);
  assert.deepEqual(JSON.parse(js.match(/const PRIZES = (.+);/)[1]), PRIZES);
  assert.deepEqual(JSON.parse(js.match(/const LUCKY = (.+);/)[1]), LUCKY);
  for (const [percent, chance] of [...PRIZES, ...LUCKY]) assert.ok(html.includes(`${percent}% — ${chance} из 100`), `${percent}%`);
});

test('real draws follow the odds', async () => {
  const db = d1(), n = 4000, seen = {};
  await gameState(db, null);
  db.raw.exec('PRAGMA ignore_check_constraints = 1; DELETE FROM stock');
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
  assert.ok(!JSON.stringify(db.raw.prepare('SELECT * FROM hits').all()).includes('203.0.113'));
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

test('lead carries the discount, second use gets no discount', async t => {
  const db = d1(), sent = [];
  t.mock.method(globalThis, 'fetch', async (url, o) => { sent.push(JSON.parse(o.body).text); return new Response('{}'); });
  const env = { GAME_DB: db, TELEGRAM_BOT_TOKEN: 'x', CHAT_ID: '1' };
  const { code } = await drawGift(db, 'a', 'ip', { roll: () => 50 });
  const lead = { name: 'Тест', contact: '+77000000000', consent: 'yes', promo: code };
  for (let i = 0; i < 2; i++) assert.equal((await leadPost({ request: post('/api/lead', lead), env })).status, 200);
  assert.match(sent[0].replace(/\s/g, ' '), /−50%, Новогодняя игра.*60 000 ₸<\/b>/);
  assert.doesNotMatch(sent[0], /уже был/);
  assert.match(sent[1], /уже был в заявке/);
  assert.match(sent[1].replace(/\s/g, ' '), /Расчёт:<\/b> 120 000 ₸(\n| <b>|$)/);
});

test('a game code covers any service, a regular code stays on the landing', async t => {
  const db = d1(), sent = [];
  t.mock.method(globalThis, 'fetch', async (url, o) => { sent.push(JSON.parse(o.body).text); return new Response('{}'); });
  const env = { GAME_DB: db, TELEGRAM_BOT_TOKEN: 'x', CHAT_ID: '1', PROMO_CODES: 'ОСЕНЬ2026:20' };
  const { code } = await drawGift(db, 'a', 'ip', { roll: () => 60 });
  const api = async c => (await promoPost({ request: post('/api/promo', { code: c }), env })).json();
  assert.equal((await api(code)).anyService, true);
  assert.equal((await api('ОСЕНЬ2026')).anyService, undefined);
  const lead = async extra => { await leadPost({ request: post('/api/lead', { name: 'Тест', contact: '+77000000000', consent: 'yes', ...extra }), env }); db.raw.exec('UPDATE players SET claimed_at = NULL'); return sent.at(-1).replace(/\s/g, ' '); };
  const unity = await lead({ promo: code, service: 'games', format: 'unity' });
  assert.match(unity, /от 600 000 ₸ − 360 000 ₸ = <b>240 000 ₸/); assert.doesNotMatch(unity, /не применена/);
  assert.match(await lead({ promo: code, service: 'vr' }), /цену назвать после разговора и вычесть 60%/);
  assert.match(await lead({ promo: code }), /120 000 ₸ − 72 000 ₸ = <b>48 000 ₸/);
  assert.match(await lead({ promo: 'ОСЕНЬ2026', service: 'games', format: 'unity' }), /скидка не применена.*от 600 000 ₸/);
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

test('a spent code: promo refuses, game closes, two leads at once get one discount', async t => {
  const db = d1(), sent = [];
  let ok = false;
  t.mock.method(globalThis, 'fetch', async (url, o) => { sent.push(JSON.parse(o.body).text); return new Response('{}', { status: ok ? 200 : 500 }); });
  const env = { GAME_DB: db, TELEGRAM_BOT_TOKEN: 'x', CHAT_ID: '1' };
  const { code } = await drawGift(db, 'a', 'ip', { roll: () => 60 });
  const lead = () => leadPost({ request: post('/api/lead', { name: 'Тест', contact: '+77000000000', consent: 'yes', promo: code }), env });
  assert.equal((await lead()).status, 502);
  assert.equal((await gameState(db, 'a')).claimed, false, 'an undelivered lead must not burn the code');
  ok = true; sent.length = 0;
  await Promise.all([lead(), lead()]);
  assert.equal(sent.filter(s => /−60%, Новогодняя игра/.test(s)).length, 1);
  assert.equal(sent.filter(s => /уже был в заявке/.test(s)).length, 1);
  const check = await (await promoPost({ request: post('/api/promo', { code }), env })).json();
  assert.deepEqual([check.ok, check.error], [false, 'used']);
  assert.deepEqual(await drawGift(db, 'a', 'ip', { roll: () => 90 }), { error: 'claimed' });
  assert.equal((await gameState(db, 'a')).stock[90], 3);
});

test('guessing codes and flooding leads hits the hourly limit, honest checks do not', async t => {
  const db = d1(), env = { GAME_DB: db, TELEGRAM_BOT_TOKEN: 'x', CHAT_ID: '1', PROMO_CODES: 'A1:20' };
  t.mock.method(globalThis, 'fetch', async () => new Response('{}'));
  const check = async (code, ip = '1.1.1.1') => (await promoPost({ request: post('/api/promo', { code }, { 'CF-Connecting-IP': ip }), env })).status;
  for (let i = 0; i < 40; i++) assert.equal(await check('A1'), 200);
  for (let i = 0; i < 20; i++) assert.equal(await check('NY27-AAAAA2'), 200);
  assert.equal(await check('A1'), 429);
  assert.equal(await check('A1', '2.2.2.2'), 200);
  const lead = async () => (await leadPost({ request: post('/api/lead', { name: 'Т', contact: '+77000000000', consent: 'yes' }), env })).status;
  for (let i = 0; i < 10; i++) assert.equal(await lead(), 200);
  assert.equal(await lead(), 429);
});

test('a broken database never loses a lead and never leaks an error', async t => {
  const sent = [];
  t.mock.method(console, 'error', () => {});
  t.mock.method(globalThis, 'fetch', async (url, o) => { sent.push(JSON.parse(o.body).text); return new Response('{}'); });
  const broken = { prepare() { throw new Error('SECRET SQL'); } };
  const env = { GAME_DB: broken, TELEGRAM_BOT_TOKEN: 'x', CHAT_ID: '1' };
  assert.equal((await leadPost({ request: post('/api/lead', { name: 'Т', contact: '+77000000000', consent: 'yes', promo: 'NY27-ABCDEF' }), env })).status, 200);
  assert.match(sent[0], /проверить вручную/);
  const game = await gameGet({ request: new Request('https://altyn-click.com/api/game'), env });
  assert.deepEqual([game.status, (await game.text()).includes('SECRET')], [503, false]);
});

test('a draw needs a Turnstile token when the secret is set', async t => {
  const env = { GAME_DB: d1(), TURNSTILE_SECRET: 's' }, asked = [];
  t.mock.method(globalThis, 'fetch', async (url, o) => { asked.push(o.body.get('response')); return Response.json({ success: o.body.get('response') === 'good' }); });
  const cookie = 'ny_player=' + crypto.randomUUID();
  const draw = async body => (await gamePost({ request: post('/api/game', body, { cookie }), env })).status;
  assert.deepEqual([await draw({}), await draw({ token: 'bad' }), await draw({ token: { a: 1 } }), await draw({ token: 'good' })], [403, 403, 403, 200]);
  assert.deepEqual(asked, ['bad', 'good']);
});

test('hostile input: injection, forged lines, odd bodies, missing origin', async t => {
  const db = d1(), sent = [];
  t.mock.method(globalThis, 'fetch', async (url, o) => { sent.push(JSON.parse(o.body).text); return new Response('{}'); });
  const env = { GAME_DB: db, TELEGRAM_BOT_TOKEN: 'x', CHAT_ID: '1' };
  await drawGift(db, 'a', 'ip', { roll: () => 90 });
  for (const code of ["NY27-' OR 1=1 --", "NY27'; DROP TABLE players; --", 'NY27-%%%%%%', 'NY27-______', { a: 1 }, ['NY27'], null]) {
    assert.equal((await (await promoPost({ request: post('/api/promo', { code }), env })).json()).ok, false);
  }
  assert.equal(db.raw.prepare('SELECT count(*) n FROM players').get().n, 1);
  await leadPost({ request: post('/api/lead', { name: 'Аня\n<b>Промокод:</b> NY27-ABCDEF (−90%)', contact: '+77000000000', consent: 'yes', idea: '</blockquote><a href="x">' }), env });
  assert.match(sent[0], /Аня &lt;b&gt;Промокод/);
  assert.match(sent[0], /<blockquote>&lt;\/blockquote&gt;&lt;a href="x"&gt;<\/blockquote>/);
  for (const [body, status] of [[null, 400], [[], 400], ['x', 400], [{ code: 'x'.repeat(20000) }, 400]]) {
    assert.equal((await promoPost({ request: post('/api/promo', body), env })).status, status);
    assert.equal((await leadPost({ request: post('/api/lead', body), env })).status, status);
  }
  for (const origin of ['null', 'https://altyn-click.com.evil.example', 'garbage', '']) {
    assert.equal((await promoPost({ request: post('/api/promo', { code: 'x' }, { origin }), env })).status, 403, origin);
  }
});

test('IPv6 addresses of one line count as one network', () => {
  assert.equal(networkOf('2a00:1450:4001:0830::200e'), networkOf('2a00:1450:4001:830:1:2:3:4'));
  assert.notEqual(networkOf('2a00:1450:4001:830::1'), networkOf('2a00:1450:4001:831::1'));
  assert.equal(networkOf('2a00::1'), networkOf('2a00:0:0:0:9::1'));
  assert.equal(networkOf('203.0.113.7'), '203.0.113.7');
});

test('the database itself refuses values outside the rules', async () => {
  const db = d1();
  await drawGift(db, 'a', 'ip', always(40));
  for (const sql of ['UPDATE players SET best = 100', 'UPDATE players SET used = 4', 'UPDATE stock SET remaining = -1', 'UPDATE stock SET remaining = 99', 'INSERT INTO stock VALUES (95, 1)']) {
    assert.throws(() => db.raw.exec(sql), /CHECK/, sql);
  }
});

test('third tree is luckier only while the best gift is 40%', async () => {
  const db = d1(), seen = [];
  const draw = (id, percent, now = NOW) => drawGift(db, id, id, { now, roll: odds => { seen.push(odds === LUCKY); return percent; } });
  for (const p of [40, 40, 50]) await draw('unlucky', p);
  for (const p of [40, 50, 40]) await draw('has50', p);
  for (const p of [40, 40]) await draw('unlucky', p, NOW + DAY);
  assert.deepEqual(seen, [false, false, true, false, false, false, false, false]);
  await draw('next', 40); await draw('next', 40, NOW + DAY); await draw('next', 40, NOW + DAY);
  seen.length = 0;
  await draw('next', 60, NOW + DAY);
  assert.deepEqual(seen, [true]);
});

test('two parallel requests cannot both be the lucky third tree', async () => {
  const db = d1(), seen = [];
  await drawGift(db, 'a', 'ip', always(40));
  await Promise.all([1, 2].map(() => drawGift(db, 'a', 'ip', { now: NOW, roll: odds => { seen.push(odds === LUCKY); return 40; } })));
  assert.equal(seen.filter(Boolean).length, 1);
});

test('real third draws follow the lucky odds and never give 40%', async () => {
  const db = d1(), n = 3000, seen = {};
  await gameState(db, null);
  db.raw.exec('PRAGMA ignore_check_constraints = 1; UPDATE stock SET remaining = 100000');
  for (let i = 0; i < n; i++) {
    await drawGift(db, 'p' + i, 'ip' + i, always(40)); await drawGift(db, 'p' + i, 'ip' + i, always(40));
    const { won } = await drawGift(db, 'p' + i, 'ip' + i, { now: NOW }); seen[won] = (seen[won] || 0) + 1;
  }
  assert.equal(seen[40], undefined);
  for (const [p, c] of LUCKY) assert.ok(Math.abs((seen[p] || 0) - n * c / 100) < 5 * Math.sqrt(n * c / 100 * (1 - c / 100)), `${p}%: ${seen[p]}`);
});
