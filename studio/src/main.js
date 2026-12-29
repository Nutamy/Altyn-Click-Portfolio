import './style.css';
const LANG = document.documentElement.lang, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const METRIKA_ID = 113005383, TURNSTILE_SITEKEY = '0x4AAAAAAFCLVDL4nJ79j7pJ'; // prices come from the page and are recalculated on the server, see functions/api/promo.js
const TXT = {
  ru: { from: x => `от ${x}`, plan: (n, x) => `и поддержка «${n}», ${x} в месяц`, plus: ['Добавить к расчёту', 'Убрать из расчёта'], only: 'Промокод действует только на лендинг.', gal: ['Предыдущий экран', 'Следующий экран'], more: 'Следующая работа', atoms: ['Перетащите четыре атома водорода к углероду.', 'Есть связь. Осталось три.', 'Осталось два.', 'Ещё один.', 'Готово, это метан, CH₄. В шлеме его держат в руках.'], done: 'Что сделано', hi: 'Изюминка', open: 'Открыть сайт', want: 'Хочу похожий', shot: (n, i) => `${n}, экран ${i}`, sending: 'Отправляю…', err: { too_many: 'Слишком много заявок подряд. Напишите мне в Telegram: @altynclick.', captcha: 'Проверка от спама не прошла, попробуйте ещё раз.', contact: 'Проверьте контакт: нужен телефон или ник в Telegram.', required: 'Заполните имя и контакт.', consent: 'Отметьте согласие на обработку данных.', x: 'Не получилось отправить. Текст сохранился, попробуйте ещё раз или напишите в Telegram: @altynclick.' }, promo: { used: 'Этот код уже использован: он действует на один заказ.', too_many: 'Слишком много попыток. Попробуйте через час или напишите код в поле «Идея».', wait: 'Проверяю…', ok: s => `Промокод применён: ${s}. Итог подтвержу в ответе.`, expired: 'Срок действия промокода закончился.', no: 'Такого промокода нет, проверьте написание.', net: 'Не получилось проверить. Отправьте заявку, проверю сама.' }, sum: 'Ваш расчёт', close: 'Закрыть игру', still: ['Без движения', 'С движением'], ts: 'ru' },
  kk: { from: x => `${x}-ден бастап`, plan: (n, x) => `және «${n}» қолдауы, айына ${x}`, plus: ['Есепке қосу', 'Есептен алып тастау'], only: 'Промокод тек лендингке жарамды.', gal: ['Алдыңғы экран', 'Келесі экран'], more: 'Келесі жұмыс', atoms: ['Сутектің төрт атомын көміртекке апарыңыз.', 'Байланыс бар. Үшеуі қалды.', 'Екеуі қалды.', 'Тағы біреу.', 'Дайын, бұл метан, CH₄. Шлемде оны қолға ұстайды.'], done: 'Не істелді', hi: 'Ерекшелігі', open: 'Сайтты ашу', want: 'Маған да осындай керек', shot: (n, i) => `${n}, ${i}-экран`, sending: 'Жіберіп жатырмын…', err: { too_many: 'Қатарынан тым көп өтінім. Telegram-ға жазыңыз: @altynclick.', captcha: 'Спамнан тексеру өтпеді, қайталап көріңіз.', contact: 'Байланысты тексеріңіз: телефон не Telegram-дағы ник керек.', required: 'Атыңыз бен байланысты толтырыңыз.', consent: 'Деректерді өңдеуге келісімді белгілеңіз.', x: 'Жіберілмеді. Мәтін сақталды, қайталап көріңіз немесе Telegram-ға жазыңыз: @altynclick.' }, promo: { used: 'Бұл код қолданылған: ол бір тапсырысқа ғана жарамды.', too_many: 'Тым көп әрекет. Бір сағаттан кейін қайталап көріңіз.', wait: 'Тексеріп жатырмын…', ok: s => `Промокод қолданылды: ${s}. Қорытынды соманы жауапта растаймын.`, expired: 'Промокодтың мерзімі біткен.', no: 'Мұндай промокод жоқ, жазылуын тексеріңіз.', net: 'Тексерілмеді. Өтінімді жіберіңіз, өзім тексеремін.' }, sum: 'Сіздің есебіңіз', close: 'Ойынды жабу', still: ['Қозғалыссыз', 'Қозғалыспен'], ts: 'auto' },
  en: { from: x => `from ${x}`, plan: (n, x) => `plus ${n} support, ${x} a month`, plus: ['Add to the estimate', 'Remove from the estimate'], only: 'Promo codes apply to the landing page only.', gal: ['Previous screen', 'Next screen'], more: 'Next project', atoms: ['Drag the four hydrogen atoms to the carbon.', 'Bonded. Three to go.', 'Two to go.', 'One more.', 'Done, that’s methane, CH₄. In the headset you hold it in your hands.'], done: 'What I did', hi: 'The special touch', open: 'Open the site', want: 'I want one like this', shot: (n, i) => `${n}, screen ${i}`, sending: 'Sending…', err: { too_many: 'Too many requests in a row. Please message me on Telegram, @altynclick.', captcha: 'The spam check didn’t go through, please try again.', contact: 'Please check your contact: I need a phone number or a Telegram username.', required: 'Please fill in your name and contact.', consent: 'Please tick the consent box.', x: 'Couldn’t send it. Your text is still here: try again or message me on Telegram, @altynclick.' }, promo: { used: 'This code has already been used: it covers one order.', too_many: 'Too many attempts. Please try again in an hour.', wait: 'Checking…', ok: s => `Promo code applied: ${s}. I’ll confirm the total in my reply.`, expired: 'This promo code has expired.', no: 'That promo code doesn’t exist, please check the spelling.', net: 'Couldn’t check it. Send the request and I’ll check it myself.' }, sum: 'Your estimate', close: 'Close the game', still: ['Reduce motion', 'Allow motion'], ts: 'en' },
}[LANG];
const fmt = n => n.toLocaleString(LANG === 'en' ? 'en-US' : 'ru-RU') + ' ₸';

