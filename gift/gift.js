'use strict';
{
const $ = id => document.getElementById(id);
const BASE_PRICE = 120000; // must match BASE_PRICE in app.js
const METRIKA_ID = 113005383;
const SITE = 'https://altyn-click.com/';
const LIVE = /(^|\.)altyn-click\.(com|pages\.dev)$/.test(location.hostname);
// Local `wrangler pages dev` has the real API too, only without analytics
const API = LIVE || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const CODE_DAYS = 30; // must match functions/_lib/ny-game.js
// Cloudflare's public test key always passes, so local runs exercise the same path
const TURNSTILE_SITEKEY = LIVE ? '0x4AAAAAAFCLVDL4nJ79j7pJ' : '1x00000000000000000000AA';
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TRIES = 3;
// Percent, chance out of 100, stock. Must match functions/_lib/ny-game.js
const PRIZES = [[90, 2, 3], [70, 8, 7], [60, 20, 15], [50, 45, null], [40, 25, null]];
// Third tree of the day when the best gift is still 40%
const LUCKY = [[90, 4], [70, 16], [60, 40], [50, 40]];
const luckyNext = () => me.left === 1 && me.best === 40;
const money = n => n.toLocaleString('ru-RU') + '\u00a0₸';
const priceWith = percent => money(BASE_PRICE * (100 - percent) / 100);

/* ---------- Analytics: same counter as the main site, live domain only ---------- */
if (LIVE) {
  window.ym = window.ym || function () { (ym.a = ym.a || []).push(arguments); };
  ym.l = Date.now();
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + METRIKA_ID;
  document.head.append(s);
  ym(METRIKA_ID, 'init', { webvisor: true, clickmap: true, accurateTrackBounce: true, trackLinks: true });
  // Stay on the domain the visitor came to, so the promo API sees the same origin
  document.querySelectorAll('[data-home]').forEach(a => { a.href = '/'; });
}
const track = (goal, params) => { if (LIVE) ym(METRIKA_ID, 'reachGoal', goal, params); };
// Funnel before ny_start: page loaded, tree on screen, first tap. Each goal fires once per page view
addEventListener('load', () => track('ny_loaded'), { once: true });
// A quarter is enough: on a phone held sideways the tree is taller than the screen
new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); track('ny_visible'); } }, { threshold: .25 }).observe($('board'));
const firstTap = () => { if (!firstTap.done) { firstTap.done = true; track('ny_first_tap'); } };

/* ---------- Gift state: the server decides on the live site, a local draw in the preview ---------- */
const almatyDay = days => new Date(Date.now() + 5 * 3600e3 + days * 86400e3).toISOString().slice(0, 10);
const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const human = iso => Number(iso.slice(8)) + ' ' + MONTHS[iso.slice(5, 7) - 1];

