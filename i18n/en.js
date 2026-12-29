/* English strings for app.js (dynamic UI and case studies). Loaded only on /en/ before app.js. */
window.I18N = {
  ui: {
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    optNone: '— no add-ons yet',
    optSum: sum => '+ ' + sum + ' ₸ (add-ons)',
    promoLine: (code, size, disc) => 'Promo code ' + code + ': ' + size + ' (−' + disc + ' ₸)',
    rowBase: 'Turnkey landing page',
    rowOpts: names => 'Add-ons: ' + names,
    rowPromo: code => 'Promo code ' + code,
    rowTotal: 'Estimated total',
    serviceLabel: 'Which service is the discount for',
    servicePrice: 'quoted after we talk',
    promoMax: sum => ', up to ' + sum + ' ₸',
    services: {
      landing: 'Turnkey landing page', multi: 'Multi-page website', site3d: '3D website', game: 'Game',
      playable: 'Playable ad', trainer: 'Training simulator or VR', support: 'Website support', other: 'Something else',
    },
    promoChecking: 'Checking…',
    promoOk: size => 'Promo code applied: ' + size + '. I’ll confirm the final amount in my reply.',
    promoExpired: 'This promo code has expired.',
    promoUnknown: 'That promo code doesn’t exist — please check the spelling.',
    promoNetErr: 'Couldn’t check the code. Send your request anyway — I’ll check it myself.',
    sending: 'Sending…',
    errTail: (tg, wa) => ' Or message me on ' + tg + ' / ' + wa + '.',
    errors: {
      captcha: 'The spam check didn’t go through — please try again.',
      contact: 'Please check your contact: I need a phone number or a Telegram username.',
      required: 'Please fill in your name and contact.',
      consent: 'Please tick the consent box.',
    },
    errGeneric: 'Couldn’t send your request. Please try again.',
    turnstileLang: 'en',
    openCase: 'Open case study: ',
    galExpand: 'See all projects',
    galCollapse: 'Collapse gallery',
    city: 'Almaty',
    done: 'What I did',
    highlight: 'Signature touch',
    wantSimilar: 'I want a site like this',
    viewSite: 'View live site',
    tellMore: tg => 'Happy to walk you through the decisions behind it ' + tg + '.',
    tellMoreLink: 'on Telegram',
    prevShot: 'Previous screenshot',
    nextShot: 'Next screenshot',
    closeCase: 'Close case study',
    showScreen: i => 'Show screen ' + i,
    shotAlt: (name, i, n) => 'Screenshot of the ' + name + ' website, screen ' + i + ' of ' + n,
  },
  works: {
    cafecat: {
      cat: 'Café concept',
      tag: 'No cat here. Just its shadow, and it shows you around',
      tagline: 'A 3D café where you pick a table by its view',
      about: 'A concept website for a specialty café in Almaty where people come to work on their laptops. The café itself doesn’t exist yet, so the site has no address and no reviews. The goal I set myself was to convey the atmosphere through one image you remember from the first screen, while keeping the menu, ordering and table booking simple.',
      done: [
        'First screen: a cat’s shadow sits on a sunlit wall and follows the cursor. The shadow is real, cast in real time by an invisible 3D model.',
        'Scrolling plays like a film: a green bean roasts, turns into grounds and ends up in a cup, then the camera moves through the room and out onto the evening street.',
        'An 11-item menu: every drink and dish can be turned around in 3D, with its price and an “Add to cart” button next to it.',
        'Cart and ordering: dine in or take away, ready at a chosen time, with the total shown.',
        'Table booking: a guest picks a seat by a socket, at the shared table, in the quiet zone or on the veranda, and the camera shows it right away. The cart can be served on arrival.',
        'Russian and Kazakh versions, separate camera angles for phones and a fallback for browsers without 3D.'
      ],
      highlight: 'Cafés usually promise cosiness in words. Here you can see it before you visit: I built the room, tableware, food and light in 3D for this site, with no stock photos. The site says openly that it’s a concept and that requests aren’t sent anywhere. For a real café, orders and bookings would open as a ready-made message in its WhatsApp.'
    },
    savepoint: {
      cat: 'Café & coworking',
      tag: 'A desk with a socket and coffee ready on the minute',
      tagline: 'Book a desk in 30 seconds — your espresso is ready when you arrive',
      about: 'Landing page for a specialty café and laptop-friendly space in central Almaty, aimed at freelancers, startup founders and anyone who meets people downtown. Their main frustration: circling the room looking for a free table with a socket and catching disapproving looks from staff because of the laptop. The goal was to move choosing a seat and ordering online, and lead visitors to book a desk or pre-order a drink.',
      done: [
        'A “familiar situation → solution” UX structure: four pain points of Almaty cafés — no free seats, hunting for a socket, “no laptops”, chaotic bookings — plus a “what we have → what you get” table.',
        'An interactive floor plan: three zones (by the window, for meetings, quiet corner), “free / freeing up soon / taken” statuses and one-tap table selection.',
        'Online pre-ordering: a menu by category and a basket with extras and a running total — the drink is ready at the exact minute you arrive.',
        'Bookings and orders go to the café’s Telegram bot via a Cloudflare server function, with field validation, spam protection and rate limiting.',
        'Conversion triggers: a −20% welcome promo code, a live occupancy indicator for peak hours and a separate booking flow for the 8–12-person event area.',
        'A retro-terminal style: neon green on a dark background, a pixel font, a custom pixel cursor and a fortune cookie on the first screen.'
      ],
      highlight: 'The site speaks its audience’s language: the interface is styled as a 90s gaming terminal, with TABLE_BOOKING.SYS and INVENTORY_MENU.DAT windows and a “checkpoint loaded” tag. The name Save Point becomes a promise: here you can “save your game” — grab a desk in advance instead of wasting time looking for a seat.'
    },
    elara: {
      cat: 'Dental clinic',
      tag: 'Dentistry where you know the price before treatment',
      tagline: 'A 3D consulting room where a priced treatment plan fills in before your eyes',
      about: 'Website for ELARA Dental, a new clinic in Almaty offering treatment, cosmetic dentistry and prosthetics for adults and children. Many people put off a visit because of a bad past experience and fear of an unexpected bill. I set out to show the appointment step by step and make it clear that the price is known before treatment.',
      done: [
        'The site opens in a bright room by the window. The camera moves around it, and each patient worry has its own spot: the one about a child sits next to a wooden elephant, the one about a big bill next to a blank plan.',
        'Three types of imaging are shown on a model of the teeth: the close-up X-ray frame follows the cursor, then both jaws unroll into a panorama, and the 3D scan is viewed slice by slice.',
        'The treatment plan fills in line by line: exam, stages, total, consent. The name typed in the booking form appears on the sheet in ink.',
        'The four treatment areas sit on shelves: a filling settles into a tooth, a shade guide fans out, a crown drops into place.',
        'The new clinic has no reviews yet, and the site says so openly: an empty book lies on the side table, next to a list of things you can check on site.',
        'Separate camera angles for phones, plus versions without animation and without 3D. While the scene loads, you can already scroll and read the page.'
      ],
      highlight: 'The main idea needs no words: the plan starts blank, and by the end of the page it shows the stages, the total and the consent. I built the room, the teeth and the light in 3D for this site, with no stock photos. The site openly states that this is not the clinic’s interior.'
    },
    alba: {
      cat: 'Beauty salon',
      tag: 'Beauty in 90 minutes · time for yourself',
      tagline: 'Beauty in 90 minutes — premium without the waiting',
      about: 'Premium landing page for Alba, a beauty salon in Almaty for busy women aged 25–45. Services: complex hair colouring, nails and brows. The goal was to ease a client’s three biggest fears — “they’ll ruin my hair”, “it’ll take half my day”, “the price will change” — and lead her to book via a form or WhatsApp.',
      done: [
        'A “problem — solution” UX structure: a “Sound familiar?” block with typical salon frustrations — and how Alba solves them.',
        'Five differentiators: two stylists working in parallel (the salon says this saves up to 40% of your time), a guarantee, fixed prices, sterile tools and location.',
        'Premium visuals: a restrained dark palette, a light-theme switch and smooth micro-animations.',
        'Transparent services and prices: a visit cost calculator and an honest fixed bill.',
        'Stylist profiles with direct booking to a specific specialist.',
        'Conversion: CTAs throughout, one-tap WhatsApp and an FAQ.'
      ],
      highlight: 'The headline “Beauty in 90 minutes” turns a vague “quick” into a concrete fact, while the “time for yourself” concept and the premium visit scenario make saving time part of the Alba brand’s value.'
    },
    proremont: {
      cat: 'Renovation concept',
      tag: 'A laser beam turns bare concrete into a finished home',
      tagline: 'A 3D apartment renovated before your eyes',
      about: 'A concept website for a company that does turnkey apartment renovations in Almaty. The company itself doesn’t exist, so the site has no reviews, no address and nobody else’s projects, and the prices are only examples. With renovations, people worry that the estimate will grow, the contractor will vanish and deadlines will slip. The goal I set myself was to answer those fears and show the whole renovation in a way you want to watch to the end.',
      done: [
        'First screen: a laser level stands in a bare concrete shell, and wherever its beam passes you see the finished apartment. The beam follows the cursor.',
        'Scrolling takes you through the stages: measuring, rough work, finishing, handover. Along the way the site explains that you pay only after signing off each stage.',
        'Before and after for the living room, bathroom and bedroom: the visitor drags the line between bare concrete and the finished room.',
        'A cost calculator: three renovation types at 35,000, 65,000 and 95,000 ₸ per m², the floor area and extra services. The 3D model of the apartment changes with the choice.',
        'Two versions to choose from: a light one with ready-made room images or a 3D walk. The copy, prices and calculator are the same, and you can switch at any moment.',
        'Separate camera angles for phones, keyboard control and a form to book a free site measurement.'
      ],
      highlight: 'I made the apartment, furniture, light and the view from the window in 3D for this site, with no photos of other people’s interiors. The site says openly that it’s a concept and that requests aren’t sent anywhere. For a real company I would add its prices and contacts and connect the form to its Telegram.'
    },
    tropinka: {
      name: 'Tropinka',
      cat: 'Kids’ center',
      tag: 'School readiness and development for ages 3–6',
      tagline: '“The path to school” — preparation without parental anxiety',
      about: 'A conversion-focused one-page site for a children’s center in Almaty. Programs for ages 3–6: school readiness, speech therapy, an art studio, Kazakh and English. The goal was to calm the parental worry of “are we already too late?”, explain the teaching approach and programs clearly, and move hesitant parents to book a trial class.',
      done: [
        'UX/UI and structure: logic that moves from the problem to the solution — trust and social proof, teaching approach, programs, teachers, prices.',
        'Social proof: the center’s 2GIS rating (5.0, according to the center’s listing) and parents’ reviews.',
        'Transparent programs and pricing: 3 attendance formats plus individual services — speech therapist and art studio.',
        'A teachers block: specialist profiles answer the “who am I trusting my child with?” objection.',
        'A mobile-first responsive build, since most parents visit from their phones.',
        'Technical optimisation: AVIF, WebP and WOFF2 for fast loading; conversion via a sign-up form, WhatsApp, a price list and CTAs throughout.'
      ],
      highlight: 'The “Thought → Movement → Creativity” design block visualises the center’s method instead of just describing it. Parents grasp Tropinka’s approach before reading the program, while the soft natural palette and the image of a path create a sense of safety and care from the very first second.'
    },
    steps: {
      cat: 'Kids’ center concept',
      tag: 'A stacking toy that grows with the child',
      tagline: 'A 3D website where parents see every step',
      about: 'Concept website for a child development center in Almaty, ages 1.5 to 7. What often worries parents is the unknown: what happens in class while I’m not there. My goal was to show it rather than promise it, and to lead parents to a trial-class booking.',
      done: [
        'The main character is a wooden stacking toy in a red hat. As you scroll, it climbs a playroom staircase built around the letters S-T-E-P-S and gains rings along the way. Four rings stand for four age groups.',
        'A class stream on a phone: its screen shows the same room in real time, filmed by a camera on the wall. You can wave to the little one.',
        'Advice from a psychologist, a speech therapist, a special education teacher and a neuropsychologist opens right on the page and answers specific questions parents ask.',
        'Three plans with a “what’s included” table and monthly prices: 15,900, 27,900 and 38,900 ₸.',
        'A short sign-up form: name, phone and the child’s age. The chosen plan is filled in automatically.',
        'Separate camera angles for phones, plus versions without animation and without 3D. While the scene loads, you can already scroll and read the page.'
      ],
      highlight: 'You can see the child grow without a word: by the last step the toy wears all four rings. I built the room, the toys and the light in 3D for this site, with no stock photos. The site says openly that it’s a concept and that requests aren’t sent anywhere.'
    },
    targetolog: {
      name: 'Azamat Zhenisuly',
      cat: 'Paid social specialist',
      tag: 'Targeted ads that pay back ×3 — and you can calculate it',
      tagline: 'A system instead of “set it up and hope”: 7 steps and a live goal calculation',
      about: 'Personal website for an Almaty paid-social specialist who runs ads on Instagram, Facebook and TikTok for product businesses, service companies, experts and online schools. The service is invisible, and the business owner’s main question is “will my money come back?” The goal was to show the approach and the logic of the work, name the result in the language of money (×3) and lead visitors to a conversation on WhatsApp.',
      done: [
        'The offer on the first screen — “Paid ads that pay back ×3” — and four trust figures: 4+ years of practice, ×3 target ROI, 5–10 video creatives per launch, and 80% of ad success coming from the creative.',
        'An “About me” block with working principles (analytics, creative strategy, payback focus, a systematic approach) and the niches served: product businesses, services, experts and online schools.',
        'A 7-step system — from audience analysis and video-creative briefs to A/B tests, optimisation and reporting — shown as “bento” cards instead of a wall of text.',
        'An interactive goal calculation: a budget slider shows the target return and net profit (a 1,000,000 ₸ investment → 3,000,000 ₸ target return).',
        'An honest take on reviews: instead of invented quotes, contacts of current clients are available on request.',
        'Conversion: a WhatsApp button in the header and on every screen, a sticky “Discuss the project” bar on phones and one-tap copying of the phone number.'
      ],
      highlight: 'The site speaks the business owner’s language: not reach and clicks, but “1 ₸ → 3 ₸+”. The calculator slider turns the promise into numbers for the client’s own budget, while the dark palette with an emerald accent and the expert’s photo on the first screen set a tone of calm, professional confidence.'
    },
    wedding: {
      name: 'Aigerim &amp; Timur',
      cat: 'Wedding invitation',
      tag: 'A wedding where every guest knows their table and their ride',
      tagline: 'Everything a guest would ask in the group chat — on one page',
      about: 'Invitation website for a wedding on 12 June 2027 at the Bes Terek garden in the Alatau foothills. Guests usually piece the details together from dozens of messages: what time, where to go, what to wear, where to sit, what to give. The goal was to gather everything at one address and get an answer from every guest about attendance, the hot dish and transfer.',
      done: [
        'A first screen with the couple’s names, the date, a countdown to the wedding and two buttons — “Confirm attendance” and “Day program”.',
        '“How it all began”: the couple’s story as a three-milestone timeline — 2019, 2022, 2026 — in a personal, warm tone instead of a template invitation.',
        'A day program with a timeline, a venue card and logistics: the address, a 13:00 transfer from Republic Square with a return at 23:30 and free parking for 60 cars.',
        'A dress code through colour: eight “summer mountains” shades — pomegranate, saffron, turquoise, dusty rose and more — and a friendly note that white and cream are reserved for the bride.',
        'Seating with search: a guest types a first or last name and finds their table among 6 tables and 33 invitations; the tables are named after places the couple visited together.',
        'A wishlist with an “I’ll give this” button so gifts don’t overlap, and a guest form: attendance, party size, hot dish (beshbarmak, trout, vegetarian), transfer, a dance-floor song and a wish for the couple on a shared wall.'
      ],
      highlight: 'The site speaks in the couple’s voice: “Three years, two peaks and one cable-car queue”, a joke about three coffee machines in the wishlist and a Kazakh greeting, “Тойымызға қош келдіңіздер!”, on the first screen. Practical blocks — seating, transfer, the form — come through the couple’s character, so the information never reads like instructions.'
    },
    birthday: {
      name: 'Mission “Miron-7”',
      cat: 'Kids’ birthday party',
      tag: 'A birthday as a space flight with a boarding pass',
      tagline: 'Parents reply in a minute while the kids wait for liftoff',
      about: 'Invitation website for a seventh birthday with a space theme: 17 October 2026, 14:00–18:00, at the Orbita kids’ center in Almaty. Parents of the invited children need to quickly see where to go, when, what to wear and what to give, while the host needs to collect replies, allergies and pick-up times without dozens of private messages. The goal was to turn an organisational mailing into a game that adults and kids both enjoy.',
      done: [
        'A first screen with “Miron is 7!”, a rocket with “launch at 14:00” and “tap the rocket” hints, the date, time, venue, dress code and a countdown to liftoff.',
        'The program as a “flight plan”: times, stages and colour tags (Meet-up, Games, Quest, Food, Show); on the day itself the current item highlights automatically.',
        '“Who we’re expecting”: guests as crew cards with roles (navigator, flight engineer, pilot) and “Flying / Replied / On board” counters that update as replies arrive.',
        'A cargo bay instead of a wishlist: an “I’ll give this” button marks the gift so the birthday boy doesn’t end up with two telescopes, and shows a price guide.',
        'A “Who’s flying?” form: a name from the list, three statuses (I’m in! / Not sure yet / Can’t make it), adult and child counters, a wish for Miron and a “What the hosts should know” field.',
        'A boarding pass after replying and a crew memo: indoor shoes, sparkly clothes, parents may stay, and kids can be picked up from 17:50 to 18:15.'
      ],
      highlight: 'All the party logistics are presented as a space flight: the invitation is an “invitation on board”, registration is a “boarding pass” and wishes go into a “ship’s log”. The interface stays clear for parents, while the child gets a rocket and a boarding pass of their own; thick outlines and orange-pink accents on pale blue keep the mood of a cartoon game.'
    }
  }
};
