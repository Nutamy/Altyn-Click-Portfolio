// One template for three languages. t(ru) finds the translation in triples.mjs (or the older legacy.mjs) and the build fails if it is missing.
import { PRICES } from '../../functions/api/promo.js';
export const LANGS = { ru: { path: '/', og: 'ru_RU', img: '/og.jpg', brief: 'https://brief-aq7.pages.dev/' }, kk: { path: '/kz/', og: 'kk_KZ', img: '/og-kz.jpg', brief: 'https://brief-aq7.pages.dev/kz/' }, en: { path: '/en/', og: 'en_US', img: '/og-en.jpg', brief: 'https://brief-aq7.pages.dev/en/' } };
const SITE = 'https://altyn-click.com';
const TG = 'https://t.me/altynclick', WA = 'https://wa.me/message/SEVFCLAYNOANG1', IG = 'https://instagram.com/altyn.click';
const FEATURED = ['cafecat', 'elara', 'proremont', 'steps'];
const esc = s => s.replace(/&(?!amp;|nbsp;|lt;|gt;)/g, '&amp;').replace(/"/g, '&quot;');

export function render({ lang, t, cases, js, css, version }) {
  const L = LANGS[lang];
  const c = id => cases[id][lang];
  const money = n => n.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU').replace(/\s/g, '&nbsp;') + '&nbsp;₸';
  const price = p => { const m = money(p.price); return !p.from ? m : lang === 'kk' ? `${m}-ден бастап` : `${lang === 'en' ? 'from' : 'от'}&nbsp;${m}`; };
  const ext = 'target="_blank" rel="noopener"';
  const shot = (id, alt, eager) => `<picture><source media="(max-width: 639px)" srcset="/screenshots/${id}/m/01.webp" width="585" height="1266"><img src="/screenshots/${id}/01.webp" width="1416" height="768" alt="${esc(alt)}" ${eager ? '' : 'loading="lazy" '}decoding="async"></picture>`;
  const langs = cls => `<nav class="${cls}" aria-label="${t('Язык сайта')}">${[['ru', 'Рус', '/'], ['kk', 'Қаз', '/kz/'], ['en', 'Eng', '/en/']].map(([l, n, h]) => `<a href="${h}" hreflang="${l}" lang="${l}" data-lang${l === lang ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
  const NAV = [['sites', t('Сайты')], ['games', t('Игры')], ['ads', t('Реклама для игр')], ['vr', t('VR и обучение')], ['price', t('Цены')]];
  const faq = [
    [t('Что, если мне не понравится вариант, который вы предложите?'), t('Я двигаюсь по шагам, поэтому сюрпризов не бывает. Сначала утверждаю с вами структуру и текст, и только потом перехожу к дизайну и вёрстке. Все правки на этапе черновика входят в стоимость.')],
    [t('Чем плейбл отличается от рекламного ролика?'), t('Ролик смотрят, а в плейбл играют прямо внутри объявления, 15–30 секунд. Человек пробует механику и только потом решает, скачивать ли игру. Технически это один HTML-файл без загрузок со стороны.')],
    [t('Можно заказать игру или VR-урок, если у меня есть только идея?'), t('Да. Начну с короткого описания механики и прототипа, который можно потрогать. По прототипу видно, интересно ли в это играть, и только после этого есть смысл рисовать графику.')],
    [t('А если у меня нет текстов, логотипа и нормальных фото?'), t('Это частая ситуация. Тексты я полностью беру на себя: беру интервью, изучаю отзывы ваших клиентов и пишу понятные смысловые заголовки. По визуалу: помогу подобрать качественные графические материалы, оформить аккуратный логотип и выстроить стиль.')],
    [t('Точно ли хватит базового тарифа за 120 000 ₸ или придётся за что-то доплачивать?'), t('За лендинг хватит: исследование, тексты, дизайн, вёрстка, телефон и заявки в Telegram уже внутри. Доплата возможна только за опции, которые вы выберете сами, и за прямые расходы: домен (обычно 3 000–5 000 ₸ в год) и хостинг, если нужен платный тариф. Цены на 3D, игры и VR есть в разделе «Цены».')],
    [t('Поддержка обязательна? Что будет, если от неё отказаться?'), t('Нет. Сайт или игра остаются вашими и продолжают работать. Поддержка нужна, если вы хотите, чтобы за ними кто-то следил и регулярно что-то добавлял. Она оплачивается помесячно, остановить её можно в любой момент.')],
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
      makesOffer: [{ '@type': 'Offer', name: t('Лендинг под ключ'), price: '120000', priceCurrency: 'KZT' }, ...[[t('Игры'), 350000], [t('Играбельная реклама (playable ads)'), 150000], [t('VR-уроки и интерактивные тренажёры'), 250000]].map(([n, m]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: n }, priceSpecification: { '@type': 'PriceSpecification', minPrice: m, priceCurrency: 'KZT' } }))] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  // An opener: heading on one side, the figure assembled from glass pieces on the other
  const figure = (shape, tag = 'div', attr = '') => `<${tag} class="fig" data-form="${shape}" ${attr}><img src="/build/img/fig-${shape}.webp" width="760" height="640" alt="" ${tag === 'button' ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></${tag}>`;
  const opener = (id, shape, h, p, rev) => `<div class="open open-${id}${rev ? ' open-r' : ''}"><div class="open-t"><h2 id="h-${id}">${h}</h2><p class="lede">${p}</p></div>${figure(shape, 'div', 'aria-hidden="true"')}</div>`;
  const work = (id, i) => `
<article class="work${i % 2 ? ' work-r' : ''}">
  <button class="shot" type="button" data-case="${id}" aria-label="${esc(t('Открыть кейс') + ': ' + c(id).name)}">${shot(id, '')}</button>
  <div class="work-t"><h3>${c(id).name}</h3><p class="lede">${c(id).tagline}</p><p>${c(id).tag}.</p>
  <p class="acts"><button class="btn btn-line" type="button" data-case="${id}">${t('Как это сделано')}</button><a class="lnk" href="${cases[id].url}" ${ext}>${t('Открыть сайт')}</a></p></div>
</article>`;
  const F = PRICES.formats, O = PRICES.options, groups = [
    [t('Сайты'), [['landing', t('Лендинг под ключ'), t('Одна страница: исследование, тексты, дизайн, вёрстка, подключение домена и заявки в Telegram. 5–12 рабочих дней.')], ['multi', t('Сайт на несколько страниц'), t('До семи страниц: услуги, о компании, цены, контакты. Всё, что входит в лендинг, для каждой страницы.')], ['site3d', t('3D-сайт'), t('Своя сцена с камерой, светом и анимацией, как у Café Cat или ELARA. Есть лёгкая версия для слабых телефонов.')]]],
    [t('Игры'), [['webgame', t('Игра в браузере'), t('Одна механика, открывается по ссылке, ставить ничего не нужно. Подходит для акции, праздника или события.')], ['unity', t('Игра на Unity, первая версия'), t('Рабочая механика и несколько уровней со звуком на Android или в браузере. Дальше решаем, что развивать.')]]],
    [t('Реклама для игр'), [['playable', t('Плейбл'), t('15–30 секунд игры внутри объявления: одна механика, победа и поражение, один HTML-файл под требования сети.')]]],
    [t('VR и обучение'), [['trainer', t('Тренажёр в браузере'), t('Одна тема: теория, задания с проверкой, прогресс ученика. Работает на компьютере и телефоне.')], ['vrlesson', t('VR-урок для шлема'), t('Один урок для Meta Quest: сцена, действия руками, подсказки и проверка, что ученик понял.')]]],
  ];
  const optTexts = { lang: [t('Вторая языковая версия'), t('Казахский или английский.')], quiz: [t('Калькулятор или квиз'), t('Клиент сам считает стоимость.')], express: [t('Экспресс-разработка'), t('Весь проект за 5 рабочих дней или быстрее.')], variant: [t('Ещё один вариант плейбла'), t('Другой уровень, концовка или язык.')] };
  const plans = [
    ['care', t('Присмотр'), t('Сайт работает, а вы о нём не думаете.'), [t('Проверяю, что сайт открывается, а заявки доходят'), t('Делаю резервную копию каждый месяц'), t('Напоминаю о сроках домена и хостинга'), t('1 час правок: цены, фотографии, тексты')]],
    ['grow', t('Развитие'), t('Для сайта, который должен меняться вместе с делом.'), [t('Всё из «Присмотра»'), t('5 часов работы: новые блоки, страницы, акции'), t('Раз в месяц смотрю статистику и пишу, что улучшить'), t('Правки беру в работу в тот же или на следующий рабочий день')]],
    ['live', t('Игры и VR'), t('Для игры, плейбла, тренажёра или VR-урока.'), [t('10 часов работы: уровни, персонажи, исправления'), t('Обновления под новые версии браузеров, Android и шлемов'), t('Новые варианты плейбла под требования сети'), t('Смотрю, где бросают игру, и предлагаю, что поправить')]],
  ];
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
<meta name="theme-color" content="#edf0f4">
<link rel="canonical" href="${SITE + L.path}">
${Object.entries(LANGS).map(([l, x]) => `<link rel="alternate" hreflang="${l}" href="${SITE + x.path}">`).join('')}<link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta property="og:type" content="website"><meta property="og:site_name" content="Altyn Click"><meta property="og:locale" content="${L.og}"><meta property="og:url" content="${SITE + L.path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE + L.img}?v=4"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/build/fonts/${lang === 'kk' ? 'onest-cy' : 'manrope'}.woff2" as="font" type="font/woff2" crossorigin>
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
<section class="hero" id="top" aria-labelledby="h1">
  <div class="wrap hero-g">
  <div class="hero-in">
    <h1 id="h1">${t('Сайты, игры и VR, в которые хочется нажать')}</h1>
    <p class="hero-p">${t('Я Наталья, и Altyn Click это я одна: придумываю, рисую, собираю и запускаю.')}</p>
    <p class="acts"><a class="btn" href="#contact">${t('Обсудить проект')}</a><a class="btn btn-line" href="#sites">${t('Смотреть работы')}</a></p>
  </div>
  <div class="hero-f">
    ${figure('site', 'button', `id="figure" type="button" aria-label="${t('Собрать другую фигуру')}"`)}
    <div class="pick" id="pick" role="group" aria-label="${t('Что собрать из этих деталей')}">${[['site', t('Сайт')], ['game', t('Игра')], ['ad', t('Плейбл')], ['vr', 'VR']].map(([k, n], i) => `<button type="button" data-shape="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div>
  </div>
  </div>
</section>

<section class="sec" id="sites" aria-labelledby="h-sites">
  <div class="wrap">
    ${opener('sites', 'site', t('Сайты'), t('С сайтов всё началось: делаю их с 2012 года. От лендинга за 5–12 рабочих дней до 3D-сцены, по которой ходит камера.'))}
    <p class="intro">${t('Последние четыре собраны в 3D: комнаты, мебель и свет я сделала сама, без стоковых фотографий.')}</p>
    ${FEATURED.map(work).join('')}
    <h3 class="sub">${t('И ещё шесть')}</h3>
    <ul class="rows">${others.map(id => `<li><button type="button" data-case="${id}"><img src="/screenshots/${id}/01.webp" width="1416" height="768" alt="" loading="lazy" decoding="async"><span class="r-n">${c(id).name}</span><span class="r-c">${c(id).cat}</span><span class="r-t">${c(id).tag}</span></button></li>`).join('')}</ul>
    <p class="acts mid"><a class="btn" href="#contact" data-service="sites">${t('Хочу сайт')}</a></p>
  </div>
</section>

<section class="sec slab" id="games" aria-labelledby="h-games">
  <div class="wrap">
    ${opener('games', 'game', t('Игры'), t('Делаю игры на Unity и для браузера: от механики и уровней до звука и сборки для магазина.'), 1)}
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
      <div><h3>${t('Снежный экспресс')}</h3><p class="lede">${t('Новогодняя 3D-игра в браузере: санки, три полосы, четыре героя.')}</p><p>${t('Семь этапов примерно на одиннадцать минут, между ними комикс. Всё в одном файле, ставить ничего не нужно.')}</p><p class="acts"><a class="btn btn-line" href="https://snow-express.altyn-click.workers.dev/" ${ext} data-goal="snow_open">${t('Играть')}</a></p></div>
    </div>
    <p class="acts mid"><a class="btn" href="#contact" data-service="games">${t('Хочу игру')}</a></p>
  </div>
</section>

<section class="sec" id="ads" aria-labelledby="h-ads">
  <div class="wrap">
    ${opener('ads', 'ad', t('Реклама, в которую играют'), t('Плейбл это маленькая игра внутри объявления: человек пробует её за полминуты и решает, скачивать ли большую.'))}
    <div class="plays">
      ${[['sort', t('Наведи порядок!'), t('Разложить вещи по коробкам, пока не вышло время. Одна победа и три разных поражения: каждое смешное, чтобы хотелось попробовать ещё раз.')], ['pin', t('Накорми белочку'), t('Вытянуть штыри в правильном порядке, чтобы орешки попали к белочке, а листья нет. Физика настоящая, ошибка видна сразу.')]].map(([id, n, d]) => `
      <article class="play"><div class="phone" data-phone="${id}"><img src="/build/img/${id}.webp" width="540" height="960" alt="" loading="lazy" decoding="async"><button class="btn" type="button" data-play="${id}">${t('Играть')}<span class="sr">: ${n}</span></button></div>
      <div><h3>${n}</h3><p>${d}</p></div></article>`).join('')}
    </div>
    <p class="note">${t('Обе работы сделаны для портфолио, игры вымышленные. Для вашей игры возьму её графику и героев и подготовлю файл под требования рекламной сети.')}</p>
    <p class="acts mid"><a class="btn" href="#contact" data-service="ads">${t('Хочу плейбл')}</a></p>
  </div>
</section>

<section class="sec slab" id="vr" aria-labelledby="h-vr">
  <div class="wrap">
    ${opener('vr', 'vr', t('VR и обучение'), t('Сложное проще понять руками: взять атом, повернуть, соединить и увидеть, что получилось.'), 1)}
    <div class="lab">
      <div class="stage lab-s" id="molStage" data-stage="mol" role="group" aria-label="${t('Соберите молекулу метана')}"><button class="btn btn-line sr-f" id="molAdd" type="button">${t('Присоединить водород')}</button></div>
      <div class="lab-t"><h3>${t('ХимЛаб VR')}</h3><p class="lede">${t('Химия 8 класса в шлеме: 13 уроков, где молекулы собирают руками.')}</p><p>${t('Сделала на Unity для Meta Quest. Кот-лаборант объясняет, ученик пробует сам, решает задачи и собирает награды на полке. В шлеме идёт плавно, около 72 кадров в секунду на Quest 2.')}</p>
      <p class="try" id="molHint" aria-live="polite">${t('Перетащите четыре атома водорода к углероду.')}</p><img class="lab-i" src="/build/img/himlab.webp" width="1440" height="900" alt="${t('Урок в ХимЛаб VR: молекула метана в шлеме')}" loading="lazy" decoding="async"></div>
    </div>
    <div class="snow">
      <img src="/build/img/winter.webp" width="1440" height="900" alt="${t('Тренажёр «Зимний маршрут»: канатная дорога в горах и задачи дня')}" loading="lazy" decoding="async">
      <div><h3>${t('Зимний маршрут')}</h3><p class="lede">${t('Тренажёр на каникулы, где каждый решённый день поднимает кабину выше в горы.')}</p><p>${t('Алгебра, геометрия, химия и физика для 8 класса, теория с 3D-моделями, медали и дневник. Работает в браузере, шлем не нужен.')}</p></div>
    </div>
    <p class="acts mid"><a class="btn" href="#contact" data-service="vr">${t('Хочу VR или тренажёр')}</a></p>
  </div>
</section>

<section class="sec about" id="about" aria-labelledby="h-about">
  <div class="wrap about-g">
    <img src="/img/natalya.webp" width="433" height="541" alt="${t('Наталья, основатель Altyn Click')}" loading="lazy" decoding="async">
    <div><h2 id="h-about">${t('Меня зовут Наталья, и я всё делаю сама')}</h2>
    <p class="lede">${t('Вы говорите с тем же человеком, который рисует, пишет код и проверяет сайт на телефоне. Без менеджеров и передачи задач по цепочке.')}</p>
    <p>${t('Беру не больше трёх проектов в месяц, поэтому каждым занимаюсь лично. Живу в Алматы, работаю удалённо со всем Казахстаном.')}</p>
    <p class="acts"><a class="btn" href="${TG}" ${ext}>${t('Написать в Telegram')}</a><a class="lnk" href="${WA}" ${ext}>WhatsApp</a></p></div>
  </div>
</section>

<section class="sec" id="process" aria-labelledby="h-process">
  <div class="wrap"><h2 id="h-process">${t('Как проходит работа')}</h2>
  <ol class="steps" id="steps">${steps.map(([h, p], i) => `<li><div><h3>${h}</h3><p>${p}</p>${i ? '' : `<p><a class="lnk" href="${L.brief}" ${ext} data-goal="brief_click">${t('Заполнить бриф')}</a></p>`}</div></li>`).join('')}</ol></div>
</section>

<section class="sec" id="price" aria-labelledby="h-price">
  <div class="wrap"><div class="price-h"><h2 id="h-price">${t('Сколько это стоит')}</h2>
  <p class="lede">${t('Лендинг стоит ровно столько, сколько написано. У остального показана цена простой версии: точную назову после короткого разговора и запишу в договор до начала работы.')}</p></div>
  <div class="calc" id="calc">
    <div class="plist">${groups.map(([g, rows]) => `<fieldset><legend>${g}</legend>${rows.map(([id, n, d]) => `<label class="fmt"><input type="radio" name="fmt" form="none" value="${id}" data-service="${F[id].service}" data-price="${F[id].price}"${F[id].from ? ' data-from' : ''}${id === 'landing' ? ' checked' : ''}><span><b>${n}</b> <span>${d}</span></span><em>${price(F[id])}</em></label>`).join('')}</fieldset>`).join('')}</div>
    <div class="bill"><div class="bill-in">
      <h3 id="billName" aria-live="polite">${t('Лендинг под ключ')}</h3>
      <p class="sum"><output id="total">${money(PRICES.base)}</output></p>
      <p id="planLine" class="plan-line" hidden></p>
      <p id="promoLine" class="promo-line" hidden></p>
      <fieldset id="opts"><legend>${t('Можно добавить')}</legend>
      ${Object.entries(optTexts).map(([id, [n, d]]) => `<label class="opt" data-for="${O[id].for.join(' ')}"${O[id].for.includes('landing') ? '' : ' hidden'}><input type="checkbox" value="${id}" data-price="${O[id].price}"><span><b>${n}</b> ${d}</span><em>+${money(O[id].price)}</em></label>`).join('')}</fieldset>
      <p class="acts"><a class="btn btn-big" href="#contact" id="billSend" data-goal="calc_to_form">${t('Отправить этот расчёт')}</a></p>
      <p class="fine">${t('50% перед стартом, 50% после утверждения черновика. 30 дней после запуска исправляю ошибки бесплатно.')}</p>
    </div></div>
  </div>
  <div class="price-h" id="support"><h3>${t('Поддержка по подписке')}</h3>
  <p class="lede">${t('После запуска могу остаться рядом. Платите помесячно, остановить можно в любой момент, а сайт или игра в любом случае остаются вашими.')}</p></div>
  <div class="plans">${plans.map(([id, n, d, li]) => `<div class="plan" data-plan-card="${id}"><h4>${n}</h4><p class="plan-p"><b>${money(PRICES.plans[id].price)}</b> ${t('в месяц')}</p><p>${d}</p><ul>${li.map(x => `<li>${x}</li>`).join('')}</ul><button class="btn btn-line" type="button" data-plan="${id}" data-name="${n}" data-price="${PRICES.plans[id].price}" aria-pressed="false">${t('Добавить к расчёту')}</button></div>`).join('')}</div>
  <p class="fine">${t('Работа сверх тарифа: 8 000 ₸ за час, только после вашего согласия. Домен, хостинг, рекламный бюджет и платные сервисы оплачиваются отдельно.')}</p>
  </div>
</section>

<section class="sec" id="faq" aria-labelledby="h-faq">
  <div class="wrap faq-g"><h2 id="h-faq">${t('Что обычно спрашивают')}</h2>
  <div class="faq">${faq.map(([q, a]) => `<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div>
</section>

<section class="sec slab" id="contact" aria-labelledby="h-contact">
  <div class="wrap form-g">
    <div><h2 id="h-contact">${t('Расскажите, что собрать')}</h2>
    <p class="lede">${t('Отвечу лично, обычно в течение дня.')}</p>
    <p>${t('Уже есть сайт, Instagram или карточка в 2ГИС? Пришлите ссылку: бесплатно разберу и назову 2–3 вещи, которые стоит поправить первыми.')}</p>
    <p class="acts"><a class="lnk" href="${TG}" ${ext}>Telegram</a><a class="lnk" href="${WA}" ${ext}>WhatsApp</a><a class="lnk" href="${IG}" ${ext}>Instagram</a></p>${figure('talk', 'div', 'aria-hidden="true"')}</div>
    <div class="form-b">
    <form id="lead" novalidate>
      <fieldset class="chips"><legend>${t('Что нужно?')}</legend>${[['sites', t('Сайт')], ['games', t('Игра')], ['ads', t('Плейбл')], ['vr', t('VR или тренажёр')], ['unsure', t('Пока не знаю')]].map(([v, n]) => `<label><input type="radio" name="service" value="${v}"><span>${n}</span></label>`).join('')}</fieldset>
      <div class="fld"><label for="f-name">${t('Как к вам обращаться')}</label><input class="ym-disable-keys" id="f-name" name="name" required maxlength="80" autocomplete="name" aria-describedby="e-name"><p class="err" id="e-name" hidden>${t('Напишите, как к вам обращаться.')}</p></div>
      <div class="fld"><label for="f-contact">${t('Телефон или ник в Telegram')}</label><input class="ym-disable-keys" id="f-contact" name="contact" required maxlength="120" autocomplete="tel" placeholder="+7 701 123 45 67" aria-describedby="e-contact"><p class="err" id="e-contact" hidden>${t('Укажите телефон или ник в Telegram, чтобы я могла ответить.')}</p></div>
      <div class="fld"><label for="f-idea">${t('Пара слов об идее')} <small>${t('можно пропустить')}</small></label><textarea class="ym-disable-keys" id="f-idea" name="idea" rows="3" maxlength="800"></textarea></div>
      <div class="fld"><label for="f-link">${t('Ссылка на сайт, Instagram или 2ГИС')} <small>${t('если есть')}</small></label><input class="ym-disable-keys" id="f-link" name="link" maxlength="300" autocomplete="url" inputmode="url"></div>
      <details id="promoBox"><summary>${t('У меня есть промокод')}</summary><div class="promo"><label class="sr" for="f-promo">${t('Промокод')}</label><input class="ym-disable-keys" id="f-promo" name="promo" maxlength="32" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="promoMsg"><button class="btn btn-line" id="promoApply" type="button">${t('Применить')}</button></div><p id="promoMsg" aria-live="polite"></p></details>
      <p id="calcSum" class="calc-sum" hidden></p>
      <input type="hidden" name="format" id="f-format"><input type="hidden" name="plan" id="f-plan"><input type="hidden" name="options" id="f-options"><input type="hidden" name="utm_source"><input type="hidden" name="utm_medium"><input type="hidden" name="utm_campaign"><input type="hidden" name="utm_content">
      <input class="hp ym-disable-keys" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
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
<noscript><img src="https://mc.yandex.ru/watch/113005383" alt="" style="position:absolute;left:-9999px"></noscript>
</body>
</html>`;
}