let me = { left: TRIES, best: 0, code: null, until: null, stock: Object.fromEntries(PRIZES.filter(p => p[2] !== null).map(p => [p[0], p[2]])), over: false, claimed: false };
/* Turnstile proves that a browser with a person asks for the gift. It stays invisible unless Cloudflare has doubts */
const visitor = {
  ready: null,
  load() {
    return this.ready ||= new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onGiftTurnstile&render=explicit';
      const fail = () => { this.ready = null; s.remove(); reject(new Error('captcha')); };
      const timer = setTimeout(fail, 15000);
      window.onGiftTurnstile = () => { clearTimeout(timer); resolve(); };
      s.onerror = () => { clearTimeout(timer); fail(); };
      document.head.append(s);
    });
  },
  // Solving takes seconds, so a token is fetched when a tree starts and is waiting at the win.
  // Turnstile tokens live 300 s and work once
  early: null,
  prefetch() {
    const p = this.token();
    p.catch(() => {}); // a failed early token is replaced by a fresh one at the draw
    this.early = { p, at: Date.now() };
  },
  take() {
    const e = this.early;
    this.early = null;
    return e && Date.now() - e.at < 280000 ? e.p.catch(() => this.token()) : this.token();
  },
  // Shown only once the tree is lit: a checkbox in the middle of the game would pull the page away
  asked: false,
  showCheck() {
    $('tip').textContent = 'Поставьте галочку ниже, и подарок откроется.';
    $('check').scrollIntoView({ block: 'center', behavior: REDUCED ? 'auto' : 'smooth' });
  },
  // A token works once, so every draw renders a fresh widget
  async token() {
    await this.load();
    const box = document.createElement('div');
    $('check').replaceChildren(box);
    return new Promise((resolve, reject) => {
      const fail = () => reject(new Error('captcha'));
      setTimeout(fail, 90000);
      turnstile.render(box, { sitekey: TURNSTILE_SITEKEY, language: 'ru', appearance: 'interaction-only', callback: resolve, 'error-callback': fail, 'timeout-callback': fail,
        // The checkbox appears below the tree, so without a hint the game looks frozen on a phone
        'before-interactive-callback': () => { this.asked = true; if (won) this.showCheck(); } });
    });
  },
};
const api = {
  async load() {
    if (!API) return me;
    return this.read(await fetch('/api/game'));
  },
  async draw() {
    if (API) {
      const post = async token => this.read(await fetch('/api/game', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: await token }) }));
      // A refused first draw sets the player cookie, so one retry is enough
      return post(visitor.take()).catch(e => { if (e.message === 'cookie') return post(visitor.token()); throw e; });
    }
    let roll = Math.random() * 100;
    const won = (luckyNext() ? LUCKY : PRIZES).find(p => (roll -= p[1]) < 0)[0];
    return { ...me, left: me.left - 1, best: Math.max(me.best, won), until: won > me.best ? almatyDay(CODE_DAYS) : me.until, code: 'NY27-DEMO24', won };
  },
  async read(r) {
    const d = await r.json();
    if (!d.ok) throw new Error(d.error);
    return d;
  },
};

/* ---------- Puzzle ----------
   Cells form a tree shape; a random spanning tree over them is the garland.
   Ports are bits: N1 E2 S4 W8. Cells with a single port are bulbs. */
const DIRS = [[1, 0, -1, 4], [2, 1, 0, 8], [4, 0, 1, 1], [8, -1, 0, 2]];
const LEVELS = [[0, 1, 1, 2], [0, 1, 1, 2, 2], [0, 1, 2, 2, 3]]; // half-width of each row
const COLORS = ['#FFB84D', '#68DDD7', '#E9A6E7', '#8478ff', '#F38A5E']; // same order as art/bulb0..4
// Margins around the grid in the tree renders, in tiles. Must match SIDE, TOP, BOTTOM in blender/tree.py
const FRAME = { side: 1.2, top: 1.5, bottom: 2 };
const TIPS = [
  'Первая уже светит.',
  'Как заголовок на сайте: человек сразу понимает, куда попал.',
  'Как честные фото работ: им верят больше, чем словам «высокое качество».',
  'Как цена на виду: меньше пустых вопросов в переписке.',
  'Как ответ на главное сомнение: его лучше дать до звонка.',
  'Как заметная кнопка: клиенту не нужно искать, куда нажать.',
  'Как заявка в Telegram: вы видите её сразу, где бы ни были.',
  'Как быстрая загрузка: никто не ушёл, не дождавшись.',
];
const S = 60;
// Tubes are rendered once per shape and turned on the page; plates and tubes span 1.5 tiles
const SHAPES = [1, 3, 5, 7, 15];
const ART = `x="${-S * .75}" y="${-S * .75}" width="${S * 1.5}" height="${S * 1.5}"`;
const rot = (m, k) => { for (; k > 0; k--) m = ((m << 1) | (m >> 3)) & 15; return m; };
let cells, won, maxLit, level, treeStarted;

