/* ================================================================
   Altyn Click — вся логика страницы
================================================================ */

/* ---------- 0. Настройки: меняются здесь ---------- */
// Номер счётчика Яндекс Метрики (только цифры). 0 — Метрика не загружается.
const METRIKA_ID = 113005383;
// Site key виджета Cloudflare Turnstile. Пустая строка — защита не подключается.
const TURNSTILE_SITEKEY = '0x4AAAAAAFCLVDL4nJ79j7pJ';

const TG = 'https://t.me/altynclick';
const WA = 'https://wa.me/message/SEVFCLAYNOANG1';
// Must match PRICES in functions/api/promo.js — the server recalculates the total from its own copy
const BASE_PRICE = 120000;

const ARR = '<svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const CHK = '<svg aria-hidden="true" class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';

/* ---------- Языки ---------- */
// The page language comes from <html lang>. /kz/ and /en/ load i18n/<lang>.js before this file;
// it sets window.I18N = { ui: {...}, works: {...} } and overrides the Russian defaults below.
const LANG = document.documentElement.lang || 'ru';
const L10N = window.I18N || {};
// Site root derived from this script's URL, so asset paths work from /kz/ and /en/ too
const ROOT = new URL('.', document.currentScript.src).href;
const RU = {
  menuOpen: 'Открыть меню',
  menuClose: 'Закрыть меню',
  optNone: '— пока без опций',
  optSum: sum => '+ ' + sum + ' ₸ (опции)',
  promoLine: (code, size, disc) => 'Промокод ' + code + ': ' + size + ' (−' + disc + ' ₸)',
  rowBase: 'Лендинг под ключ',
  rowOpts: names => 'Опции: ' + names,
  rowPromo: code => 'Промокод ' + code,
  rowTotal: 'Предварительный итог',
  serviceLabel: 'На какую услугу скидка',
  servicePrice: 'цену назову после разговора',
  promoMax: sum => ', не больше ' + sum + ' ₸',
  // Ids must match SERVICES in functions/api/promo.js
  services: {
    landing: 'Лендинг под ключ', multi: 'Сайт на несколько страниц', site3d: '3D-сайт', game: 'Игра',
    playable: 'Плейбл', trainer: 'Тренажёр или VR', support: 'Поддержка сайта', other: 'Другое',
  },
  promoChecking: 'Проверяю…',
  promoOk: size => 'Промокод применён: ' + size + '. Итоговую сумму подтвержу в ответе.',
  promoExpired: 'Срок действия промокода закончился.',
  promoUnknown: 'Такого промокода нет — проверьте написание.',
  promoNetErr: 'Не получилось проверить промокод. Отправьте заявку — проверю его сама.',
  sending: 'Отправляю…',
  errTail: (tg, wa) => ' Или напишите в ' + tg + ' / ' + wa + '.',
  errors: {
    captcha: 'Проверка от спама не прошла — попробуйте ещё раз.',
    contact: 'Проверьте контакт: нужен телефон или ник в Telegram.',
    required: 'Заполните имя и контакт.',
    consent: 'Отметьте согласие на обработку данных.',
  },
  errGeneric: 'Не получилось отправить. Попробуйте ещё раз.',
  // Turnstile has no Kazakh UI; 'auto' follows the browser language
  turnstileLang: 'ru',
  openCase: 'Открыть кейс: ',
  galExpand: 'Смотреть все проекты',
  galCollapse: 'Свернуть галерею',
  city: 'Алматы',
  done: 'Что сделано',
  highlight: 'Изюминка',
  wantSimilar: 'Хочу похожий сайт',
  viewSite: 'Посмотреть сайт',
  tellMore: tg => 'Расскажу подробнее о решениях по проекту — ' + tg + '.',
  tellMoreLink: 'в Telegram',
  prevShot: 'Предыдущий скриншот',
  nextShot: 'Следующий скриншот',
  closeCase: 'Закрыть кейс',
  showScreen: i => 'Показать экран ' + i,
  shotAlt: (name, i, n) => 'Скриншот сайта ' + name + ', экран ' + i + ' из ' + n,
};
const T = { ...RU, ...L10N.ui, errors: { ...RU.errors, ...(L10N.ui && L10N.ui.errors) } };
// English groups thousands with commas; Russian and Kazakh use spaces, as in the static prices
const fmt = n => n.toLocaleString(LANG === 'en' ? 'en-US' : 'ru-RU');

// Language links keep the promo/utm query and the current section when switching
document.querySelectorAll('a[data-lang]').forEach(a => a.addEventListener('click', () => {
  a.href = a.getAttribute('href').split(/[?#]/)[0] + location.search + location.hash;
}));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');
// Two frames: lets the browser paint the start state before a CSS transition begins
const raf2 = fn => requestAnimationFrame(() => requestAnimationFrame(fn));
// With reduced motion there are no transitions to wait for
const later = (fn, ms) => setTimeout(fn, REDUCED.matches ? 0 : ms);

/* ---------- Аналитика: Яндекс Метрика + цели ---------- */
if (METRIKA_ID) {
  // Official loader snippet, moved here from inline HTML so the CSP can forbid inline scripts
  (function (m, e, t, r, i, k, a) {
    m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
    m[i].l = 1 * new Date();
    k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
  })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js?id=' + METRIKA_ID, 'ym');
  // Webvisor stays off: the privacy policy promises no session recording
  ym(METRIKA_ID, 'init', { ssr: true, webvisor: false, clickmap: true, accurateTrackBounce: true, trackLinks: true });
}
// Goal ids must match the "JavaScript event" goals created in Metrika
function track(goal, params) {
  if (METRIKA_ID && typeof window.ym === 'function') ym(METRIKA_ID, 'reachGoal', goal, params);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a) return;
  if (a.href.startsWith('https://t.me/')) track('tg_click');
  else if (a.href.startsWith('https://wa.me/')) track('wa_click');
  else if (a.dataset.goal) track(a.dataset.goal);
});

/* ---------- 1. Шапка, меню, reveal ---------- */
const hdr = document.getElementById('hdr');
// Glass bar styles live in src/input.css (#hdr.hdr-on .hdr-bar)
const HDR_ON = ['hdr-on'];
let hdrScrolled = false;
addEventListener('scroll', () => {
  const on = scrollY > 12;
  if (on === hdrScrolled) return;
  hdrScrolled = on;
  HDR_ON.forEach(c => hdr.classList.toggle(c, on));
}, { passive: true });

