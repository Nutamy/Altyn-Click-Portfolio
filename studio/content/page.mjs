// One template for three languages. t(ru) finds the translation in triples.mjs (or the older legacy.mjs) and the build fails if it is missing.
export const LANGS = { ru: { path: '/', og: 'ru_RU', img: '/og.jpg', brief: 'https://brief-aq7.pages.dev/' }, kk: { path: '/kz/', og: 'kk_KZ', img: '/og-kz.jpg', brief: 'https://brief-aq7.pages.dev/kz/' }, en: { path: '/en/', og: 'en_US', img: '/og-en.jpg', brief: 'https://brief-aq7.pages.dev/en/' } };
const SITE = 'https://altyn-click.com';
const TG = 'https://t.me/altynclick', WA = 'https://wa.me/message/SEVFCLAYNOANG1', IG = 'https://instagram.com/altyn.click';
const FEATURED = ['cafecat', 'elara', 'proremont', 'steps'];
const DYE = { cafecat: '#c4452d', elara: '#e9eef2', proremont: '#f0641e', steps: '#f4b32c', savepoint: '#27d17c', alba: '#d8317d', tropinka: '#7fb54a', targetolog: '#0fa37a', wedding: '#b3122f', birthday: '#ff8a2a' };
const esc = s => s.replace(/&(?!amp;|nbsp;|lt;|gt;)/g, '&amp;').replace(/"/g, '&quot;');

export function render({ lang, t, cases, js, css, version }) {
  const L = LANGS[lang];
  const c = id => cases[id][lang];
  const money = n => n.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU').replace(/\s/g, '&nbsp;') + '&nbsp;₸';
  const ext = 'target="_blank" rel="noopener"';
  const shot = (id, alt, eager) => `<picture><source media="(max-width: 639px)" srcset="/screenshots/${id}/m/01.webp" width="585" height="1266"><img src="/screenshots/${id}/01.webp" width="1416" height="768" alt="${esc(alt)}" ${eager ? '' : 'loading="lazy" '}decoding="async"></picture>`;
  const langs = cls => `<nav class="${cls}" aria-label="${t('Язык сайта')}">${[['ru', 'Рус', '/'], ['kk', 'Қаз', '/kz/'], ['en', 'Eng', '/en/']].map(([l, n, h]) => `<a href="${h}" hreflang="${l}" lang="${l}" data-lang${l === lang ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
  const NAV = [['sites', t('Сайты')], ['games', t('Игры')], ['ads', t('Реклама для игр')], ['vr', t('VR и обучение')], ['price', t('Цены')]];
  const faq = [
    [t('Что, если мне не понравится вариант, который вы предложите?'), t('Я двигаюсь по шагам, поэтому сюрпризов не бывает. Сначала утверждаю с вами структуру и текст, и только потом перехожу к дизайну и вёрстке. Все правки на этапе черновика входят в стоимость.')],
    [t('Чем плейбл отличается от рекламного ролика?'), t('Ролик смотрят, а в плейбл играют прямо внутри объявления, 15–30 секунд. Человек пробует механику и только потом решает, скачивать ли игру. Технически это один HTML-файл без загрузок со стороны.')],
    [t('Можно заказать игру или VR-урок, если у меня есть только идея?'), t('Да. Начну с короткого описания механики и прототипа, который можно потрогать. По прототипу видно, интересно ли в это играть, и только после этого есть смысл рисовать графику.')],
    [t('А если у меня нет текстов, логотипа и нормальных фото?'), t('Это частая ситуация. Тексты я полностью беру на себя: беру интервью, изучаю отзывы ваших клиентов и пишу понятные смысловые заголовки. По визуалу: помогу подобрать качественные графические материалы, оформить аккуратный логотип и выстроить стиль.')],
    [t('Точно ли хватит базового тарифа за 120 000 ₸ или придётся за что-то доплачивать?'), t('За лендинг хватит: исследование, тексты, дизайн, вёрстка, телефон и заявки в Telegram уже внутри. Доплата возможна только за опции, которые вы выберете сами, и за прямые расходы: домен (обычно 3 000–5 000 ₸ в год) и хостинг, если нужен платный тариф. Сайт с большой 3D-сценой считаю отдельно.')],
    [t('Как проходит оплата и работаем ли мы по договору?'), t('Да, всё официально, этапы и обязательства записаны в договоре. 50% перед стартом и 50% после того, как вы утвердите готовый черновик.')],
    [t('Вы гарантируете, что будут заявки?'), t('Количество заявок зависит от трафика, спроса и самой услуги, поэтому обещать конкретные цифры я не буду — это было бы нечестно. Я отвечаю за то, чтобы человек, который зашёл на сайт, быстро понял ваше предложение, нашёл ответы на свои сомнения и мог оставить заявку за пару касаний.')],
    [t('Кому принадлежит сайт после запуска?'), t('Вам. После запуска я передаю архив всех файлов и короткую видеоинструкцию. Сайт не привязан ко мне: его можно перенести или доработать у любого разработчика.')],
  ];
  const steps = [
    [t('Бриф'), t('Вы заполняете короткий бриф, это около 15 минут. Рассказываете, что нужно, для кого и что мешает сейчас.')],
    [t('Исследование'), t('Для сайта изучаю нишу, конкурентов и реальные отзывы. Для игры и VR разбираю механику и смотрю, на чём держится интерес.')],
    [t('Прототип'), t('Собираю то, что уже можно пощупать: структуру страницы, первый уровень или один урок. Согласовываю с вами до начала основной работы.')],
    [t('Дизайн и разработка'), t('Тексты, графика, 3D, код. Показываю рабочий черновик, правки на этом этапе бесплатны.')],
    [t('Запуск'), t('Проверяю на разных устройствах, публикую, передаю файлы и короткую видеоинструкцию. 30 дней после запуска исправляю неточности бесплатно.')],
  ];
  const title = t('Altyn Click: сайты, игры, реклама для игр и VR в Алматы');
  const desc = t('Делаю сайты, игры, играбельную рекламу и VR-уроки. Одна веду проект от идеи до запуска. Лендинг под ключ 120 000 ₸.');
  const ld = [
    { '@context': 'https://schema.org', '@type': 'ProfessionalService', '@id': SITE + '/#business', name: 'Altyn Click', url: SITE + L.path, image: SITE + L.img, logo: SITE + '/icon-512.png', description: desc, address: { '@type': 'PostalAddress', addressLocality: t('Алматы'), addressCountry: 'KZ' }, areaServed: { '@type': 'Country', name: t('Казахстан') }, founder: { '@type': 'Person', name: t('Наталья'), image: SITE + '/img/natalya-square.jpg' }, sameAs: [TG, IG],
      makesOffer: [{ '@type': 'Offer', name: t('Лендинг под ключ'), price: '120000', priceCurrency: 'KZT' }, ...[t('Игры'), t('Играбельная реклама (playable ads)'), t('VR-уроки и интерактивные тренажёры')].map(n => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: n } }))] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  const opener = (id, side, h, p, cta) => `
<section class="throw f-${id}" id="${id}" data-panel="${id}-open" data-throw="${side}" aria-labelledby="h-${id}">
  <div class="throw-in"><div class="throw-txt"><h2 id="h-${id}">${h}</h2><p>${p}</p>${cta || ''}</div></div>
</section>`;
  const work = (id, i) => `
<article class="work${i % 2 ? ' work-r' : ''}">
  <button class="shot" type="button" data-case="${id}" aria-label="${esc(t('Открыть кейс') + ': ' + c(id).name)}">${shot(id, '')}</button>
  <div class="work-t"><h3><i class="ask" data-asyk="${DYE[id]}" aria-hidden="true"></i>${c(id).name}</h3><p class="lede">${c(id).tagline}</p><p>${c(id).tag}.</p>
  <p class="acts"><button class="btn btn-line" type="button" data-case="${id}">${t('Как это сделано')}</button><a class="lnk" href="${cases[id].url}" ${ext}>${t('Открыть сайт')}</a></p></div>
</article>`;
  const others = Object.keys(cases).filter(k => !FEATURED.includes(k));

  return `<!DOCTYPE html>
<!-- Generated by studio/build.mjs. Edit studio/content and studio/src, then run: npm run build -->
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48"><link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2"><link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#08788c">
<link rel="canonical" href="${SITE + L.path}">
${Object.entries(LANGS).map(([l, x]) => `<link rel="alternate" hreflang="${l}" href="${SITE + x.path}">`).join('')}<link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta property="og:type" content="website"><meta property="og:site_name" content="Altyn Click"><meta property="og:locale" content="${L.og}"><meta property="og:url" content="${SITE + L.path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE + L.img}?v=3"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/build/fonts/${lang === 'en' ? 'rubik-latin' : 'rubik-cyrillic'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/build/${css}">
<script type="module" src="/build/${js}"></script>
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/&nbsp;/g, ' ').replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body>
<a class="skip" href="#main">${t('К содержанию')}</a>
<div id="mat" aria-hidden="true"><canvas id="gl"></canvas></div>
<header id="hdr">
  <a class="logo" href="#top" aria-label="Altyn Click">altyn<b>·</b>click</a>
  <nav class="nav" aria-label="${t('Навигация по странице')}">${NAV.map(([h, n]) => `<a href="#${h}">${n}</a>`).join('')}</nav>
  ${langs('lang')}
  <a class="btn btn-s" href="#contact">${t('Обсудить проект')}</a>
  <button id="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="${t('Меню')}"><i></i><i></i></button>
</header>
<div id="menu" hidden><nav aria-label="${t('Мобильное меню')}">${NAV.map(([h, n]) => `<a href="#${h}">${n}</a>`).join('')}<a href="#contact">${t('Обсудить проект')}</a></nav>${langs('lang')}</div>

<main id="main">
<section class="hero f-hero" id="top" data-panel="hero" aria-labelledby="h1">
  <div class="hero-in">
    <h1 id="h1">${t('Сайты, игры и VR, в которые хочется нажать')}</h1>
    <p class="hero-p">${t('Я Наталья, и Altyn Click это я одна: придумываю, рисую, собираю и запускаю. У асыка четыре стороны, у меня четыре направления.')}</p>
    <p class="acts"><a class="btn" href="#contact">${t('Обсудить проект')}</a><button class="btn btn-line" id="toss" type="button">${t('Бросить асык')}</button></p>
    <p id="tossOut" class="toss-out" aria-live="polite"></p>
  </div>
  <div id="sakaHit" class="saka-hit" aria-hidden="true"></div>
</section>

${opener('sites', 'alshy', t('Сайты'), t('Асык лёг на алшы. Кому выпала алшы, тот ходит первым. У меня первыми были сайты: делаю их с 2012 года.'))}
<section class="sec f-sites" data-panel="sites" aria-label="${t('Работы: сайты')}">
  <div class="wrap">
    <p class="intro">${t('Последние четыре собраны в 3D: комнаты, мебель и свет я сделала сама, без стоковых фотографий.')}</p>
    ${FEATURED.map(work).join('')}
    <h3 class="sub">${t('И ещё шесть')}</h3>
    <ul class="rows">${others.map(id => `<li><button type="button" data-case="${id}"><i class="ask" data-asyk="${DYE[id]}" aria-hidden="true"></i><span class="r-n">${c(id).name}</span><span class="r-c">${c(id).cat}</span><span class="r-t">${c(id).tag}</span><img src="/screenshots/${id}/01.webp" width="1416" height="768" alt="" loading="lazy" decoding="async"></button></li>`).join('')}</ul>
    <p class="acts mid"><a class="btn" href="#contact" data-service="sites">${t('Хочу сайт')}</a></p>
  </div>
</section>

${opener('games', 'tayke', t('Игры'), t('Вторая сторона, тәйке. Игры я делаю на Unity и для браузера: от механики и уровней до звука и сборки для магазина.'))}
<section class="sec f-games" data-panel="games" aria-label="${t('Работы: игры')}">
  <div class="wrap">
    <div class="match">
      <div class="match-t">
        <h3>Match Stepik</h3>
        <p class="lede">${t('Три в ряд со степным характером: беркут, тюльпан, архар, конь и юрта.')}</p>
        <p>${t('Своя механика на Unity: ракеты, бомбы и их сочетания, ковёр-текемет, сундуки и кумыс, который нужно довести до нижнего ряда. 15 уровней, русский, казахский и английский. Готовлю к выходу в Google Play.')}</p>
        <p class="try">${t('Попробуйте прямо здесь: поменяйте две соседние фишки, чтобы три одинаковые встали в ряд.')}</p>
        <p class="score" aria-live="polite"><span id="mScore">0</span> <small>${t('собрано фишек')}</small></p>
      </div>
      <div class="stage match-s" id="matchStage" data-stage="match" role="img" aria-label="${t('Мини-игра три в ряд с фишками Match Stepik')}"><img src="/build/img/match-board.webp" width="720" height="720" alt="" loading="lazy" class="fall"></div>
    </div>
    <div class="snow">
      <img src="/build/img/snow.webp" width="1440" height="900" alt="${t('Стартовый экран игры «Снежный экспресс»: пингвин на санках')}" loading="lazy" decoding="async">
      <div><h3>${t('Снежный экспресс')}</h3><p class="lede">${t('Новогодняя 3D-игра в браузере: санки, три полосы, четыре героя.')}</p><p>${t('Семь этапов примерно на одиннадцать минут, между ними комикс. Всё в одном файле, ставить ничего не нужно.')}</p></div>
    </div>
    <p class="acts mid"><a class="btn" href="#contact" data-service="games">${t('Хочу игру')}</a></p>
  </div>
</section>

${opener('ads', 'buk', t('Реклама, в которую играют'), t('Бүк, спинкой вверх. Плейбл это маленькая игра внутри объявления: человек пробует её за полминуты и решает, скачивать ли большую.'))}
<section class="sec f-ads" data-panel="ads" aria-label="${t('Работы: играбельная реклама')}">
  <div class="wrap">
    <div class="plays">
      ${[['sort', t('Наведи порядок!'), t('Разложить вещи по коробкам, пока не вышло время. Одна победа и три разных поражения: каждое смешное, чтобы хотелось попробовать ещё раз.')], ['pin', t('Накорми белочку'), t('Вытянуть штыри в правильном порядке, чтобы орешки попали к белочке, а листья нет. Физика настоящая, ошибка видна сразу.')]].map(([id, n, d]) => `
      <article class="play"><div class="phone" data-phone="${id}"><img src="/build/img/${id}.webp" width="540" height="960" alt="" loading="lazy" decoding="async"><button class="btn" type="button" data-play="${id}">${t('Играть')}<span class="sr">: ${n}</span></button></div>
      <div><h3>${n}</h3><p>${d}</p></div></article>`).join('')}
    </div>
    <p class="note">${t('Обе работы сделаны для портфолио, игры вымышленные. Для вашей игры возьму её графику и героев и подготовлю файл под требования рекламной сети.')}</p>
    <p class="acts mid"><a class="btn" href="#contact" data-service="ads">${t('Хочу плейбл')}</a></p>
  </div>
</section>

${opener('vr', 'shik', t('VR и обучение'), t('Шік, ложбинкой вверх. Сложное проще понять руками: взять атом, повернуть, соединить и увидеть, что получилось.'))}
<section class="sec f-vr" data-panel="vr" aria-label="${t('Работы: VR и обучение')}">
  <div class="wrap">
    <div class="lab">
      <div class="stage lab-s" id="molStage" data-stage="mol" role="group" aria-label="${t('Соберите молекулу метана')}"><button class="btn btn-line sr-f" id="molAdd" type="button">${t('Присоединить водород')}</button><img src="/build/img/himlab.webp" width="1440" height="900" alt="" loading="lazy" class="fall"></div>
      <div class="lab-t"><h3>${t('ХимЛаб VR')}</h3><p class="lede">${t('Химия 8 класса в шлеме: 13 уроков, где молекулы собирают руками.')}</p><p>${t('Сделала на Unity для Meta Quest. Кот-лаборант объясняет, ученик пробует сам, решает задачи и собирает награды на полке. В шлеме идёт плавно, около 72 кадров в секунду на Quest 2.')}</p>
      <p class="try" id="molHint" aria-live="polite">${t('Перетащите четыре атома водорода к углероду.')}</p></div>
    </div>
    <div class="snow">
      <img src="/build/img/winter.webp" width="1440" height="900" alt="${t('Тренажёр «Зимний маршрут»: канатная дорога в горах и задачи дня')}" loading="lazy" decoding="async">
      <div><h3>${t('Зимний маршрут')}</h3><p class="lede">${t('Тренажёр на каникулы, где каждый решённый день поднимает кабину выше в горы.')}</p><p>${t('Алгебра, геометрия, химия и физика для 8 класса, теория с 3D-моделями, медали и дневник. Работает в браузере, шлем не нужен.')}</p></div>
    </div>
    <p class="acts mid"><a class="btn" href="#contact" data-service="vr">${t('Хочу VR или тренажёр')}</a></p>
  </div>
</section>

<section class="sec f-wool about" id="about" data-panel="about" aria-labelledby="h-about">
  <div class="wrap about-g">
    <img src="/img/natalya.webp" width="433" height="541" alt="${t('Наталья, основатель Altyn Click')}" loading="lazy" decoding="async">
    <div><h2 id="h-about">${t('Меня зовут Наталья, и я всё делаю сама')}</h2>
    <p class="lede">${t('Вы говорите с тем же человеком, который рисует, пишет код и проверяет сайт на телефоне. Без менеджеров и передачи задач по цепочке.')}</p>
    <p>${t('Беру не больше трёх проектов в месяц, поэтому каждым занимаюсь лично. Живу в Алматы, работаю удалённо со всем Казахстаном.')}</p>
    <p class="acts"><a class="btn" href="${TG}" ${ext}>${t('Написать в Telegram')}</a><a class="lnk" href="${WA}" ${ext}>WhatsApp</a></p></div>
  </div>
</section>

<section class="sec f-wool" id="process" data-panel="process" aria-labelledby="h-process">
  <div class="wrap"><h2 id="h-process">${t('Как проходит работа')}</h2>
  <ol class="steps" id="steps">${steps.map(([h, p], i) => `<li><i class="knot" data-knot aria-hidden="true"></i><div><h3>${h}</h3><p>${p}</p>${i ? '' : `<p><a class="lnk" href="${L.brief}" ${ext} data-goal="brief_click">${t('Заполнить бриф')}</a></p>`}</div></li>`).join('')}</ol></div>
</section>

<section class="sec f-wool" id="price" data-panel="price" aria-labelledby="h-price">
  <div class="wrap"><h2 id="h-price">${t('Сколько это стоит')}</h2>
  <div class="price-g">
    <div class="calc" id="calc">
      <h3>${t('Лендинг под ключ')}</h3>
      <p class="sum"><output id="total">${money(120000)}</output></p>
      <p id="promoLine" class="promo-line" hidden></p>
      <p>${t('Исследование, структура, тексты, дизайн, вёрстка, домен и заявки в Telegram. От 5 до 12 рабочих дней, 30 дней правок после запуска.')}</p>
      <fieldset><legend>${t('Можно добавить')}</legend>
      ${[['lang', 30000, t('Вторая языковая версия'), t('Казахский или английский.')], ['quiz', 15000, t('Калькулятор или квиз'), t('Клиент сам считает стоимость.')], ['express', 25000, t('Экспресс-разработка'), t('Весь проект за 5 рабочих дней или быстрее.')]].map(([id, p, n, d]) => `<label class="opt"><input type="checkbox" value="${id}" data-price="${p}"><span><b>${n}</b> ${d}</span><em>+${money(p)}</em></label>`).join('')}</fieldset>
      <p class="acts"><a class="btn" href="#contact" data-service="sites" data-goal="calc_to_form">${t('Отправить этот расчёт')}</a></p>
    </div>
    <div class="ask-price"><h3>${t('3D-сайт, игра, плейбл, VR')}</h3>
      <p class="lede">${t('Цену называю после короткого разговора.')}</p>
      <p>${t('Одна и та же идея может занять неделю или три месяца: зависит от механики, графики и числа уровней. Расскажите, что задумали, и я отвечу, с чего начать, сколько это займёт и сколько стоит. Сумма и срок записаны в договоре до начала работы.')}</p>
      <dl><div><dt>${t('Оплата')}</dt><dd>${t('50% перед стартом, 50% после утверждения черновика')}</dd></div><div><dt>${t('Договор')}</dt><dd>${t('Этапы и обязательства записаны')}</dd></div></dl>
      <p class="acts"><a class="btn btn-line" href="#contact" data-service="unsure">${t('Рассказать идею')}</a></p></div>
  </div></div>
</section>

<section class="sec f-wool" id="faq" data-panel="faq" aria-labelledby="h-faq">
  <div class="wrap faq-g"><h2 id="h-faq">${t('Что обычно спрашивают')}</h2>
  <div class="faq">${faq.map(([q, a]) => `<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div>
</section>

<section class="throw throw-end f-form" data-panel="form-open" data-throw="ompy" aria-hidden="true"><div class="throw-in"></div></section>
<section class="sec f-form" id="contact" data-panel="form" aria-labelledby="h-contact">
  <div class="wrap form-g">
    <div><h2 id="h-contact">${t('Асык встал. Ваш ход')}</h2>
    <p class="lede">${t('Когда асык встаёт на торец, это омпы. Расскажите, что хотите сделать, и я отвечу лично, обычно в течение дня.')}</p>
    <p>${t('Уже есть сайт, Instagram или карточка в 2ГИС? Пришлите ссылку: бесплатно разберу и назову 2–3 вещи, которые стоит поправить первыми.')}</p>
    <p class="acts"><a class="lnk" href="${TG}" ${ext}>Telegram</a><a class="lnk" href="${WA}" ${ext}>WhatsApp</a><a class="lnk" href="${IG}" ${ext}>Instagram</a></p></div>
    <div class="form-b">
    <form id="lead" novalidate>
      <fieldset class="chips"><legend>${t('Что нужно?')}</legend>${[['sites', t('Сайт')], ['games', t('Игра')], ['ads', t('Плейбл')], ['vr', t('VR или тренажёр')], ['unsure', t('Пока не знаю')]].map(([v, n]) => `<label><input type="radio" name="service" value="${v}"><span>${n}</span></label>`).join('')}</fieldset>
      <div class="fld"><label for="f-name">${t('Как к вам обращаться')}</label><input id="f-name" name="name" required maxlength="80" autocomplete="name" aria-describedby="e-name"><p class="err" id="e-name" hidden>${t('Напишите, как к вам обращаться.')}</p></div>
      <div class="fld"><label for="f-contact">${t('Телефон или ник в Telegram')}</label><input id="f-contact" name="contact" required maxlength="120" autocomplete="tel" placeholder="+7 701 123 45 67" aria-describedby="e-contact"><p class="err" id="e-contact" hidden>${t('Укажите телефон или ник в Telegram, чтобы я могла ответить.')}</p></div>
      <div class="fld"><label for="f-idea">${t('Пара слов об идее')} <small>${t('можно пропустить')}</small></label><textarea id="f-idea" name="idea" rows="3" maxlength="800"></textarea></div>
      <div class="fld"><label for="f-link">${t('Ссылка на сайт, Instagram или 2ГИС')} <small>${t('если есть')}</small></label><input id="f-link" name="link" maxlength="300" autocomplete="url" inputmode="url"></div>
      <details id="promoBox"><summary>${t('У меня есть промокод')}</summary><div class="promo"><label class="sr" for="f-promo">${t('Промокод')}</label><input id="f-promo" name="promo" maxlength="32" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="promoMsg"><button class="btn btn-line" id="promoApply" type="button">${t('Применить')}</button></div><p id="promoMsg" aria-live="polite"></p></details>
      <p id="calcSum" class="calc-sum" hidden></p>
      <input type="hidden" name="options" id="f-options"><input type="hidden" name="utm_source"><input type="hidden" name="utm_medium"><input type="hidden" name="utm_campaign">
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="fld"><label class="consent"><input type="checkbox" id="f-consent" name="consent" value="yes" required aria-describedby="e-consent"><span>${t('Даю согласие на обработку моих персональных данных из этой формы для ответа на заявку согласно')} <a href="${L.path}privacy.html" target="_blank" rel="noopener">${t('политике конфиденциальности')}</a>.</span></label><p class="err" id="e-consent" hidden>${t('Без согласия я не смогу обработать заявку — отметьте, пожалуйста, галочку.')}</p></div>
      <div id="turnstile"></div>
      <button class="btn btn-big" id="send" type="submit">${t('Отправить заявку')}</button>
      <p id="formErr" class="err" role="alert" hidden></p>
    </form>
    <div id="done" hidden><h3 tabindex="-1">${t('Заявка отправлена')}</h3><p>${t('Спасибо! Посмотрю, что вы прислали, и отвечу в течение дня. Если срочно, напишите сразу в')} <a href="${TG}" ${ext}>Telegram</a> ${t('или')} <a href="${WA}" ${ext}>WhatsApp</a>.</p></div>
    </div>
  </div>
  <footer class="wrap foot"><p>© ${version.year} Altyn Click, ${t('Алматы')}</p><p><a href="${L.path}privacy.html">${t('Политика конфиденциальности')}</a></p><p><button type="button" id="motion" aria-pressed="false">${t('Без движения')}</button></p>${langs('lang')}</footer>
</section>
</main>
<dialog id="case" aria-labelledby="case-h"><button class="x" type="button" data-close aria-label="${t('Закрыть')}"></button><div id="caseBody"></div></dialog>
<noscript><style>.throw{height:auto!important;min-height:60vh}</style><img src="https://mc.yandex.ru/watch/113005383" alt="" style="position:absolute;left:-9999px"></noscript>
</body>
</html>`;
}