function build(rows) {
  const mid = rows[rows.length - 1];
  const map = new Map();
  rows.forEach((h, y) => { for (let x = mid - h; x <= mid + h; x++) map.set(x + ',' + y, { x, y, mask: 0, turns: 0 }); });
  const root = map.get(mid + ',0');
  root.mask = 1; // plugged into the star above
  const seen = [root];
  while (seen.length < map.size) {
    // Growing mostly from recent cells gives long wires, sometimes from random ones gives branches
    const c = Math.random() < .55 ? seen[seen.length - 1 - Math.floor(Math.random() * Math.min(3, seen.length))] : seen[Math.floor(Math.random() * seen.length)];
    const [bit, dx, dy, back] = DIRS[Math.floor(Math.random() * 4)];
    const n = map.get((c.x + dx) + ',' + (c.y + dy));
    if (!n || n.mask) continue;
    c.mask |= bit; n.mask |= back; n.parent = c;
    seen.push(n);
  }
  seen.forEach(c => { c.solution = c.mask; c.bulb = [1, 2, 4, 8].includes(c.mask); });
  // Shuffle everything except the shortest branch, so one bulb is lit from the start
  const depth = c => c.parent ? 1 + depth(c.parent) : 0;
  const first = seen.filter(c => c.bulb).sort((a, b) => depth(a) - depth(b))[0];
  const keep = new Set();
  for (let c = first; c; c = c.parent) keep.add(c);
  seen.forEach(c => {
    if (keep.has(c)) return;
    const k = [1, 2, 3].filter(k => rot(c.solution, k) !== c.solution);
    if (k.length) c.mask = rot(c.solution, k[Math.floor(Math.random() * k.length)]);
  });
  seen.grid = map; seen.mid = mid; seen.rows = rows;
  return seen;
}

function lightUp() {
  const on = new Set();
  const root = cells[0];
  const queue = root.mask & 1 ? [root] : [];
  while (queue.length) {
    const c = queue.pop();
    if (on.has(c)) continue;
    on.add(c);
    for (const [bit, dx, dy, back] of DIRS) {
      const n = c.mask & bit && cells.grid.get((c.x + dx) + ',' + (c.y + dy));
      if (n && n.mask & back) queue.push(n);
    }
  }
  return on;
}