/* ---------- analytics ---------- */
const live = /(^|\.)altyn-click\.com$|(^|\.)altyn-click\.pages\.dev$/.test(location.hostname);
if (live) { window.ym = window.ym || function () { (ym.a = ym.a || []).push(arguments); }; ym.l = Date.now(); const s = document.createElement('script'); s.async = true; s.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + METRIKA_ID; document.head.append(s); ym(METRIKA_ID, 'init', { ssr: true, webvisor: false, clickmap: true, accurateTrackBounce: true, trackLinks: true }); }
const track = (goal, p) => { if (live) ym(METRIKA_ID, 'reachGoal', goal, p); else (window.__goals ||= []).push([goal, p]); };
document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a) return; if (a.href.startsWith('https://t.me/')) track('tg_click'); else if (a.href.startsWith('https://wa.me/')) track('wa_click'); else if (a.dataset.goal) track(a.dataset.goal); });
const seen = new Set(), vo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !seen.has(e.target.id)) { seen.add(e.target.id); track('side_view', { side: e.target.id }); } }), { rootMargin: '-45% 0px' }); $$('#sites, #games, #ads, #vr, #price').forEach(s => vo.observe(s));

/* ---------- header, menu, languages ---------- */
const burger = $('#burger'), menu = $('#menu'), setMenu = o => { menu.hidden = !o; burger.setAttribute('aria-expanded', o); document.documentElement.classList.toggle('menu', o); };
burger.addEventListener('click', () => setMenu(menu.hidden)); menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
$$('a[data-lang]').forEach(a => a.addEventListener('click', () => { a.href = a.getAttribute('href').split(/[?#]/)[0] + location.search + location.hash; }));
const nav = new Map($$('.nav a').map(a => [a.hash.slice(1), a])), slabs = $$('.slab'); let ticking = false;
const onScroll = () => { ticking = false; const y = innerHeight * .45; let cur = ''; for (const id of nav.keys()) { const el = document.getElementById(id); if (el.getBoundingClientRect().top <= y) cur = id; } if ($('#contact').getBoundingClientRect().top <= y) cur = ''; nav.forEach((a, id) => a.toggleAttribute('aria-current', id === cur)); $('#hdr').classList.toggle('dark', slabs.some(s => { const b = s.getBoundingClientRect(); return b.top <= 40 && b.bottom > 40; })); };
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
      shape: k => pickShape(k),
      ready: n => { if (n === 'match') { const s = $('#matchStage'); s.classList.add('on'); s.tabIndex = 0; s.setAttribute('role', 'application'); } if (n === 'mol') $('#molStage').classList.add('on'); },
      score: n => { $('#mScore').textContent = n; if (n < 8) track('game_play'); }, atoms: n => { $('#molHint').textContent = TXT.atoms[n]; $('#molAdd').hidden = n > 3; if (n === 4) track('molecule_done'); } } });
    root.classList.add('gl'); window.__world = world;
  } catch (e) { console.warn('3D off:', e); flat('error'); }
}
const idle = window.requestIdleCallback || (f => setTimeout(f, 200)); const boot = () => idle(start, { timeout: 1200 }); document.readyState === 'complete' ? boot() : addEventListener('load', boot);
// the hero figure: tap it for the next one or pick by name
const pickShape = k => $$('#pick [data-shape]').forEach(b => b.setAttribute('aria-pressed', b.dataset.shape === k)), build = k => { const got = world?.shape(k); if (got) { pickShape(got); track('figure', { shape: got }); } };
$('#figure').addEventListener('click', () => build()); $$('#pick [data-shape]').forEach(b => b.addEventListener('click', () => build(b.dataset.shape)));
$('#molAdd').addEventListener('click', () => world?.addAtom());