const mobMenu = document.getElementById('mobMenu');
const burger = document.getElementById('burger');
function setMenu(open) {
  mobMenu.classList.toggle('hidden', !open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? T.menuClose : T.menuOpen);
}
burger.addEventListener('click', () => setMenu(mobMenu.classList.contains('hidden')));
mobMenu.querySelectorAll('.mob-link').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !mobMenu.classList.contains('hidden')) { setMenu(false); burger.focus(); }
});

const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0, rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ---------- 2. FAQ ---------- */
const faqBtns = [...document.querySelectorAll('.faq-q')];
faqBtns.forEach((btn, i) => {
  const panel = btn.nextElementSibling;
  panel.id = 'faq-a-' + i;
  btn.id = 'faq-q-' + i;
  btn.setAttribute('aria-controls', panel.id);
  btn.setAttribute('aria-expanded', 'false');
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-labelledby', btn.id);
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const wasOpen = item.classList.contains('open');
    faqBtns.forEach(b => {
      b.closest('.faq-item').classList.remove('open');
      b.setAttribute('aria-expanded', 'false');
    });
    if (!wasOpen) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
  });
});

/* ---------- 3. Калькулятор опций + промокод ---------- */
const form = document.getElementById('auditForm');
const optCards = [...document.querySelectorAll('.opt')];
const optField = document.getElementById('f-options');
const calcSummary = document.getElementById('calcSummary');
const promoLine = document.getElementById('optPromoLine');
let promo = null; // { code, label, percent?, amount? } once the server confirms the code

function calc() {
  const picked = optCards.filter(c => c.classList.contains('on'));
  const subtotal = BASE_PRICE + picked.reduce((sum, c) => sum + +c.dataset.price, 0);
  let discount = 0;
  if (promo) discount = Math.min(subtotal, promo.max ?? Infinity, promo.percent ? Math.round(subtotal * promo.percent / 100) : promo.amount);
  return { picked, subtotal, discount, total: subtotal - discount };
}
// Codes from the New Year game work for any service, so the form asks which one
let serviceField = null;
const quotedService = () => promo && promo.anyService && serviceField.value !== 'landing' ? serviceField.value : null;
function syncService() {
  const show = !!(promo && promo.anyService);
  if (show && !serviceField) {
    const box = document.createElement('div');
    box.className = 'mt-2';
    box.innerHTML = '<label for="f-service" class="block text-sm font-bold mb-1.5"></label><select class="input" id="f-service" name="service"></select>';
    box.firstChild.textContent = T.serviceLabel;
    serviceField = box.lastChild;
    for (const [id, title] of Object.entries(T.services)) serviceField.add(new Option(title, id));
    serviceField.addEventListener('change', recalc);
    document.getElementById('promoField').append(box);
  }
  if (serviceField) {
    serviceField.parentNode.hidden = !show;
    serviceField.disabled = !show; // disabled fields are left out of the lead
  }
}
const promoText = p => p.percent ? '−' + p.percent + '%' : '−' + fmt(p.amount) + ' ₸';

function recalc() {
  syncService();
  const { picked, subtotal, discount, total } = calc();
  const optSum = subtotal - BASE_PRICE;
  document.getElementById('optSumLabel').textContent = optSum ? T.optSum(fmt(optSum)) : T.optNone;
  document.getElementById('optTotal').textContent = fmt(total) + ' ₸';
  promoLine.hidden = !promo;
  if (promo) promoLine.textContent = T.promoLine(promo.code, promoText(promo), fmt(discount));

  // The form carries option ids; the summary tells the visitor what will be sent
  optField.value = picked.map(c => c.dataset.opt).join(',');
  calcSummary.hidden = !picked.length && !promo;
  if (!calcSummary.hidden) {
    const names = picked.map(c => c.querySelector('h3').textContent.trim());
    calcSummary.innerHTML = ''; // rebuilt from our own strings below, no user input
    const add = (label, value) => {
      const row = document.createElement('div');
      row.className = 'flex justify-between gap-3';
      row.innerHTML = '<span></span><b class="whitespace-nowrap"></b>';
      row.children[0].textContent = label;
      row.children[1].textContent = value;
      calcSummary.appendChild(row);
    };
    const quoted = quotedService();
    if (quoted) {
      add(T.services[quoted], T.servicePrice);
      add(T.rowPromo(promo.code), promoText(promo) + T.promoMax(fmt(promo.max)));
      return;
    }
    add(T.rowBase, fmt(BASE_PRICE) + ' ₸');
    if (names.length) add(T.rowOpts(names.join(', ')), '+ ' + fmt(subtotal - BASE_PRICE) + ' ₸');
    if (promo) add(T.rowPromo(promo.code), '− ' + fmt(discount) + ' ₸');
    add(T.rowTotal, fmt(total) + ' ₸');
  }
}
optCards.forEach(card => card.addEventListener('click', () => {
  card.setAttribute('aria-pressed', String(card.classList.toggle('on')));
  recalc();
}));
// Leaving the calculator for the form: land on the first field
document.getElementById('optCta').addEventListener('click', () => {
  setTimeout(() => form.elements.name.focus({ preventScroll: true }), REDUCED.matches ? 0 : 500);
});

const promoToggle = document.getElementById('promoToggle');
const promoFieldBox = document.getElementById('promoField');
const promoInput = document.getElementById('f-promo');
const promoMsg = document.getElementById('f-promo-msg');
function openPromo() {
  promoFieldBox.hidden = false;
  promoToggle.setAttribute('aria-expanded', 'true');
  promoToggle.hidden = true; // the field has its own label once shown
}
promoToggle.addEventListener('click', () => { openPromo(); promoInput.focus(); });

