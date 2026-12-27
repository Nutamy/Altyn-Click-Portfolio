import './style.css';
const LANG = document.documentElement.lang, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const METRIKA_ID = 113005383, TURNSTILE_SITEKEY = '0x4AAAAAAFCLVDL4nJ79j7pJ', BASE = 120000; // prices are recalculated on the server, see functions/api/promo.js
const TXT = {
  ru: { sides: { alshy: ['Алшы! Выпали сайты', 'sites'], tayke: ['Тәйке! Выпали игры', 'games'], buk: ['Бүк! Выпала реклама для игр', 'ads'], shik: ['Шік! Выпали VR и обучение', 'vr'] }, go: 'Смотреть', atoms: ['Перетащите четыре атома водорода к углероду.', 'Есть связь. Осталось три.', 'Осталось два.', 'Ещё один.', 'Готово, это метан, CH₄. В шлеме его держат в руках.'], done: 'Что сделано', hi: 'Изюминка', open: 'Открыть сайт', want: 'Хочу похожий', shot: (n, i) => `${n}, экран ${i}`, sending: 'Отправляю…', err: { captcha: 'Проверка от спама не прошла, попробуйте ещё раз.', contact: 'Проверьте контакт: нужен телефон или ник в Telegram.', required: 'Заполните имя и контакт.', consent: 'Отметьте согласие на обработку данных.', x: 'Не получилось отправить. Текст сохранился, попробуйте ещё раз или напишите в Telegram: @altynclick.' }, promo: { wait: 'Проверяю…', ok: s => `Промокод применён: ${s}. Итог подтвержу в ответе.`, expired: 'Срок действия промокода закончился.', no: 'Такого промокода нет, проверьте написание.', net: 'Не получилось проверить. Отправьте заявку, проверю сама.' }, sum: 'Ваш расчёт', close: 'Закрыть игру', still: ['Без движения', 'С движением'], ts: 'ru' },
  kk: { sides: { alshy: ['Алшы! Сайттар түсті', 'sites'], tayke: ['Тәйке! Ойындар түсті', 'games'], buk: ['Бүк! Ойын жарнамасы түсті', 'ads'], shik: ['Шік! VR және оқыту түсті', 'vr'] }, go: 'Көру', atoms: ['Сутектің төрт атомын көміртекке апарыңыз.', 'Байланыс бар. Үшеуі қалды.', 'Екеуі қалды.', 'Тағы біреу.', 'Дайын, бұл метан, CH₄. Шлемде оны қолға ұстайды.'], done: 'Не істелді', hi: 'Ерекшелігі', open: 'Сайтты ашу', want: 'Маған да осындай керек', shot: (n, i) => `${n}, ${i}-экран`, sending: 'Жіберіп жатырмын…', err: { captcha: 'Спамнан тексеру өтпеді, қайталап көріңіз.', contact: 'Байланысты тексеріңіз: телефон не Telegram-дағы ник керек.', required: 'Атыңыз бен байланысты толтырыңыз.', consent: 'Деректерді өңдеуге келісімді белгілеңіз.', x: 'Жіберілмеді. Мәтін сақталды, қайталап көріңіз немесе Telegram-ға жазыңыз: @altynclick.' }, promo: { wait: 'Тексеріп жатырмын…', ok: s => `Промокод қолданылды: ${s}. Қорытынды соманы жауапта растаймын.`, expired: 'Промокодтың мерзімі біткен.', no: 'Мұндай промокод жоқ, жазылуын тексеріңіз.', net: 'Тексерілмеді. Өтінімді жіберіңіз, өзім тексеремін.' }, sum: 'Сіздің есебіңіз', close: 'Ойынды жабу', still: ['Қозғалыссыз', 'Қозғалыспен'], ts: 'auto' },
  en: { sides: { alshy: ['Alshy! It’s websites', 'sites'], tayke: ['Tayke! It’s games', 'games'], buk: ['Buk! It’s playable ads', 'ads'], shik: ['Shik! It’s VR & learning', 'vr'] }, go: 'Take a look', atoms: ['Drag the four hydrogen atoms to the carbon.', 'Bonded. Three to go.', 'Two to go.', 'One more.', 'Done, that’s methane, CH₄. In the headset you hold it in your hands.'], done: 'What I did', hi: 'The special touch', open: 'Open the site', want: 'I want one like this', shot: (n, i) => `${n}, screen ${i}`, sending: 'Sending…', err: { captcha: 'The spam check didn’t go through, please try again.', contact: 'Please check your contact: I need a phone number or a Telegram username.', required: 'Please fill in your name and contact.', consent: 'Please tick the consent box.', x: 'Couldn’t send it. Your text is still here: try again or message me on Telegram, @altynclick.' }, promo: { wait: 'Checking…', ok: s => `Promo code applied: ${s}. I’ll confirm the total in my reply.`, expired: 'This promo code has expired.', no: 'That promo code doesn’t exist, please check the spelling.', net: 'Couldn’t check it. Send the request and I’ll check it myself.' }, sum: 'Your estimate', close: 'Close the game', still: ['Reduce motion', 'Allow motion'], ts: 'en' },
}[LANG];
const fmt = n => n.toLocaleString(LANG === 'en' ? 'en-US' : 'ru-RU') + ' ₸';