function drawBoard() {
  const cols = cells.mid * 2 + 1, rows = cells.rows.length;
  const w = cols + FRAME.side * 2, h = rows + FRAME.top + FRAME.bottom;
  const box = `x="${-FRAME.side * S}" y="${-FRAME.top * S}" width="${w * S}" height="${h * S}"`;
  const tiles = cells.map((c, i) => {
    const mx = c.x * S + S / 2, my = c.y * S + S / 2;
    const shape = SHAPES.find(s => [0, 1, 2, 3].some(k => rot(s, k) === c.mask));
    c.base = [0, 1, 2, 3].find(k => rot(shape, k) === c.mask);
    const k = i % COLORS.length;
    const bulb = c.bulb ? `<circle class="glow" r="36" fill="url(#glow${k})"/><image href="art/bulb${k}.webp" x="-33" y="-35" width="66" height="66"/><image class="lamp" href="art/bulb${k}-on.webp" x="-33" y="-35" width="66" height="66"/>` : '';
    return `<g class="tile" data-i="${i}" tabindex="0" role="button" transform="translate(${mx} ${my})"><image class="plate" href="art/plate.webp" ${ART}/><image class="plate lamp" href="art/plate-on.webp" ${ART}/><rect class="bg" x="-28" y="-28" width="56" height="56" rx="12"/><g class="turn"><image href="art/tube${shape}.webp" ${ART}/><image class="lamp" href="art/tube${shape}-on.webp" ${ART}/></g>${bulb}</g>`;
  }).join('');
  // On phones the grid takes the full width and the tree tips may go past the screen edge
  $('board').style.width = `min(calc((100vw - 20px) * ${w / cols}), ${w * 70}px)`;
  $('board').innerHTML = `<svg viewBox="${-FRAME.side * S} ${-FRAME.top * S} ${w * S} ${h * S}" role="group" aria-label="Ёлка с гирляндой">
    <defs>${COLORS.map((c, i) => `<radialGradient id="glow${i}"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset=".45" stop-color="${c}" stop-opacity=".4"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}
    <radialGradient id="aura"><stop offset="0" stop-color="#FFD58A" stop-opacity=".85"/><stop offset=".3" stop-color="#FFB84D" stop-opacity=".3"/><stop offset="1" stop-color="#FFB84D" stop-opacity="0"/></radialGradient></defs>
    <image href="art/tree${level}.webp" ${box}/><image class="tree-lit" href="art/tree${level}-lit.webp" ${box}/>
    <circle class="star" cx="${cols * S / 2}" cy="${-.72 * S}" r="80" fill="url(#aura)"/>${tiles}</svg>`;
  $('board').querySelectorAll('.tile').forEach(el => { cells[el.dataset.i].el = el; });
  $('total').textContent = cells.filter(c => c.bulb).length;
}

function refresh() {
  const on = lightUp();
  cells.forEach(c => {
    c.el.classList.toggle('on', on.has(c));
    c.el.querySelector('.turn').style.transform = `rotate(${(c.base + c.turns) * 90}deg)`;
    c.el.setAttribute('aria-label', `${c.bulb ? 'Лампочка' : 'Провод'}, ряд ${c.y + 1}, место ${c.x - cells.mid + cells.rows[c.y] + 1}, ${on.has(c) ? 'горит' : 'не горит'}`);
  });
  const lit = cells.filter(c => c.bulb && on.has(c)).length;
  $('lit').textContent = lit;
  // The tree itself warms up with every bulb and shines fully only when the garland is complete
  const done = on.size === cells.length;
  $('board').querySelector('.tree-lit').style.opacity = done ? 1 : (lit - 1) / cells.filter(c => c.bulb).length * .6;
  if (lit > maxLit) { maxLit = lit; $('tip').textContent = TIPS[(lit - 1) % TIPS.length]; }
  if (done) win();
}

function turn(c, k = 1) {
  if (won) return;
  firstTap(); // hints and the keyboard start the game too
  // The coach that was on screen before the first move tells whether the hints helped
  const coachSeen = coach.demoed ? 'demo' : coach.shows ? 'hint' : 'none';
  coachStop();
  if (!turn.started) { turn.started = true; track('ny_start', { coach: coachSeen }); }
  if (!treeStarted) { treeStarted = true; if (API && me.left > 0 && !me.over && !me.claimed) visitor.prefetch(); }
  spin(c, k);
}

function spin(c, k) {
  c.mask = rot(c.mask, k);
  c.turns += k;
  refresh();
}

/* ---------- Coach ----------
   Webvisor on 30 Dec: TikTok visitors looked at the tree for up to five minutes and never touched it.
   An idle first-time player gets a finger, a glowing tile and a turn arrow on the tile that lights
   the next part of the garland, then one demo turn. Any touch of the tree ends it for this page view. */
const COACH = { first: 3000, demo: 5000, every: 8000, show: 3600 };
const coach = { off: false, timer: 0, demos: [], shows: 0, demoed: false, seen: false, said: false };
// Cells keep the order the garland grew in, so the first wrong one hangs on the lit part
const coachTarget = () => cells.find(c => c.mask !== c.solution);
const HAND = 'M-6 6A6 6 0 0 1 6 6V25A5.5 5.5 0 0 1 17 25V27A5.5 5.5 0 0 1 28 29V31A5 5 0 0 1 38 33V44C38 56 30 64 18 64H11C3 64-3 60-7 53L-15 38A4.6 4.6 0 0 1-7 33L-6 35Z';

function coachLater(ms) {
  clearTimeout(coach.timer);
  if (!coach.off) coach.timer = setTimeout(coachStep, ms);
}

function coachStep() {
  // Paused off screen and in a background tab; the observers below start it again
  if (coach.off || won || !coach.seen || document.hidden) return;
  const c = coachTarget();
  if (!c) return;
  if (coach.shows && !coach.demoed) return coachDemo(c);
  coachShow(c);
  coachLater(coach.demoed ? COACH.every : COACH.demo);
}

function coachShow(c) {
  coachHide();
  coach.shows++;
  const svg = $('board').firstChild;
  // The label sits above the tile; the hand comes from below right so it never hides the wire
  svg.insertAdjacentHTML('beforeend', `<g class="coach" transform="translate(${c.x * S + S / 2} ${c.y * S + S / 2})" aria-hidden="true">
    <rect class="c-glow" x="-31" y="-31" width="62" height="62" rx="15"/><rect class="c-ring" x="-31" y="-31" width="62" height="62" rx="15"/>
    <g class="c-arrow"><path d="M-21 36.4A42 42 0 1 1 42 0"/><path class="c-head" d="M33-2 42 11 51-2Z"/></g>
    <g transform="translate(6 8) rotate(-22)"><g class="c-tap"><circle class="c-ping" r="11"/><path class="c-hand" d="${HAND}"/></g></g>
    <g class="c-label" transform="translate(0 -56)"><rect x="-44" y="-15" width="88" height="30" rx="15"/><text y="6">Нажмите</text></g></g>`);
  const g = svg.lastChild;
  setTimeout(() => { g.classList.add('out'); setTimeout(() => g.remove(), 400); }, COACH.show);
  if (!coach.said) { coach.said = true; $('tip').textContent = 'Нажмите на плитку, где палец: провод повернётся, и свет пойдёт дальше.'; }
}

// One turn done for the player, so they see what a tap does. Never the last wrong tile: the tree stays theirs
function coachDemo(c) {
  coach.demoed = true;
  if (cells.filter(x => x.mask !== x.solution).length > 1) {
    coachShow(c);
    const steps = [1, 2, 3].find(k => rot(c.mask, k) === c.solution);
    for (let i = 0; i < steps; i++) coach.demos.push(setTimeout(() => spin(c, 1), 900 + i * 450));
    coach.demos.push(setTimeout(() => { $('tip').textContent = 'Вот так: плитка повернулась, и лампочки ближе к свету. Теперь нажимайте вы.'; }, 900 + steps * 450));
  }
  coachLater(COACH.every);
}

function coachHide() { $('board').querySelectorAll('.coach').forEach(g => g.remove()); }

function coachStop() {
  if (coach.off) return;
  coach.off = true;
  clearTimeout(coach.timer);
  coach.demos.forEach(clearTimeout);
  coachHide();
  if (coach.said) $('tip').textContent = TIPS[(maxLit - 1) % TIPS.length];
}

new IntersectionObserver(([e]) => {
  coach.seen = e.isIntersecting;
  if (coach.seen) coachLater(COACH.first); else clearTimeout(coach.timer);
}, { threshold: .25 }).observe($('board'));
document.addEventListener('visibilitychange', () => { if (!document.hidden && coach.seen) coachLater(COACH.first); });

function newTree() {
  won = false; maxLit = 1; treeStarted = false;
  level = Math.min(TRIES - me.left, LEVELS.length - 1);
  cells = build(LEVELS[level]);
  drawBoard();
  $('board').firstChild.classList.remove('won');
  $('claim').hidden = true;
  $('hint').hidden = false;
  $('tip').textContent = TIPS[0];
  refresh();
  // The server may swap the first tree a moment after load; the coach follows the new one
  if (coach.seen) coachLater(COACH.first);
  // The next, bigger tree is fetched while this one is being solved
  if (level < LEVELS.length - 1) for (const k of ['', '-lit']) new Image().src = `art/tree${level + 1}${k}.webp`;
}

function win() {
  won = true;
  const svg = $('board').firstChild;
  svg.classList.add('won');
  burst(svg);
  $('hint').hidden = true;
  const gift = me.left > 0 && !me.over && !me.claimed;
  $('tip').textContent = gift ? 'Ёлка горит! Открываю ваш подарок…' : 'Ёлка горит целиком.';
  track('ny_win');
  // Long enough to see the burst, short enough that nobody wonders whether something will happen
  if (gift) setTimeout(openGift, REDUCED ? 0 : 600);
}

// Sparks fly out of the star the moment the last wire connects
function burst(svg) {
  if (REDUCED) return;
  const star = svg.querySelector('.star');
  const cx = +star.getAttribute('cx'), cy = +star.getAttribute('cy');
  const sparks = Array.from({ length: 18 }, (_, i) => {
    const a = i / 18 * Math.PI * 2, d = 90 + (i % 3) * 45;
    return `<circle r="${5 + i % 3 * 2}" fill="${COLORS[i % COLORS.length]}" style="--x:${(Math.cos(a) * d).toFixed(1)}px;--y:${(Math.sin(a) * d).toFixed(1)}px;animation-delay:${(i % 3) * 60}ms"/>`;
  }).join('');
  svg.insertAdjacentHTML('beforeend', `<g class="burst" transform="translate(${cx} ${cy})" aria-hidden="true"><circle class="flash" r="60"/>${sparks}</g>`);
  const g = svg.lastChild;
  setTimeout(() => g.remove(), 1400);
}

/* ---------- Gift ---------- */
const trees = n => n === 1 ? 'осталась 1 ёлка' : `остались ${n} ёлки`;
function renderState() {
  $('tries').textContent = me.claimed ? `Код ${me.code} уже в заявке, скидка ${me.best}% за вами. Ёлки можно собирать дальше просто так.`
    : me.over ? 'Игра закончилась 13 января.' + (me.code ? ` Ваш код действует до ${human(me.until)}.` : '')
    : luckyNext() ? 'На сегодня осталась 1 ёлка, и она щедрее: меньше 50% не выпадет.'
    : me.left > 0 ? `На сегодня ${trees(me.left)}.`
    : 'Три ёлки на сегодня собраны. Завтра будут новые, а пока можно собирать без подарка.';
  $('myGift').hidden = !me.code;
  $('myGift').textContent = `Мой подарок: ${me.best}%`;
  $('prizes').innerHTML = PRIZES.map(([p, chance, stock]) => {
    const left = stock === null ? null : me.stock[p] ?? stock;
    const note = left === null ? 'без ограничений' : left > 0 ? `осталось ${left} из ${stock}` : 'все разобрали';
    return `<li><b>${p}%</b><strong>${priceWith(p)}</strong><span>${note}<br>шанс ${chance}&nbsp;из&nbsp;100</span></li>`;
  }).join('');
}

// Ad tags of the last tagged visit. Kept in the browser because a player may come back later without them
const AD_KEYS = ['utm_source', 'utm_campaign', 'utm_content'];
const AD = (() => {
  const q = new URLSearchParams(location.search);
  let ad = Object.fromEntries(AD_KEYS.filter(k => q.get(k)).map(k => [k, q.get(k).slice(0, 100)]));
  try {
    if (Object.keys(ad).length) localStorage.setItem('ny_ad', JSON.stringify(ad));
    else ad = JSON.parse(localStorage.getItem('ny_ad')) || {};
  } catch { /* storage is blocked: use the tags from the address only */ }
  return ad;
})();
// Keeps the original ad tags and marks that the visitor came through the game
function claimUrl() {
  const q = new URLSearchParams({ promo: me.code, utm_campaign: 'newyear2027', ...AD, utm_medium: 'ny_game' });
  return (API ? location.origin + '/' : SITE) + '?' + q + '#contact';
}
const wa = text => 'https://wa.me/?text=' + encodeURIComponent(text);

function showGift(result) {
  const lower = result && result < me.best;
  $('giftTitle').textContent = lower ? `Выпало ${result}%, а у вас уже ${me.best}%` : `Скидка ${me.best}% и консультация`;
  $('giftPrice').innerHTML = `На любую услугу. Лендинг, например, за ${priceWith(me.best)} <s>${money(BASE_PRICE)}</s>`;
  $('giftText').textContent = me.claimed ? 'Код уже в вашей заявке, скидка закреплена.' : lower ? `Оставляю вам лучший подарок, код прежний и действует до ${human(me.until)}.` : `Код действует до ${human(me.until)}. За консультацию 20 минут платить не нужно.`;
  $('code').textContent = me.code;
  $('copyMsg').textContent = 'Скопировать';
  $('go').href = claimUrl();
  $('self').href = wa(`Мой код ${me.code}: скидка ${me.best}% на любую услугу Altyn Click и консультация. Действует до ${human(me.until)}. ${claimUrl()}`);
  $('friend').href = wa(`Новогодняя игра на минуту: зажигаешь ёлку и получаешь скидку от 40% на сайт, игру или другую услугу Altyn Click. ${SITE}gift/?utm_source=friend`);
  $('go').hidden = me.claimed;
  $('again').hidden = me.over || me.claimed;
  $('again').textContent = me.left > 0 ? `Собрать ещё одну, ${trees(me.left)}` : 'Вернуться к ёлке';
  if (!$('gift').open) $('gift').showModal();
  $('giftTitle').focus();
}

let busy = false;
async function openGift() {
  if (busy) return;
  busy = true;
  $('claim').disabled = true;
  const slow = setTimeout(() => { if (!visitor.asked) $('tip').textContent = 'Ещё секунду, проверяю, что вы не бот…'; }, 1500);
  if (visitor.asked) visitor.showCheck();
  try {
    const { won: result, ...next } = await api.draw();
    me = next;
    $('claim').hidden = true;
    renderState();
    showGift(result);
    track('ny_gift', { percent: result });
  } catch (e) {
    if (['limit', 'network', 'over', 'claimed'].includes(e.message)) {
      if (e.message === 'over') me.over = true; else if (e.message === 'claimed') me.claimed = true; else me.left = 0;
      renderState();
      $('claim').hidden = true;
      if (!me.over && !me.claimed) $('tip').textContent = e.message === 'network' ? 'На сегодня подарки для этой сети закончились. Приходите завтра.' : 'На сегодня ваши три подарка открыты. Приходите завтра.';
    } else {
      $('tip').textContent = e.message === 'captcha' ? 'Не получилось проверить, что вы не бот. Нажмите «Открыть подарок» ещё раз.'
        : 'Ёлка зажглась, но подарок не загрузился. Проверьте интернет и нажмите ещё раз.';
      $('claim').hidden = false;
    }
  }
  clearTimeout(slow);
  visitor.asked = false;
  busy = false;
  $('claim').disabled = false;
}

/* ---------- Events ---------- */
// A tap between tiles still counts as trying, and still ends the coach
$('board').addEventListener('click', e => { firstTap(); coachStop(); const t = e.target.closest('.tile'); if (t) turn(cells[t.dataset.i]); });
$('board').addEventListener('keydown', e => {
  const t = e.target.closest('.tile');
  if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); turn(cells[t.dataset.i]); }
});
$('hint').addEventListener('click', () => {
  // cells keep the order in which the garland grew, so hints extend the lit part
  const c = cells.find(c => c.mask !== c.solution);
  if (c) turn(c, [1, 2, 3].find(k => rot(c.mask, k) === c.solution));
});
$('claim').addEventListener('click', openGift);
$('myGift').addEventListener('click', () => showGift());
$('giftClose').addEventListener('click', () => $('gift').close());
// Any way of closing the gift leaves a fresh tree ready to play
$('gift').addEventListener('close', () => { if (won) newTree(); });
$('again').addEventListener('click', () => { $('gift').close(); $('board').scrollIntoView({ block: 'center', behavior: REDUCED ? 'auto' : 'smooth' }); });
$('go').addEventListener('click', () => track('ny_claim', { percent: me.best }));
$('self').addEventListener('click', () => track('ny_save'));
$('friend').addEventListener('click', () => track('ny_share'));
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(me.code); $('copyMsg').textContent = 'Скопировано'; }
  catch { $('copyMsg').textContent = 'Выделите код вручную'; }
});

/* ---------- Snow ---------- */
if (!REDUCED) {
  const cv = $('snow'), ctx = cv.getContext('2d');
  const flakes = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.2, v: .02 + Math.random() * .04 }));
  let visible = true, last = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(cv);
  const size = () => { cv.width = cv.clientWidth; cv.height = cv.clientHeight; };
  new ResizeObserver(size).observe(cv); // the scene also grows when a bigger tree appears
  const step = t => {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (visible) {
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      for (const f of flakes) {
        f.y += f.v * dt; if (f.y > 1) { f.y = 0; f.x = Math.random(); }
        ctx.beginPath();
        ctx.arc(f.x * cv.width + Math.sin(t / 1800 + f.r * 9) * 12, f.y * cv.height, f.r, 0, 7);
        ctx.fill();
      }
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Start: playable at once, server state arrives a moment later ---------- */
$('demo').hidden = API;
renderState();
newTree();
if (API) api.load().then(d => { me = d; renderState(); if (!turn.started) newTree(); }).catch(() => {});
}