function setPromoMsg(text, ok) {
  promoMsg.textContent = text;
  promoMsg.className = 'text-xs mt-1.5 ' + (ok ? 'text-[#2F7A4A] font-bold' : 'text-red-700');
}
async function applyPromo() {
  const code = promoInput.value.trim().toUpperCase();
  promo = null;
  if (!code) { setPromoMsg('', true); recalc(); return; }
  setPromoMsg(T.promoChecking, true);
  try {
    const r = await fetch('/api/promo', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    const d = await r.json();
    if (d.ok) {
      promo = d;
      setPromoMsg(T.promoOk(promoText(d) + (d.label ? ' · ' + d.label : '')), true);
      track('promo_applied', { code: d.code });
    } else {
      setPromoMsg(d.error === 'expired' ? T.promoExpired : T.promoUnknown, false);
    }
  } catch {
    setPromoMsg(T.promoNetErr, false);
  }
  recalc();
}
document.getElementById('promoApply').addEventListener('click', applyPromo);
promoInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyPromo(); } });
promoInput.addEventListener('input', () => { if (promo) { promo = null; setPromoMsg('', true); recalc(); } });

// Ad and stories links carry ?promo=CODE and utm_* — prefill them so the lead shows where it came from
const qs = new URLSearchParams(location.search);
['utm_source', 'utm_medium', 'utm_campaign'].forEach(k => {
  if (qs.get(k)) form.elements[k].value = qs.get(k).slice(0, 100);
});
if (qs.get('promo')) {
  openPromo();
  promoInput.value = qs.get('promo').slice(0, 32).toUpperCase();
  applyPromo();
}

/* ---------- 4. Форма заявки ---------- */
const btn = document.getElementById('auditBtn');
const BTN_TXT = btn.textContent;
const REQUIRED = [
  { el: form.elements.name, err: document.getElementById('f-name-err') },
  { el: form.elements.contact, err: document.getElementById('f-contact-err') },
  { el: form.elements.consent, err: document.getElementById('f-consent-err') },
];
const filled = el => el.type === 'checkbox' ? el.checked : !!el.value.trim();
function setFieldError(f, bad) {
  f.el.setAttribute('aria-invalid', String(bad));
  f.err.hidden = !bad;
}
// Clear a field's error as soon as the user fixes it
REQUIRED.forEach(f => f.el.addEventListener(f.el.type === 'checkbox' ? 'change' : 'input', () => { if (filled(f.el)) setFieldError(f, false); }));

function showFormError(text) {
  let err = document.getElementById('auditErr');
  if (!err) {
    err = document.createElement('p');
    err.id = 'auditErr';
    err.setAttribute('role', 'alert');
    err.className = 'text-sm text-center text-red-700';
    form.appendChild(err);
  }
  // Static markup with our own text only, never user input
  err.innerHTML = text + T.errTail(
    '<a href="' + TG + '" target="_blank" rel="noopener" class="font-bold underline">Telegram</a>',
    '<a href="' + WA + '" target="_blank" rel="noopener" class="font-bold underline">WhatsApp</a>');
}

// Cloudflare Turnstile: loaded only when a site key is configured
let turnstileId = null;
if (TURNSTILE_SITEKEY) {
  window.onTurnstileLoad = () => {
    turnstileId = turnstile.render('#turnstileBox', { sitekey: TURNSTILE_SITEKEY, language: T.turnstileLang });
  };
  const ts = document.createElement('script');
  ts.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTurnstileLoad&render=explicit';
  ts.async = true;
  document.head.appendChild(ts);
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const invalid = REQUIRED.filter(f => !filled(f.el));
  REQUIRED.forEach(f => setFieldError(f, invalid.includes(f)));
  if (invalid.length) { invalid[0].el.focus(); return; }

  btn.disabled = true;
  btn.textContent = T.sending;
  // An unconfirmed code still travels with the lead; the server re-checks it
  fetch('/api/lead', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    // lang tells the owner which language to reply in
    body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), lang: LANG }),
  })
    .then(r => r.json().then(d => { if (!r.ok || !d.ok) throw new Error(d.error || r.status); }))
    .then(() => {
      form.classList.add('hidden');
      document.getElementById('auditOk').classList.remove('hidden');
      document.getElementById('auditOkTitle').focus();
      track('lead_submit', { promo: promo ? promo.code : '', options: optField.value, lang: LANG });
    })
    .catch(err => {
      btn.disabled = false;
      btn.textContent = BTN_TXT;
      // Turnstile tokens are single-use: a new one is needed for the retry
      if (turnstileId !== null && window.turnstile) turnstile.reset(turnstileId);
      showFormError(T.errors[err.message] || T.errGeneric);
    });
});