/* ---------- analytics ---------- */
const live = /(^|\.)altyn-click\.com$|(^|\.)altyn-click\.pages\.dev$/.test(location.hostname);
if (live) { window.ym = window.ym || function () { (ym.a = ym.a || []).push(arguments); }; ym.l = Date.now(); const s = document.createElement('script'); s.async = true; s.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + METRIKA_ID; document.head.append(s); ym(METRIKA_ID, 'init', { ssr: true, webvisor: false, clickmap: true, accurateTrackBounce: true, trackLinks: true }); }
const track = (goal, p) => { if (live) ym(METRIKA_ID, 'reachGoal', goal, p); else (window.__goals ||= []).push([goal, p]); };
document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a) return; if (a.href.startsWith('https://t.me/')) track('tg_click'); else if (a.href.startsWith('https://wa.me/')) track('wa_click'); else if (a.dataset.goal) track(a.dataset.goal); });
const seen = new Set(), vo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !seen.has(e.target.id)) { seen.add(e.target.id); track('side_view', { side: e.target.id }); } }), { rootMargin: '-45% 0px' }); $$('.throw[id]').forEach(s => vo.observe(s));

/* ---------- header, menu, languages ---------- */
const burger = $('#burger'), menu = $('#menu'), setMenu = o => { menu.hidden = !o; burger.setAttribute('aria-expanded', o); document.documentElement.classList.toggle('menu', o); };
burger.addEventListener('click', () => setMenu(menu.hidden)); menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
$$('a[data-lang]').forEach(a => a.addEventListener('click', () => { a.href = a.getAttribute('href').split(/[?#]/)[0] + location.search + location.hash; }));
const nav = new Map($$('.nav a').map(a => [a.hash.slice(1), a])), tints = { 'f-hero': '#06303c', 'f-sites': '#0b1c58', 'f-games': '#4a0a16', 'f-ads': '#062f20', 'f-vr': '#24135a', 'f-wool': '#dfe4eb', 'f-form': '#e6a02a' }, secs = $$('main > section'); let ticking = false;
const onScroll = () => { ticking = false; const y = innerHeight * .45; let cur = ''; for (const id of nav.keys()) { const el = document.getElementById(id); if (el.getBoundingClientRect().top <= y) cur = id; } if ($('#contact').getBoundingClientRect().top <= y) cur = ''; nav.forEach((a, id) => a.toggleAttribute('aria-current', id === cur)); const under = secs.find(s => { const b = s.getBoundingClientRect(); return b.top <= 40 && b.bottom > 40; }), key = under && Object.keys(tints).find(c => under.classList.contains(c)), h = $('#hdr'); if (key) { h.style.setProperty('--hb', tints[key]); h.classList.toggle('dark', key === 'f-wool' || key === 'f-form'); } };
let lastY = scrollY; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - lastY) > 6) { $('#hdr').classList.toggle('up', y > lastY && y > 120 && menu.hidden && !$('#hdr').contains(document.activeElement)); lastY = y; } }, { passive: true });
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();

/* ---------- 3D: loaded after the text is on screen ---------- */
const q = new URLSearchParams(location.search), store = { get: () => { try { return localStorage.getItem('motion'); } catch { return null; } }, set: v => { try { localStorage.setItem('motion', v); } catch { /* private mode */ } } };
const still = q.has('still') || store.get() === 'off' || (store.get() !== 'on' && matchMedia('(prefers-reduced-motion: reduce)').matches), root = document.documentElement; root.classList.toggle('still', still);
const mb = $('#motion'); mb.textContent = TXT.still[still ? 1 : 0]; mb.setAttribute('aria-pressed', still); mb.addEventListener('click', () => { store.set(still ? 'on' : 'off'); location.reload(); });
let world = null; const flat = why => { root.classList.add('no3d'); root.classList.remove('gl'); track('webgl_off', { why }); };
async function start() {
  if (q.has('no3d')) return flat('query'); const c = document.createElement('canvas'); if (!c.getContext('webgl2')) return flat('none');
  try {
    const { createWorld } = await import('./world/world.js');
    world = await createWorld({ canvas: $('#gl'), mat: $('#mat'), still, onLost: () => { world?.stop(); flat('lost'); }, hooks: {
      ready: n => { if (n === 'match') { const s = $('#matchStage'); s.classList.add('on'); s.tabIndex = 0; s.setAttribute('role', 'application'); } if (n === 'mol') $('#molStage').classList.add('on'); },
      score: n => { $('#mScore').textContent = n; if (n < 8) track('game_play'); }, atoms: n => { $('#molHint').textContent = TXT.atoms[n]; $('#molAdd').hidden = n > 3; if (n === 4) track('molecule_done'); } } });
    root.classList.add('gl'); window.__world = world;
  } catch (e) { console.warn('3D off:', e); flat('error'); }
}
const idle = window.requestIdleCallback || (f => setTimeout(f, 200)); const boot = () => idle(start, { timeout: 1200 }); document.readyState === 'complete' ? boot() : addEventListener('load', boot);
const throwIt = () => { const out = $('#tossOut'), side = world?.toss(s => { const [t, id] = TXT.sides[s]; out.innerHTML = ''; const a = document.createElement('a'); a.href = '#' + id; a.textContent = TXT.go; out.append(t + '. ', a); }); if (side) { out.textContent = ''; track('throw', { side }); } };
$('#toss').addEventListener('click', throwIt); $('#sakaHit').addEventListener('click', throwIt); $('#molAdd').addEventListener('click', () => world?.addAtom());

/* ---------- playables: a sandboxed frame inside the phone, only on click ---------- */
$$('[data-play]').forEach(b => b.addEventListener('click', () => {
  const ph = b.closest('.phone'), id = b.dataset.play; $$('.phone iframe').forEach(f => f.closest('.phone').querySelector('.x').click());
  const f = document.createElement('iframe'); f.src = `/play/${id}/`; f.title = b.closest('.play').querySelector('h3').textContent; f.setAttribute('sandbox', 'allow-scripts allow-popups allow-popups-to-escape-sandbox'); f.allow = 'autoplay';
  const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.setAttribute('aria-label', TXT.close); x.addEventListener('click', () => { f.remove(); x.remove(); ph.classList.remove('on'); b.focus({ preventScroll: true }); }); ph.append(f, x); ph.classList.add('on'); x.focus({ preventScroll: true }); track('playable_open', { id });
}));

/* ---------- cases ---------- */
const dlg = $('#case'); let cases; const el = (t, cls, txt) => { const n = document.createElement(t); if (cls) n.className = cls; if (txt) n.innerHTML = txt; return n; }; // txt comes only from our own cases file
$$('[data-case]').forEach(b => b.addEventListener('click', async () => {
  const id = b.dataset.case, body = $('#caseBody'); track('case_open', { id });
  try { cases ||= await (await fetch(`/build/data/cases-${LANG}.json`)).json(); } catch { return; }
  const c = cases[id], name = c.name.replace('&amp;', '&'); body.replaceChildren(); const h = el('h2', '', c.name); h.id = 'case-h'; h.tabIndex = -1;
  const g = el('div', 'gal'); for (let i = 1; i < 6; i++) { const p = el('picture'); p.innerHTML = `<source media="(max-width: 639px)" srcset="/screenshots/${id}/m/0${i}.webp" width="585" height="1266"><img src="/screenshots/${id}/0${i}.webp" width="1416" height="768" loading="lazy" decoding="async">`; p.lastChild.alt = TXT.shot(name, i); g.append(p); } g.tabIndex = 0;
  const t = el('div', 'case-t'), ul = el('ul'); c.done.forEach(d => ul.append(el('li', '', d))); const a = el('a', 'btn', TXT.open); a.href = c.url; a.target = '_blank'; a.rel = 'noopener'; const w = el('a', 'lnk', TXT.want); w.href = '#contact'; w.addEventListener('click', () => { dlg.close(); setService('sites'); }); const acts = el('p', 'acts'); acts.append(a, w);
  t.append(el('p', 'lede', c.tagline), el('p', '', c.about), el('h3', '', TXT.done), ul, el('h3', '', TXT.hi), el('p', '', c.highlight), acts); body.append(h, g, t); dlg.showModal(); dlg.scrollTop = 0; h.focus({ preventScroll: true });
}));
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });

/* ---------- estimate and promo code ---------- */
const form = $('#lead'), opts = $$('.opt input'); let promo = null; const setService = v => { const r = form.querySelector(`[name=service][value=${v}]`); if (r) { r.checked = true; calc(); } };
$$('[data-service]').forEach(a => a.addEventListener('click', () => setService(a.dataset.service)));
const size = p => p.percent ? `−${p.percent}%` : '−' + fmt(p.amount);
function calc() { const on = opts.filter(o => o.checked), sub = BASE + on.reduce((s, o) => s + +o.dataset.price, 0), off = promo ? Math.min(sub, promo.percent ? Math.round(sub * promo.percent / 100) : promo.amount) : 0; $('#total').textContent = fmt(sub - off); $('#f-options').value = on.map(o => o.value).join(','); const pl = $('#promoLine'); pl.hidden = !promo; if (promo) pl.textContent = `${promo.code}: ${size(promo)}`; const cs = $('#calcSum'); cs.hidden = !on.length && (!promo || /games|ads|vr/.test(form.elements.service.value)); cs.textContent = `${TXT.sum}: ${fmt(sub - off)}`; }
opts.forEach(o => o.addEventListener('change', calc)); form.querySelectorAll('[name=service]').forEach(o => o.addEventListener('change', calc));
const pi = $('#f-promo'), pm = (t, ok) => { const m = $('#promoMsg'); m.textContent = t; m.className = ok ? 'ok' : 'err'; };
async function applyPromo() { const code = pi.value.trim().toUpperCase(); promo = null; if (!code) { pm('', true); return calc(); } pm(TXT.promo.wait, true); try { const d = await (await fetch('/api/promo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code }) })).json(); if (d.ok) { promo = d; pm(TXT.promo.ok(size(d)), true); track('promo_applied', { code: d.code }); } else pm(d.error === 'expired' ? TXT.promo.expired : TXT.promo.no, false); } catch { pm(TXT.promo.net, false); } calc(); }
$('#promoApply').addEventListener('click', applyPromo); pi.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyPromo(); } }); pi.addEventListener('input', () => { if (promo) { promo = null; pm('', true); calc(); } });
for (const k of ['utm_source', 'utm_medium', 'utm_campaign']) if (q.get(k)) form.elements[k].value = q.get(k).slice(0, 100); if (q.get('promo')) { $('#promoBox').open = true; pi.value = q.get('promo').slice(0, 32).toUpperCase(); applyPromo(); } if (/^(sites|games|ads|vr)$/.test(q.get('service') || '')) setService(q.get('service'));

/* ---------- form ---------- */
let tsId = null, tsOn = false; const turn = () => { if (tsOn || !live) return; tsOn = true; window.onTurnstileLoad = () => { tsId = turnstile.render('#turnstile', { sitekey: TURNSTILE_SITEKEY, language: TXT.ts }); }; const s = document.createElement('script'); s.async = true; s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTurnstileLoad&render=explicit'; document.head.append(s); };
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { turn(); o.disconnect(); } }, { rootMargin: '900px' }).observe(form);
const req = ['name', 'contact', 'consent'].map(n => [form.elements[n], $('#e-' + n)]), filled = f => f.type === 'checkbox' ? f.checked : !!f.value.trim(), mark = ([f, e], bad) => { f.setAttribute('aria-invalid', bad); e.hidden = !bad; };
req.forEach(p => p[0].addEventListener('input', () => { if (filled(p[0])) mark(p, false); }));
form.addEventListener('submit', async e => {
  e.preventDefault(); const bad = req.filter(p => !filled(p[0])); req.forEach(p => mark(p, bad.includes(p))); if (bad.length) return bad[0][0].focus(); const b = $('#send'), txt = b.textContent, fe = $('#formErr'); fe.hidden = true; b.disabled = true; b.textContent = TXT.sending;
  try { const r = await fetch('/api/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), lang: LANG }) }), d = await r.json(); if (!r.ok || !d.ok) throw new Error(d.error || r.status); const dn = $('#done'); form.hidden = true; dn.hidden = false; dn.querySelector('h3').focus(); track('lead_submit', { service: form.elements.service.value, promo: promo?.code || '', options: $('#f-options').value, lang: LANG }); }
  catch (err) { if (tsId !== null && window.turnstile) turnstile.reset(tsId); fe.textContent = TXT.err[err.message] || TXT.err.x; fe.hidden = false; if (err.message === 'contact') { mark(req[1], true); req[1][0].focus(); } } finally { b.disabled = false; b.textContent = txt; }
});