/* ---------- playables: a sandboxed frame inside the phone, only on click ---------- */
$$('[data-play]').forEach(b => b.addEventListener('click', () => {
  const ph = b.closest('.phone'), id = b.dataset.play; $$('.phone iframe').forEach(f => f.closest('.phone').querySelector('.x').click());
  const f = document.createElement('iframe'); f.src = `/play/${id}/`; f.title = b.closest('.play').querySelector('h3').textContent; f.setAttribute('sandbox', 'allow-scripts allow-popups allow-popups-to-escape-sandbox'); f.allow = 'autoplay';
  const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.setAttribute('aria-label', TXT.close); x.addEventListener('click', () => { f.remove(); x.remove(); ph.classList.remove('on'); b.focus({ preventScroll: true }); }); ph.append(f, x); ph.classList.add('on'); x.focus({ preventScroll: true }); track('playable_open', { id });
}));

/* ---------- screenshots lean towards the pointer ---------- */
if (!still && matchMedia('(hover: hover)').matches) $$('.shot').forEach(b => { b.addEventListener('pointermove', e => { const q = b.getBoundingClientRect(); b.style.setProperty('--ry', ((e.clientX - q.left) / q.width - .5) * 7 + 'deg'); b.style.setProperty('--rx', (.5 - (e.clientY - q.top) / q.height) * 7 + 'deg'); }); b.addEventListener('pointerleave', () => { b.style.removeProperty('--rx'); b.style.removeProperty('--ry'); }); });