/* ---------- 5. Портфолио: данные ---------- */
// Every project ships 5 desktop (1416×768) and 5 mobile (585×1266 = 390px viewport @1.5x) WebP shots; 01 = hero, 02–05 = key sections
const shots = id => [1,2,3,4,5].map(n => ROOT + 'screenshots/' + id + '/0' + n + '.webp');
const mshots = id => [1,2,3,4,5].map(n => ROOT + 'screenshots/' + id + '/m/0' + n + '.webp');
// Must match the Tailwind `sm` breakpoint used in the image classes below
const MOBILE_Q = '(max-width: 639px)';
const MOBILE = matchMedia(MOBILE_Q);
// Figures in case texts are only those visible on the client's live site or in its screenshots
const works = [
  {
    id:'cafecat', name:'Café Cat', cat:'Концепт кофейни',
    tag:'Кошки нет. Есть её тень, и она ведёт по залу',
    tagline:'3D-кофейня, где столик выбирают по виду',
    url:'https://cafe-cat-3d.altyn-click.workers.dev/',
    about:'Концепт сайта спешелти-кофейни в Алматы, куда приходят поработать с ноутбуком. Самой кофейни пока нет, поэтому на сайте нет адреса и отзывов. Я поставила себе задачу передать атмосферу места одним образом, который запоминается с первого экрана, и при этом оставить простыми меню, заказ и бронь столика.',
    done:[
      'Первый экран: на солнечной стене сидит тень кошки и следит за курсором. Тень настоящая, в реальном времени её отбрасывает невидимая 3D-модель.',
      'Прокрутка как фильм: зелёное зерно обжаривается, становится помолом и попадает в чашку, потом камера идёт по залу и выходит на вечернюю улицу.',
      'Меню из 11 позиций: каждый напиток и каждое блюдо можно покрутить в 3D, рядом цена и кнопка «В корзину».',
      'Корзина и заказ: в зале или с собой, к нужному времени, с итоговой суммой.',
      'Бронь столика: гость выбирает место у розетки, за общим столом, в тихой зоне или на веранде, и камера сразу показывает его. Заказ из корзины можно попросить подать к приходу.',
      'Русская и казахская версии, свои ракурсы для телефона и запасная версия для браузеров без 3D.'
    ],
    highlight:'Кофейни обычно обещают уют словами, а здесь его видно до визита: зал, посуду, еду и свет я собрала в 3D для этого сайта, без стоковых фотографий. Сайт честно предупреждает, что это концепт и заявки никуда не уходят. Для настоящей кофейни заказ и бронь откроются готовым сообщением в её WhatsApp.'
  },
  {
    id:'savepoint', name:'Save Point', cat:'Кофейня и коворкинг',
    tag:'Стол с розеткой и кофе к нужной минуте',
    tagline:'Бронь стола за 30 секунд — эспрессо готов к приходу',
    url:'https://savepoint-1hu.pages.dev/',
    about:'Лендинг спешелти-кофейни и laptop-friendly пространства в центре Алматы для фрилансеров, стартаперов и тех, кто назначает встречи в центре. Их главная боль — кружить по залу в поисках свободного стола с розеткой и ловить косые взгляды персонала из-за ноутбука. Задача — перенести выбор места и заказ в онлайн и привести к брони стола или предзаказу напитка.',
    done:[
      'UX-структура «знакомая ситуация → решение»: четыре боли алматинских кофеен — полная посадка, охота за розеткой, «с ноутбуком нельзя», хаос с бронью — и таблица «что у нас есть → что это даёт тебе».',
      'Интерактивная карта зала: три зоны (у окна, для встреч, тихий угол), статусы «свободен / скоро освободится / занят» и выбор стола в один клик.',
      'Онлайн-предзаказ: меню по категориям, корзина с допами и итоговой суммой — напиток готов к точной минуте прихода.',
      'Брони и заказы уходят в Telegram-бот кофейни через серверную функцию Cloudflare: валидация полей, защита от спама и ограничение частоты заявок.',
      'Триггеры конверсии: welcome-промокод −20%, индикатор загрузки зала в часы пик и отдельный сценарий брони ивент-зоны на 8–12 человек.',
      'Стиль ретро-терминала: неоновый зелёный на тёмном фоне, пиксельный шрифт, собственный пиксельный курсор и печенье с предсказаниями в первом экране.'
    ],
    highlight:'Сайт говорит на языке своей аудитории: интерфейс оформлен как игровой терминал 90-х — окна TABLE_BOOKING.SYS и INVENTORY_MENU.DAT, метка «checkpoint loaded». Название Save Point превращается в обещание: здесь можно «сохраниться» — занять стол заранее и не тратить время на поиск места.'
  },
  {
    id:'elara', name:'ELARA Dental', cat:'Стоматология',
    tag:'Стоматология с ценой, известной до лечения',
    tagline:'3D-кабинет, где план лечения с ценой заполняется на глазах',
    url:'https://elara-dental.pages.dev/',
    about:'Сайт новой стоматологической клиники ELARA Dental в Алматы: лечение, эстетика и протезирование для взрослых и детей. Многие откладывают визит из-за прошлого неудачного опыта и страха неожиданного счёта. Я поставила себе задачу показать приём по шагам и объяснить, что цена известна до лечения.',
    done:[
      'Сайт начинается в светлом кабинете у окна. Камера обходит комнату, и у каждого сомнения пациента своё место: про ребёнка написано рядом с деревянным слоником, про большой счёт рядом с пустым бланком плана.',
      'Три вида снимков показаны на модели зубов: рамка прицельного снимка идёт за курсором, потом обе челюсти разворачиваются в панораму, а объёмный снимок листается слой за слоем.',
      'План лечения заполняется по строкам: осмотр, этапы, итог, согласие. Имя из формы записи появляется на листе чернилами.',
      'Четыре направления стоят на полках: пломба садится в зуб, раскрывается шкала оттенков, коронка встаёт на место.',
      'Отзывов у новой клиники ещё нет, и сайт говорит об этом прямо: на столике лежит пустая книга, а рядом перечислено то, что можно проверить на месте.',
      'Свои ракурсы для телефона, версии без анимации и без 3D. Пока сцена загружается, страницу уже можно листать и читать.'
    ],
    highlight:'Главную мысль видно без слов: сначала бланк плана пустой, а к концу страницы на нём этапы, итог и согласие. Комнату, зубы и свет я собрала в 3D для этого сайта, без стоковых фотографий. Сайт честно предупреждает, что это не интерьер клиники.'
  },
  {
    id:'alba', name:'Alba', cat:'Салон красоты',
    tag:'Красота за 90 минут · время для себя',
    tagline:'Красота за 90 минут — премиум без потери времени',
    url:'https://alba-7wj.pages.dev/',
    about:'Премиальный лендинг салона красоты Alba в Алматы для занятых женщин 25–45 лет. Услуги: сложное окрашивание, ногтевой сервис, брови. Задача — снять три главных страха клиентки: «испортят волосы», «отнимут полдня», «обманут с ценой» — и привести к записи через форму или WhatsApp.',
    done:[
      'UX-структура «проблема — решение»: блок «Знакомо?» с типичными салонными болями — и как Alba их решает.',
      'Блок 5 отличий: параллельное обслуживание в 4 руки (по данным салона — экономия времени до 40%), гарантия, фиксированный прайс, стерильность, локация.',
      'Премиальный визуал: лаконичная тёмная палитра, переключатель светлой темы, плавные микроанимации.',
      'Прозрачные услуги и цены: калькулятор стоимости визита и честный фиксированный чек.',
      'Профили мастеров с прямой записью к конкретному специалисту.',
      'Конверсия: сквозные CTA, WhatsApp в 1 клик и FAQ.'
    ],
    highlight:'Заголовок «Красота за 90 минут» превращает абстрактное «быстро» в конкретный факт, а концепция «время для себя» и сценарий премиального визита делают экономию времени частью ценности бренда Alba.'
  },
  {
    id:'proremont', name:'ProRemont', cat:'Концепт ремонта',
    tag:'Лазерный луч превращает бетон в готовую квартиру',
    tagline:'3D-квартира, где ремонт проходит у вас на глазах',
    url:'https://proremont-11k.pages.dev/',
    about:'Концепт сайта компании, которая делает ремонт квартир под ключ в Алматы. Самой компании нет, поэтому на сайте нет отзывов, адреса и чужих объектов, а цены условные. В ремонте люди боятся, что смета вырастет, подрядчик пропадёт, а сроки сорвутся. Я поставила себе задачу ответить на эти страхи и показать весь ремонт так, чтобы его хотелось досмотреть до конца.',
    done:[
      'Первый экран: в бетонной коробке стоит лазерный уровень, и там, где проходит луч, видна готовая квартира. Луч следует за курсором.',
      'Прокрутка ведёт по этапам: замер, черновые работы, чистовая отделка, сдача. По дороге сайт объясняет, что платить нужно только после подписанного акта.',
      '«До и после» для гостиной, ванной и спальни: границу между голым бетоном и готовым ремонтом гость двигает сам.',
      'Калькулятор сметы: три вида ремонта по 35 000, 65 000 и 95 000 ₸ за м², площадь и дополнительные услуги. Вместе с выбором меняется и 3D-модель квартиры.',
      'Две версии на выбор: лёгкая с готовыми кадрами комнат или 3D-прогулка. Тексты, цены и калькулятор одинаковые, переключиться можно в любой момент.',
      'Свои ракурсы для телефона, управление с клавиатуры и форма записи на бесплатный замер.'
    ],
    highlight:'Квартиру, мебель, свет и вид из окна я сделала в 3D для этого сайта, фотографий чужих интерьеров здесь нет. Сайт честно предупреждает, что это концепт и заявки никуда не уходят. Для настоящей компании я поставлю её цены и контакты и подключу форму к её Telegram.'
  },
  {
    id:'tropinka', name:'Тропинка', cat:'Детский центр',
    tag:'Подготовка к школе и развитие детей 3–6 лет',
    tagline:'«Тропинка к школе» — подготовка без родительской тревоги',
    url:'https://tropinka.pages.dev/',
    about:'Конверсионный одностраничный сайт для детского центра в Алматы. Программы для детей 3–6 лет: подготовка к школе, логопедия, студия рисования, казахский и английский языки. Задача — снять родительскую тревогу «не опоздали ли мы», понятно объяснить методику и программы и перевести сомневающегося родителя в запись на пробное занятие.',
    done:[
      'UX/UI и структура: логика от боли к решению — доверие и социальные доказательства, методика, программы, преподаватели, цены.',
      'Социальные доказательства: рейтинг центра на 2ГИС (5.0 по данным карточки центра) и отзывы родителей.',
      'Прозрачные программы и тарифы: 3 формата посещений + отдельные услуги — логопед, студия рисования.',
      'Блок преподавателей: профили специалистов закрывают возражение «кому я доверяю ребёнка».',
      'Адаптивная вёрстка под мобильные, с которых заходит основной трафик родителей.',
      'Техническая оптимизация: AVIF, WebP, WOFF2 — быстрая загрузка; конверсия через форму записи, WhatsApp, прайс и сквозные CTA.'
    ],
    highlight:'Дизайн-блок «Мысль → Движение → Творчество» визуализирует саму методику центра, а не просто описывает её текстом. Родитель считывает подход «Тропинки» ещё до чтения программы, а мягкая природная палитра и образ пути формируют чувство безопасности и заботы с первой секунды.'
  },
  {
    id:'steps', name:'Steps', cat:'Концепт детского центра',
    tag:'Пирамидка растёт вместе с ребёнком',
    tagline:'3D-сайт, где каждый шаг ребёнка виден родителям',
    url:'https://stupenky.pages.dev/',
    about:'Концепт сайта развивающего центра в Алматы для детей от 1,5 до 7 лет. Родителей часто пугает неизвестность: что происходит на занятии, пока меня нет рядом. Я поставила себе задачу показать это, а не пообещать словами, и привести к записи на пробное занятие.',
    done:[
      'Главный герой: деревянная пирамидка в красной шапке. При прокрутке она поднимается по игровой лестнице из букв S-T-E-P-S, и на ступенях ей добавляются кольца. Четыре кольца означают четыре возраста.',
      'Трансляция в телефоне: на его экране та же комната в реальном времени, снятая камерой со стены. Малышу можно помахать.',
      'Советы психолога, логопеда, дефектолога и нейропсихолога открываются прямо на странице и отвечают на конкретные вопросы родителей.',
      'Три тарифа с таблицей «Что входит» и ценой в месяц: 15 900, 27 900 и 38 900 ₸.',
      'Короткая форма записи: имя, телефон, возраст ребёнка. Выбранный тариф подставляется сам.',
      'Свои ракурсы для телефона, версии без анимации и без 3D. Пока сцена загружается, страницу уже можно листать и читать.'
    ],
    highlight:'Рост ребёнка видно без слов: к последней ступени на пирамидке все четыре кольца. Комнату, игрушки и свет я собрала в 3D для этого сайта, без стоковых фотографий. Сайт честно предупреждает, что это концепт и заявки никуда не уходят.'
  },
  {
    id:'targetolog', name:'Азамат Жеңісұлы', cat:'Таргетолог',
    tag:'Таргет, который окупается ×3 — и это можно посчитать',
    tagline:'Системный таргет вместо «настроил и надеялся»: 7 шагов и живой расчёт цели',
    url:'https://azamat-targetolog.pages.dev/v1',
    about:'Персональный сайт таргетолога из Алматы, который запускает рекламу в Instagram, Facebook и TikTok для товарного бизнеса, сферы услуг, экспертов и онлайн-школ. Услуга невидимая, а главный вопрос предпринимателя — «вернутся ли мои деньги». Задача — показать подход и логику работы, назвать результат языком денег (×3) и привести к разговору в WhatsApp.',
    done:[
      'Оффер на первом экране — «Таргетированная реклама, которая окупается ×3» — и четыре цифры доверия: 4+ года практики, ×3 целевой ROI, 5–10 видеокреативов на запуск, 80% успеха рекламы зависит от креатива.',
      'Блок «Обо мне» с принципами работы (аналитика, креативная стратегия, работа на окупаемость, системный подход) и списком ниш: товарный бизнес, услуги, эксперты, онлайн-школы.',
      'Система из 7 шагов — от анализа аудитории и ТЗ для видеокреативов до A/B-тестов, оптимизации и отчётности — карточками «бенто» вместо длинного текста.',
      'Интерактивный расчёт цели: ползунок бюджета показывает целевой возврат и чистую прибыль (вложения 1 000 000 ₸ → 3 000 000 ₸ возврата).',
      'Честный подход к отзывам: вместо выдуманных цитат — контакты действующих клиентов по запросу.',
      'Конверсия: кнопка WhatsApp в шапке и на каждом экране, закреплённая кнопка «Обсудить проект» на телефоне и копирование номера в один клик.'
    ],
    highlight:'Сайт говорит на языке предпринимателя: не охваты и клики, а «1 ₸ → 3 ₸+». Ползунок калькулятора превращает обещание в цифры для бюджета самого клиента, а тёмная палитра с изумрудным акцентом и фото эксперта на первом экране задают тон спокойной профессиональной уверенности.'
  },
  {
    id:'wedding', name:'Айгерим &amp; Тимур', cat:'Свадебное приглашение',
    tag:'Свадьба, на которой гость знает свой стол и свой трансфер',
    tagline:'Всё, о чём гость спросил бы в чате, — на одной странице',
    url:'https://azamat-targetolog.pages.dev/v2',
    about:'Сайт-приглашение на свадьбу 12 июня 2027 года в саду «Бес Терек» в предгорьях Алатау. Обычно гостям приходится собирать детали из десятка сообщений: во сколько, куда ехать, что надеть, где сидеть, что дарить. Задача — собрать всё по одному адресу и получить от каждого гостя ответ о присутствии, выборе горячего и трансфере.',
    done:[
      'Первый экран: имена пары, дата, обратный отсчёт до свадьбы и две кнопки — «Подтвердить присутствие» и «Программа дня».',
      '«Как всё началось»: история пары таймлайном из трёх вех — 2019, 2022, 2026 — живым личным тоном вместо шаблонного приглашения.',
      'Программа дня с таймлайном, карточкой места и логистикой: адрес, трансфер в 13:00 от площади Республики с возвратом в 23:30, бесплатная парковка на 60 машин.',
      'Дресс-код через палитру: восемь цветов «летних гор» — гранат, шафран, бирюза, пыльная роза и другие — и понятное предупреждение, что белый и молочный остаются за невестой.',
      'Рассадка с поиском: гость вводит имя или фамилию и находит свой стол среди 6 столов и 33 приглашений; столы названы в честь мест, где пара бывала вдвоём.',
      'Вишлист с кнопкой «Я подарю», чтобы подарки не повторялись, и анкета гостя: присутствие, число гостей, горячее (бешбармак, форель, овощное), трансфер, песня для танцпола и пожелание молодым на общую стену.'
    ],
    highlight:'Сайт говорит голосом пары: «Три года, две вершины и одна очередь на канатку», шутка про три кофемашины в вишлисте и казахское приветствие «Тойымызға қош келдіңіздер!» на первом экране. Практичные блоки — рассадка, трансфер, анкета — поданы через характер пары, поэтому информация не выглядит инструкцией.'
  },
  {
    id:'birthday', name:'Миссия «Мирон-7»', cat:'Детский праздник',
    tag:'День рождения как космический рейс с посадочным талоном',
    tagline:'Родители отвечают за минуту, ребёнок ждёт старта',
    url:'https://azamat-targetolog.pages.dev/v3',
    about:'Сайт-приглашение на седьмой день рождения в космической теме: 17 октября 2026, 14:00–18:00, детский центр «Орбита» в Алматы. Родителям приглашённых детей нужно быстро понять, куда и во сколько идти, что надеть и что подарить, а организатору — собрать ответы, аллергии и время забора без десятка личных сообщений. Задача — превратить организационную рассылку в игру, в которую интересно играть и взрослым, и детям.',
    done:[
      'Первый экран: «Мирону — 7!», ракета с подсказками «пуск в 14:00» и «нажми на ракету», дата, время, место, дресс-код и обратный отсчёт до старта.',
      'Программа как «полётный план»: время, этапы и цветные метки (Встреча, Игры, Квест, Еда, Шоу); в день праздника текущий пункт подсвечивается сам.',
      '«Кого мы ждём»: гости карточками членов экипажа с ролями (штурман, бортинженер, пилот) и счётчики «Летят / Ответили / На борту», которые обновляются по мере ответов.',
      'Грузовой отсек вместо вишлиста: кнопка «Я подарю» отмечает подарок, чтобы у именинника не оказалось двух телескопов, и показывает ориентир по цене.',
      'Анкета «Кто летит?»: имя из списка, три статуса (Лечу! / Пока не знаю / Не получится), счётчики детей и взрослых, пожелание Мирону и поле «Что важно знать организаторам».',
      'Посадочный талон после ответа и памятка для экипажа: сменная обувь, блестящая одежда, родители могут остаться, забрать детей можно с 17:50 до 18:15.'
    ],
    highlight:'Вся логистика праздника подана как космический рейс: приглашение — «приглашение на борт», регистрация — «посадочный талон», пожелания — «бортовой журнал». Интерфейс остаётся понятным для родителей, а ребёнку достаются ракета и собственный посадочный талон; плотные контуры и оранжево-розовые акценты на светло-голубом фоне держат настроение детской мультяшной игры.'
  }
];
works.forEach(w => {
  // Translated fields (cat, tag, tagline, about, done, highlight) replace the Russian ones
  Object.assign(w, L10N.works && L10N.works[w.id]);
  w.cover = shots(w.id)[0];
  w.shots = shots(w.id);
  w.mshots = mshots(w.id);
  w.mcover = w.mshots[0];
});

/* ---------- 6. Портфолио: стопка → кейс, сетка по кнопке ---------- */
// Grid cards are static HTML (indexable); the stack is built here from the same data
const pic = (w, cls) =>
  '<picture><source media="' + MOBILE_Q + '" srcset="' + w.mcover + '" width="585" height="1266">' +
  '<img src="' + w.cover + '" alt="" width="1416" height="768" loading="lazy" decoding="async" class="' + cls + '"></picture>';
const stackEl = document.getElementById('workStack');
const gridEl  = document.getElementById('workGrid');
const galToggle = document.getElementById('galToggle');
const galBtnTxt = document.getElementById('galBtnTxt');
let expanded = false;

works.forEach((w, i) => {
  // Stack card: a real button that opens the case directly (no intermediate grid step)
  const sp = document.createElement('button');
  sp.type = 'button';
  sp.className = 'ws-pos text-left';
  sp.dataset.work = w.id;
  sp.setAttribute('aria-haspopup', 'dialog');
  sp.style.zIndex = 10 + i;
  sp.innerHTML =
    // Visible text stays the accessible name; the prefix only adds context for screen readers
    '<span class="sr-only">' + T.openCase + '</span>' +
    '<div class="ws-card glass glass-fan w-40 sm:w-56 md:w-72 overflow-hidden">' +
      '<div class="shot-frame overflow-hidden m-1.5 md:m-2 mb-0 md:mb-0 rounded-[20px]">' +
      pic(w, 'w-full aspect-square sm:aspect-[59/32] object-cover object-top pointer-events-none select-none') + '</div>' +
      '<div class="p-3 md:p-4"><div class="text-[10px] font-disp uppercase tracking-[0.2em] text-golddeep">' + w.cat + '</div>' +
      '<div class="font-extrabold text-sm md:text-base leading-tight mt-1">' + w.name + '</div></div></div>';
  // Hovered or focused card comes to the front so it's fully visible
  const front = () => sp.style.zIndex = 40;
  const back = () => sp.style.zIndex = 10 + i;
  sp.addEventListener('mouseenter', front);
  sp.addEventListener('mouseleave', back);
  sp.addEventListener('focus', front);
  sp.addEventListener('blur', back);
  stackEl.appendChild(sp);
});