/* ---------- cases ---------- */
const dlg = $('#case'); let cases; const el = (t, cls, txt) => { const n = document.createElement(t); if (cls) n.className = cls; if (txt) n.innerHTML = txt; return n; }; // txt comes only from our own cases file
const SHOTS = 5, order = [...new Set($$('[data-case]').map(b => b.dataset.case))], chev = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
// One screen at a time: tap either side of the picture, a thumbnail, an arrow key, or swipe
function gallery(id, name) {
  const g = el('div', 'gal'), track_ = el('div', 'gal-t'), th = el('div', 'gal-n'), count = el('span', 'gal-c'); let cur = 0;
  const src = (i, m) => `/screenshots/${id}/${m ? 'm/' : ''}0${i + 1}.webp`, step = track_ => track_.children[1].offsetLeft - track_.children[0].offsetLeft;
  const show = i => { cur = (i + SHOTS) % SHOTS; [...th.children].forEach((b, k) => b.toggleAttribute('aria-current', k === cur)); count.textContent = `${cur + 1} / ${SHOTS}`; }, go = i => { show(i); track_.scrollTo({ left: step(track_) * cur, behavior: still ? 'instant' : 'smooth' }); };
  for (let i = 0; i < SHOTS; i++) {
    const p = el('picture'); p.innerHTML = `<source media="(max-width: 639px)" srcset="${src(i, 1)}" width="585" height="1266"><img src="${src(i)}" width="1416" height="768" ${i ? 'loading="lazy" ' : ''}decoding="async">`; p.lastChild.alt = TXT.shot(name, i + 1); track_.append(p);
    const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', TXT.shot(name, i + 1)); b.innerHTML = `<img src="${src(i)}" width="1416" height="768" alt="" loading="lazy" decoding="async">`; b.addEventListener('click', () => go(i)); th.append(b);
  }
  const side = (d, cls) => { const b = el('button', 'gal-b ' + cls, `<i>${chev}</i>`); b.type = 'button'; b.setAttribute('aria-label', TXT.gal[d > 0 ? 1 : 0]); b.addEventListener('click', () => go(cur + d)); return b; };
  let tm; track_.addEventListener('scroll', () => { clearTimeout(tm); tm = setTimeout(() => show(Math.round(track_.scrollLeft / step(track_))), 90); }, { passive: true });
  // the whole picture works as a button too: left half goes back, right half goes on; swipes stay native
  track_.addEventListener('click', e => { const q = track_.getBoundingClientRect(); go(cur + (e.clientX - q.left > q.width / 2 ? 1 : -1)); });
  const v = el('div', 'gal-v'); v.append(track_, side(-1, 'gal-p'), side(1, 'gal-x'), count); g.append(v, th); show(0); g.go = d => go(cur + d); return g;
}
let gal = null;
async function openCase(id) {
  const body = $('#caseBody'); track('case_open', { id });
  try { cases ||= await (await fetch(`/build/data/cases-${LANG}.json`)).json(); } catch { return; }
  const c = cases[id], name = c.name.replace('&amp;', '&'); body.replaceChildren(); const h = el('h2', '', c.name); h.id = 'case-h'; h.tabIndex = -1; gal = gallery(id, name);
  const t = el('div', 'case-t'), ul = el('ul'); c.done.forEach(d => ul.append(el('li', '', d))); const a = el('a', 'btn', TXT.open); a.href = c.url; a.target = '_blank'; a.rel = 'noopener'; const w = el('a', 'btn btn-line', TXT.want); w.href = '#contact'; w.addEventListener('click', () => { dlg.close(); setService('sites'); });
  const nx = order[(order.indexOf(id) + 1) % order.length], m = el('button', 'lnk', `${TXT.more}: ${cases[nx].name}`); m.type = 'button'; m.addEventListener('click', () => openCase(nx)); const acts = el('p', 'acts'); acts.append(a, w, m);
  const two = el('div', 'case-2'), l = el('div'), r = el('div'); l.append(el('p', '', c.about), el('h3', '', TXT.hi), el('p', '', c.highlight)); r.append(el('h3', '', TXT.done), ul); two.append(l, r); t.append(two, acts);
  body.append(h, el('p', 'lede', c.tagline), gal, t); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; h.focus({ preventScroll: true });
}
$$('[data-case]').forEach(b => b.addEventListener('click', () => openCase(b.dataset.case)));
dlg.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && gal) { e.preventDefault(); gal.go(d); } });
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });

/* ---------- estimate and promo code ---------- */
const form = $('#lead'), fmts = $$('.fmt input'), opts = $$('.opt input'); let promo = null, plan = null, touched = false; const picked = () => fmts.find(f => f.checked), service = () => form.elements.service.value;
const setService = v => { const r = form.querySelector(`[name=service][value=${v}]`); if (r) { r.checked = true; calc(); } };
$$('[data-service]:not(input)').forEach(a => a.addEventListener('click', () => setService(a.dataset.service)));
const size = p => p.percent ? `−${p.percent}%` : '−' + fmt(p.amount);
function calc() {
  const f = picked(), land = f.value === 'landing', covered = land || promo?.anyService, say = x => 'from' in f.dataset ? TXT.from(x) : x; opts.forEach(o => { const l = o.closest('.opt'); l.hidden = !l.dataset.for.split(' ').includes(f.value); if (l.hidden) o.checked = false; }); $('#opts').hidden = !$$('.opt').some(l => !l.hidden);
  const on = opts.filter(o => o.checked), sub = +f.dataset.price + on.reduce((s, o) => s + +o.dataset.price, 0), off = promo && covered ? Math.min(sub, promo.percent ? Math.round(sub * promo.percent / 100) : promo.amount) : 0, sum = say(fmt(sub - off)), pl = plan ? TXT.plan(plan.dataset.name, fmt(+plan.dataset.price)) : '';
  $('#billName').textContent = f.closest('.fmt').querySelector('b').textContent; $('#total').textContent = sum; $('#planLine').hidden = !plan; $('#planLine').textContent = pl; const line = $('#promoLine'); line.hidden = !promo; if (promo) line.textContent = covered ? `${promo.code}: ${size(promo)}` : TXT.only;
  // the estimate travels with the request only if it matches the chosen direction
  const fits = touched && ['', 'unsure', f.dataset.service].includes(service()); $('#f-format').value = fits ? f.value : ''; $('#f-options').value = fits || !touched ? on.map(o => o.value).join(',') : ''; $('#f-plan').value = plan ? plan.dataset.plan : '';
  const cs = $('#calcSum'), show = fits || promo && land && ['', 'sites'].includes(service()); cs.hidden = !show && !plan; cs.textContent = `${TXT.sum}: ${[show ? `${$('#billName').textContent}, ${sum}` : '', show ? pl : pl.replace(/^\S+ /, '')].filter(Boolean).join(' ')}`;
}
fmts.forEach(f => f.addEventListener('change', () => { touched = true; track('format', { id: f.value }); setService(f.dataset.service); }));
opts.forEach(o => o.addEventListener('change', () => { touched = true; if (!service()) setService(picked().dataset.service); calc(); })); form.querySelectorAll('[name=service]').forEach(o => o.addEventListener('change', calc));
$('#billSend').addEventListener('click', () => { touched = true; setService(picked().dataset.service); });
$$('[data-plan]').forEach(b => b.addEventListener('click', () => { plan = plan === b ? null : b; $$('[data-plan]').forEach(x => { const on = x === plan; x.setAttribute('aria-pressed', on); x.textContent = TXT.plus[+on]; x.closest('.plan').classList.toggle('on', on); }); track('plan', { id: plan?.dataset.plan || '' }); calc(); }));
const pi = $('#f-promo'), pm = (t, ok) => { const m = $('#promoMsg'); m.textContent = t; m.className = ok ? 'ok' : 'err'; };
async function applyPromo() { const code = pi.value.trim().toUpperCase(); promo = null; if (!code) { pm('', true); return calc(); } pm(TXT.promo.wait, true); try { const d = await (await fetch('/api/promo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code }) })).json(); if (d.ok) { promo = d; pm(TXT.promo.ok(size(d)), true); track('promo_applied', { code: d.code }); } else pm(TXT.promo[d.error === 'unchecked' ? 'net' : d.error] || TXT.promo.no, false); } catch { pm(TXT.promo.net, false); } calc(); }
$('#promoApply').addEventListener('click', applyPromo); pi.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyPromo(); } }); pi.addEventListener('input', () => { if (promo) { promo = null; pm('', true); calc(); } });
for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) if (q.get(k)) form.elements[k].value = q.get(k).slice(0, 100); if (q.get('promo')) { $('#promoBox').open = true; pi.value = q.get('promo').slice(0, 32).toUpperCase(); applyPromo(); } if (/^(sites|games|ads|vr)$/.test(q.get('service') || '')) setService(q.get('service'));

/* ---------- form ---------- */
let tsId = null, tsOn = false; const turn = () => { if (tsOn || !live) return; tsOn = true; window.onTurnstileLoad = () => { tsId = turnstile.render('#turnstile', { sitekey: TURNSTILE_SITEKEY, language: TXT.ts }); }; const s = document.createElement('script'); s.async = true; s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTurnstileLoad&render=explicit'; document.head.append(s); };
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { turn(); o.disconnect(); } }, { rootMargin: '900px' }).observe(form);
const req = ['name', 'contact', 'consent'].map(n => [form.elements[n], $('#e-' + n)]), filled = f => f.type === 'checkbox' ? f.checked : !!f.value.trim(), mark = ([f, e], bad) => { f.setAttribute('aria-invalid', bad); e.hidden = !bad; };
req.forEach(p => p[0].addEventListener('input', () => { if (filled(p[0])) mark(p, false); }));
form.addEventListener('submit', async e => {
  e.preventDefault(); const bad = req.filter(p => !filled(p[0])); req.forEach(p => mark(p, bad.includes(p))); if (bad.length) return bad[0][0].focus(); const b = $('#send'), txt = b.textContent, fe = $('#formErr'); fe.hidden = true; b.disabled = true; b.textContent = TXT.sending;
  try { const r = await fetch('/api/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), lang: LANG }) }), d = await r.json(); if (!r.ok || !d.ok) throw new Error(d.error || r.status); const dn = $('#done'); form.hidden = true; dn.hidden = false; dn.querySelector('h3').focus(); track('lead_submit', { service: form.elements.service.value, promo: promo?.code || '', format: $('#f-format').value, plan: $('#f-plan').value, options: $('#f-options').value, lang: LANG }); }
  catch (err) { if (tsId !== null && window.turnstile) turnstile.reset(tsId); fe.textContent = TXT.err[err.message] || TXT.err.x; fe.hidden = false; if (err.message === 'contact') { mark(req[1], true); req[1][0].focus(); } } finally { b.disabled = false; b.textContent = txt; }
});