// Switch from the no-JS grid to the stack view
stackEl.hidden = false;
gridEl.style.display = 'none';
document.getElementById('galControls').hidden = false;

function layoutStack() {
  if (expanded) return;
  const cards = [...stackEl.children];
  if (!cards.length) return;
  // Two fan rows; phones get as many rows of three as needed, otherwise the cards overlap until captions are unreadable.
  // The row gap comes from the real card height, so the lower row never covers the captions above it
  const rows = stackEl.clientWidth < 520 ? Math.ceil(cards.length / 3) : 2;
  const perRow = Math.ceil(cards.length / rows);
  const w = cards[0].offsetWidth, h = cards[0].offsetHeight;
  const rowGap = h + 24;
  // Neighbours overlap by ~8% on wide screens; on phones the fan compresses to fit the container
  const spread = Math.max(0, Math.min((stackEl.clientWidth - w) / 2, w * 0.92));
  // Extra room for hover lift and the rotated corners
  stackEl.style.height = ((rows - 1) * rowGap + h + 56) + 'px';
  cards.forEach((c, i) => {
    const row = Math.floor(i / perRow), col = i % perRow;
    const inRow = Math.min(perRow, cards.length - row * perRow);
    // k is normalized to -1…1 inside the row; a lone card stays centred
    const half = (inRow - 1) / 2;
    const k = half ? (col - half) / half : 0;
    const y = (row - (rows - 1) / 2) * rowGap + 10 * k * k;
    c.style.transform = 'translate(-50%,-50%) translateX(' + (k * spread) + 'px) translateY(' + y + 'px) rotate(' + (k * 6) + 'deg)';
  });
}
layoutStack();
addEventListener('resize', layoutStack, { passive: true });

function expand() {
  expanded = true;
  stackEl.classList.add('hide');
  galBtnTxt.textContent = T.galCollapse;
  galToggle.setAttribute('aria-expanded', 'true');
  later(() => {
    stackEl.style.display = 'none';
    gridEl.style.display = 'grid';
    gridEl.classList.add('prep');
    raf2(() => gridEl.classList.remove('prep'));
  }, 380);
}
function collapse() {
  expanded = false;
  gridEl.classList.add('prep');
  galBtnTxt.textContent = T.galExpand;
  galToggle.setAttribute('aria-expanded', 'false');
  later(() => {
    gridEl.style.display = 'none';
    stackEl.style.display = '';
    layoutStack();
    raf2(() => stackEl.classList.remove('hide'));
  }, 300);
}
galToggle.addEventListener('click', () => expanded ? collapse() : expand());
[stackEl, gridEl].forEach(root => root.addEventListener('click', e => {
  const card = e.target.closest('[data-work]');
  if (card) openWork(card.dataset.work, card);
}));

/* ---------- 7. Модалка проекта ---------- */
const modal = document.getElementById('workModal');
const modalBody = document.getElementById('modalBody');
let curWork = null, shotIdx = 0, lastFocus = null;
// Phone users get phone screenshots; the set is picked at open time and re-picked on breakpoint change
const curShots = () => MOBILE.matches ? curWork.mshots : curWork.shots;
const shotAlt = i => T.shotAlt(curWork.name, i + 1, curShots().length);
const thumbCls = on => 'th flex-none w-12 h-20 sm:w-20 sm:h-14 rounded-xl overflow-hidden border-2 ' +
  (on ? 'border-gold' : 'border-transparent opacity-70 hover:opacity-100') + ' transition bg-slate';

const EXT = '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
function renderWork() {
  modalBody.innerHTML =
    '<div class="relative bg-slate select-none">' +
      '<img id="shotImg" src="' + curShots()[0] + '" alt="' + shotAlt(0) + '" ' + (MOBILE.matches ? 'width="585" height="1266"' : 'width="1416" height="768"') + ' class="w-full aspect-[585/1266] max-h-[75vh] object-contain sm:aspect-[59/32] sm:max-h-none sm:object-cover object-top bg-slate">' +
      '<button type="button" data-dir="-1" aria-label="' + T.prevShot + '" class="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full glass-tag hover:bg-gold text-white flex items-center justify-center transition"><svg aria-hidden="true" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>' +
      '<button type="button" data-dir="1" aria-label="' + T.nextShot + '" class="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full glass-tag hover:bg-gold text-white flex items-center justify-center transition"><svg aria-hidden="true" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>' +
      '<div id="shotCnt" aria-live="polite" class="absolute bottom-3 right-4 text-xs font-bold glass-tag px-3 py-1.5 rounded-full">1 / ' + curShots().length + '</div>' +
      '<button type="button" data-close aria-label="' + T.closeCase + '" class="absolute top-3 right-3 w-11 h-11 rounded-full glass-tag hover:bg-ink/70 flex items-center justify-center transition"><svg aria-hidden="true" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button>' +
    '</div>' +
    '<div id="thumbs" class="flex gap-2 px-5 md:px-8 -mt-6 relative z-10 overflow-x-auto pb-1">' +
      curShots().map((s, i) =>
        '<button type="button" data-thumb="' + i + '" aria-label="' + T.showScreen(i + 1) + '"' + (i === 0 ? ' aria-current="true"' : '') + ' class="' + thumbCls(i === 0) + '"><img src="' + s + '" alt="" loading="lazy" class="w-full h-full object-cover object-top"></button>'
      ).join('') +
    '</div>' +
    '<div class="p-6 md:p-9">' +
      '<div class="flex flex-wrap items-center gap-2">' +
        '<span class="text-[11px] font-disp uppercase tracking-[0.2em] bg-gold/15 text-golddeep px-3 py-1.5 rounded-full">' + curWork.cat + '</span>' +
        '<span class="text-[11px] font-disp uppercase tracking-[0.2em] glass-chip text-mut px-3 py-1.5 rounded-full">' + T.city + '</span></div>' +
      '<h3 id="workTitle" class="font-disp font-extrabold text-2xl md:text-[1.7rem] mt-4 leading-tight">' + curWork.name + '</h3>' +
      '<p class="text-golddeep font-bold mt-1.5">' + curWork.tagline + '</p>' +
      '<p class="mt-4 text-mut leading-relaxed">' + curWork.about + '</p>' +
      '<h4 class="mt-8 text-[11px] font-disp uppercase tracking-[0.22em] text-mut font-normal">' + T.done + '</h4>' +
      '<ul class="mt-4 grid sm:grid-cols-2 gap-x-8 gap-y-3">' +
        curWork.done.map(d => '<li class="chk"><span class="ic">' + CHK + '</span><p>' + d + '</p></li>').join('') +
      '</ul>' +
      '<div class="mt-8 glass-inset p-5" style="background:linear-gradient(120deg,rgba(141,232,226,.32),rgba(188,168,248,.3))">' +
        '<div class="text-[11px] font-disp uppercase tracking-[0.22em] text-golddeep mb-2">' + T.highlight + '</div>' +
        '<p class="leading-relaxed text-ink/85">' + curWork.highlight + '</p></div>' +
      '<div class="mt-8 flex flex-wrap items-center gap-4">' +
        '<a href="#audit" data-to-form class="btn btn-gold px-7 py-3.5">' + T.wantSimilar + ' ' + ARR + '</a>' +
        // Live link is optional: projects without a public URL simply don't get the button
        (curWork.url ? '<a href="' + curWork.url + '" target="_blank" rel="noopener" class="btn btn-ghost px-7 py-3.5">' + T.viewSite + ' ' + EXT + '</a>' : '') +
        '<span class="text-sm text-mut">' + T.tellMore('<a href="' + TG + '" target="_blank" rel="noopener" class="font-bold underline text-golddeep">' + T.tellMoreLink + '</a>') + '</span></div>' +
    '</div>';
}
function openWork(id, trigger) {
  curWork = works.find(w => w.id === id);
  shotIdx = 0;
  lastFocus = trigger || document.activeElement;
  renderWork();
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  modal.querySelector('.overflow-y-auto').scrollTop = 0;
  raf2(() => modal.classList.add('open'));
  // Move focus inside the dialog; the title gives screen readers the case name
  modal.querySelector('button[data-close]').focus();
  track('case_open', { case: id });
}
function closeWork(returnFocus = true) {
  if (modal.classList.contains('hidden')) return;
  if (!returnFocus) lastFocus = null;
  modal.classList.remove('open');
  later(() => {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
    // Return focus to the card that opened the case (it may be hidden if the view switched)
    if (lastFocus && lastFocus.offsetParent !== null) lastFocus.focus();
  }, 300);
}
function setShot(i) {
  const list = curShots(), n = list.length;
  shotIdx = (i + n) % n;
  const img = document.getElementById('shotImg');
  img.src = list[shotIdx];
  img.alt = shotAlt(shotIdx);
  document.getElementById('shotCnt').textContent = (shotIdx + 1) + ' / ' + n;
  document.querySelectorAll('#thumbs .th').forEach((t, k) => {
    t.className = thumbCls(k === shotIdx);
    if (k === shotIdx) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
  });
}
MOBILE.addEventListener('change', () => {
  if (!curWork || modal.classList.contains('hidden')) return;
  const keep = shotIdx;
  renderWork();
  setShot(keep);
});
modal.addEventListener('click', e => {
  // "Хочу похожий сайт": close the case first (body scroll is locked while it's open), then go to the form
  const toForm = e.target.closest('[data-to-form]');
  if (toForm) {
    e.preventDefault();
    closeWork(false);
    later(() => {
      document.getElementById('audit').scrollIntoView({ behavior: REDUCED.matches ? 'auto' : 'smooth' });
      form.elements.name.focus({ preventScroll: true });
    }, 320);
    return;
  }
  if (e.target.closest('[data-close]') || e.target.dataset.close !== undefined) return closeWork();
  const nav = e.target.closest('[data-dir]');
  if (nav) return setShot(shotIdx + +nav.dataset.dir);
  const th = e.target.closest('[data-thumb]');
  if (th) return setShot(+th.dataset.thumb);
});
addEventListener('keydown', e => {
  if (modal.classList.contains('hidden')) return;
  if (e.key === 'Escape') return closeWork();
  if (e.key === 'ArrowRight') return setShot(shotIdx + 1);
  if (e.key === 'ArrowLeft') return setShot(shotIdx - 1);
  if (e.key === 'Tab') {
    // Focus trap: Tab cycles through the dialog's own controls only
    const f = [...modal.querySelectorAll('a[href], button:not([disabled])')].filter(el => el.offsetParent !== null);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  }
});

/* ---------- 8. Год в футере ---------- */
document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- 9. Свет внутри стекла следует за курсором ---------- */
// Moves the inner glow (--gx/--gy, registered in input.css) towards the pointer; mouse/pen only, never on touch or reduced motion
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !REDUCED.matches) {
  document.addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest('.glass-lift, .hero-panel, .glass-form');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    el.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  }, { passive: true });
  // Leaving a card hands the light back to its resting position from CSS
  document.addEventListener('pointerout', e => {
    const el = e.target.closest && e.target.closest('.glass-lift, .hero-panel, .glass-form');
    if (el && !el.contains(e.relatedTarget)) { el.style.removeProperty('--gx'); el.style.removeProperty('--gy'); }
  }, { passive: true });
}
