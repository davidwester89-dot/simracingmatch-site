// Builds the GoodFellas shop (NL /shop/ + EN /en/shop/) into the goodfellas-site repo from the SimracingMatch shop data.
// Usage: node scripts/gf-shop/build.mjs ../goodfellas-site   (then commit the GoodFellas repo)
// Page shell (GA consent, header, nav, footer, cookie banner) is copied from GF merch.html (NL) and en/fov-calculator.html (EN).
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { toSVG, STYLES, SIZES, FRAMES, FRAMED_EUR, PRODUCTS, SALE_PRODUCTS, CASE_MODELS, COUNTRIES, onSale, listSale } from '../../src/lib/poster.js';
import { NOTES } from '../../src/data/track-notes.mjs';
import { TERMS_URL, NOTICE, LEGAL_CSS, guaranteeBlock, safetyBlock, legalRow, withdrawForm, withdrawMeta } from '../../src/shop-terms.mjs';

const SRM = fileURLToPath(new URL('../../', import.meta.url));
const GF = process.argv[2] || join(SRM, '../goodfellas-site');
const DATE = '2026-12-28'; // laatst bijgewerkt (28-12: voorwaarden, herroepen, garantie)
const PUB = '2026-12-21';
const CSS_V = '2026-12-28b'; // bump when shop.css changes
const JS_V = '2026-12-28c'; // bump when client.js or src/lib/poster.js changes
const OPEN = true; // true zodra Mollie live staat (zelfde moment als SHOP_OPEN in src/prints.mjs)
const API = 'https://srm-prints.matchteller.workers.dev';
const DOM = 'https://www.goodfellassimracing.nl';
const TRACKS = JSON.parse(readFileSync(join(SRM, 'src/data/tracks.json'), 'utf8'));
const FROM = Math.min(...Object.values(SIZES).map((s) => s.eur));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nCountries = Object.keys(COUNTRIES).length;

// ---------- language packs ----------
const L = {
  nl: {
    base: '/shop/', track: (t) => `/shop/${t.id}.html`, thanks: '/shop/bedankt.html', merch: '/merch.html', home: '/',
    eur: (n) => '€ ' + (Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')), locale: 'nl_NL',
    region: new Intl.DisplayNames(['nl'], { type: 'region' }),
    crumbs: 'Kruimelpad', updated: 'Laatst bijgewerkt', months: ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'],
    styles: { night: 'Night', paper: 'Paper', kerb: 'Kerb', racing: 'Racing Green' },
    frames: { none: 'Geen lijst', black: 'Zwarte lijst', white: 'Witte lijst', oak: 'Blank houten lijst' },
    products: { poster: 'Poster', mug: 'Mok', bottle: 'Drinkfles', tote: 'Tas', case: 'Telefoonhoesje' },
    cats: [
      { slug: 'posters', tile: 'poster', name: 'Posters', one: 'poster', q: '', from: FROM, fromWord: true,
        lead: 'Strakke circuitposters op dik mat papier, in vier stijlen en drie maten. Je naam en rondetijd erop is gratis.',
        intro: 'Elke poster is getekend uit echte baandata en wordt vanuit een vectorbestand gedrukt, dus de lijnen blijven scherp tot 70 × 100 cm. Kies Night, Paper, Kerb of Racing Green, kies een maat en zet je naam en snelste ronde onder de circuitnaam.' },
      { slug: 'ingelijste-posters', tile: 'framed', name: 'Ingelijste posters', one: 'ingelijste poster', q: '?frame=black', from: FRAMED_EUR['30x40'], fromWord: true, framed: true,
        lead: 'Klaar om op te hangen: je circuitposter in een zwarte, witte of blank houten lijst met plexiglas aan de voorkant.',
        intro: `De lijst is van grenenhout, met plexiglas in plaats van glas. Je poster zit al in de lijst als hij aankomt, dus je kunt hem meteen ophangen. Ophangmateriaal zit erbij, je hebt alleen nog een schroef of spijker nodig. Maten: ${Object.entries(FRAMED_EUR).map(([k, v]) => `${SIZES[k].label} (€ ${v})`).join(', ')}, inclusief verzending.` },
      { slug: 'mokken', tile: 'mug', name: 'Mokken', one: 'mok', q: '?product=mug', from: PRODUCTS.mug.eur,
        lead: 'Keramische mok van 325 ml, zwart van binnen, rondom bedrukt met jouw circuit in een van de vier stijlen.',
        intro: 'Het circuit staat aan beide kanten, dus of je nu links- of rechtshandig bent, je ziet de baan terwijl je drinkt. De print kan in de vaatwasser en de magnetron. Zet je naam en rondetijd erop en niemand anders op kantoor pakt nog jouw mok.' },
      { slug: 'drinkflessen', tile: 'bottle', name: 'Drinkflessen', one: 'drinkfles', q: '?product=bottle', from: PRODUCTS.bottle.eur,
        lead: 'Dubbelwandige RVS-fles van 591 ml die je drinken urenlang koud houdt, rondom bedrukt met jouw circuit.',
        intro: 'Een lange stint in de sim maakt dorstig. Deze geïsoleerde fles houdt je water koud tijdens een hele endurance-race en past naast je wheelbase. De print is uv-gehard en krasbestendig. Was de fles met de hand. Kies een stijl en zet je naam en rondetijd erop, gratis.' },
      { slug: 'tassen', tile: 'tote', name: 'Tassen', one: 'tas', q: '?product=tote', from: PRODUCTS.tote.eur,
        lead: 'Stevige zwarte katoenen tas met het circuit in wit gedrukt.',
        intro: 'Dik 100% katoen met lange hengsels, groot genoeg voor een laptop of je spullen voor een racedag. Het circuit staat in wit op de voorkant, met je naam en rondetijd eronder als je wilt.' },
      { slug: 'telefoonhoesjes', tile: 'case', name: 'Telefoonhoesjes', one: 'telefoonhoesje', q: '?product=case', from: PRODUCTS.case.eur,
        lead: `Stevig, glanzend telefoonhoesje met jouw circuit, voor ${Object.keys(CASE_MODELS).length} iPhone- en Galaxy-modellen.`,
        intro: 'Dubbele bescherming met een glanzende print over de hele achterkant. Kies uit de iPhone 12 tot en met 16 en de Galaxy S21 tot en met S23, in elk van de vier stijlen.' },
    ],
    all: 'Alles', team: 'Teamkleding', catsLabel: 'Shopcategorieën',
    from: 'vanaf', From: 'Vanaf', ship: 'Verzending inbegrepen', free: 'Naam + rondetijd gratis', incl: 'incl. btw en verzending',
    q: 'Veelgestelde vragen',
    faq: [
      ['Hoe snel heb ik het in huis?', 'Alles wordt op bestelling gedrukt, bij een drukkerij zo dicht mogelijk bij je adres. Drukken duurt meestal 2 tot 4 werkdagen. In Nederland en België heb je het meestal binnen een week.'],
      ['Zit de verzending in de prijs?', `Ja. De prijs die je ziet is wat je betaalt, inclusief btw en verzending naar de ${nCountries} landen waar we naartoe sturen.`],
      ['Op welk papier drukken jullie?', 'Dik mat posterpapier van ongeveer 200 gram, zonder glans. Er wordt gedrukt vanuit een vectorbestand, dus lijnen en tekst blijven haarscherp in elke maat.'],
      ['Kan ik hem ingelijst bestellen?', `Ja. Kies een zwarte, witte of blank houten lijst met plexiglas: ${Object.entries(FRAMED_EUR).map(([k, v]) => `${SIZES[k].label} € ${v}`).join(', ')}, inclusief verzending. De poster zit al in de lijst, dus je kunt hem meteen ophangen.`],
      [`Staat het ontwerp ook op een ${listSale({ mug: 'mok', bottle: 'fles', tote: 'tas', case: 'hoesje' }, 'of')}?`, `Ja. Elk circuit is er ook als ${listSale({ mug: `<a href="/shop/mokken.html">mok</a> (€ ${PRODUCTS.mug.eur})`, bottle: `geïsoleerde <a href="/shop/drinkflessen.html">drinkfles</a> (€ ${PRODUCTS.bottle.eur})`, tote: `zwarte katoenen <a href="/shop/tassen.html">tas</a> (€ ${PRODUCTS.tote.eur})`, case: `stevig <a href="/shop/telefoonhoesjes.html">telefoonhoesje</a> (€ ${PRODUCTS.case.eur})` }, 'en')}. Altijd inclusief verzending en met je naam en rondetijd als je wilt.`],
      ['Kan ik mijn naam en rondetijd erop zetten?', 'Ja, gratis. Vul je naam, je snelste rondetijd en je startnummer in en ze worden onder de circuitnaam gedrukt. Een gepersonaliseerd product wordt speciaal voor jou gemaakt en kan daarom niet retour, tenzij het beschadigd aankomt.'],
      ['Wat als het beschadigd aankomt?', 'Mail een foto naar <a href="mailto:info@simracingmatch.com">info@simracingmatch.com</a> en we sturen kosteloos een nieuwe, of je krijgt je geld terug als je dat liever hebt. Je hebt minstens 2 jaar wettelijke garantie.'],
      ['Kan ik mijn bestelling terugsturen?', 'Ja, als je naam, rondetijd of startnummer er niet op staat. Je hebt na ontvangst 14 dagen om <a href="/shop/herroepen.html">je bestelling te herroepen</a>. Het terugsturen betaal je zelf, de hele prijs krijg je terug.'],
    ],
    terms: 'verkoopvoorwaarden', soldBy: 'De shop wordt verkocht en verzonden via SimracingMatch.',
  },
  en: {
    base: '/en/shop/', track: (t) => `/en/shop/${t.id}.html`, thanks: '/en/shop/thank-you.html', merch: '/en/merch.html', home: '/en/',
    eur: (n) => '€' + (Number.isInteger(n) ? n : n.toFixed(2)), locale: 'en_GB',
    region: new Intl.DisplayNames(['en'], { type: 'region' }),
    crumbs: 'Breadcrumb', updated: 'Last updated', months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    styles: { night: 'Night', paper: 'Paper', kerb: 'Kerb', racing: 'Racing Green' },
    frames: { none: 'No frame', black: 'Black frame', white: 'White frame', oak: 'Natural wood frame' },
    products: { poster: 'Poster', mug: 'Mug', bottle: 'Water bottle', tote: 'Tote bag', case: 'Phone case' },
    cats: [
      { slug: 'posters', tile: 'poster', name: 'Posters', one: 'poster', q: '', from: FROM, fromWord: true,
        lead: 'Minimalist circuit posters on thick matte paper in four styles and three sizes. Your name and lap time on it for free.',
        intro: 'Every poster is drawn from real track data and printed from a vector file, so the lines stay sharp up to 70 × 100 cm. Choose Night, Paper, Kerb or Racing Green, pick a size and add your name and best lap under the circuit name.' },
      { slug: 'framed-posters', tile: 'framed', name: 'Framed posters', one: 'framed poster', q: '?frame=black', from: FRAMED_EUR['30x40'], fromWord: true, framed: true,
        lead: 'Ready to hang: your circuit poster in a black, white or natural wood frame with a plexiglass front.',
        intro: `The frame is made of pine, with plexiglass instead of glass. Your poster arrives already in the frame, ready to hang. A hanging kit is included; you only need a screw or nail. Sizes: ${Object.entries(FRAMED_EUR).map(([k, v]) => `${SIZES[k].label} (€${v})`).join(', ')}, shipping included.` },
      { slug: 'mugs', tile: 'mug', name: 'Mugs', one: 'mug', q: '?product=mug', from: PRODUCTS.mug.eur,
        lead: 'A 325 ml ceramic mug with a black inside, printed all around with your circuit in any of the four styles.',
        intro: 'The circuit is on both sides, so left- and right-handers both see the track while they drink. Dishwasher and microwave safe. Add your name and lap time and nobody else will touch your mug.' },
      { slug: 'water-bottles', tile: 'bottle', name: 'Water bottles', one: 'water bottle', q: '?product=bottle', from: PRODUCTS.bottle.eur,
        lead: 'A double-walled stainless steel bottle (591 ml) that keeps drinks cold for hours, with your circuit printed all around.',
        intro: 'A long stint in the sim is thirsty work. This insulated bottle keeps water cold through a full endurance race and fits next to your wheel base. The print is UV-cured and scratch resistant; wash the bottle by hand.' },
      { slug: 'tote-bags', tile: 'tote', name: 'Tote bags', one: 'tote bag', q: '?product=tote', from: PRODUCTS.tote.eur,
        lead: 'A sturdy black cotton tote bag with the circuit printed in white.',
        intro: 'Heavy 100% cotton with long handles, big enough for a laptop or your race-day kit. The circuit is printed in white on the front, with your name and lap time under it if you like.' },
      { slug: 'phone-cases', tile: 'case', name: 'Phone cases', one: 'phone case', q: '?product=case', from: PRODUCTS.case.eur,
        lead: `A tough glossy phone case with your circuit, for ${Object.keys(CASE_MODELS).length} iPhone and Galaxy models.`,
        intro: 'Two-layer protection with a glossy print over the whole back. Choose from iPhone 12 to 16 and Galaxy S21 to S23, in any of the four styles.' },
    ],
    all: 'All', team: 'Team merch', catsLabel: 'Shop categories',
    from: 'from', From: 'From', ship: 'Shipping included', free: 'Name + lap time free', incl: 'incl. VAT and shipping',
    q: 'Frequently asked questions',
    faq: [
      ['How long does delivery take?', 'Everything is printed to order at a print partner close to you, usually within 2 to 4 working days. In most of Europe, the UK and North America it arrives within about a week.'],
      ['Is shipping included?', `Yes. The price you see is the price you pay, including VAT and shipping to the ${nCountries} countries we deliver to.`],
      ['What paper do you print on?', 'Thick matte poster paper (around 200 gsm) without glare. It is printed from a vector file, so lines and text stay razor sharp at every size.'],
      ['Can I order it framed?', `Yes. Choose a black, white or natural wood frame with a plexiglass front: ${Object.entries(FRAMED_EUR).map(([k, v]) => `${SIZES[k].label} €${v}`).join(', ')}, shipping included. The poster arrives in the frame, ready to hang.`],
      [`Is the design also on a ${listSale({ mug: 'mug', bottle: 'bottle', tote: 'tote bag', case: 'phone case' }, 'or')}?`, `Yes. Every circuit is also available as ${listSale({ mug: `a <a href="/en/shop/mugs.html">mug</a> (€${PRODUCTS.mug.eur})`, bottle: `an insulated <a href="/en/shop/water-bottles.html">water bottle</a> (€${PRODUCTS.bottle.eur})`, tote: `a black cotton <a href="/en/shop/tote-bags.html">tote bag</a> (€${PRODUCTS.tote.eur})`, case: `a tough <a href="/en/shop/phone-cases.html">phone case</a> (€${PRODUCTS.case.eur})` }, 'and')}. All include shipping and can carry your name and lap time.`],
      ['Can I add my name and lap time?', 'Yes, for free. Add your driver name, best lap time and car number and they are printed under the circuit name. Personalised items are made just for you, so they cannot be returned unless they arrive damaged.'],
      ['What if it arrives damaged?', 'Email a photo to <a href="mailto:info@simracingmatch.com">info@simracingmatch.com</a> and we send a new one at no cost, or refund you if you prefer. Your legal guarantee lasts at least 2 years.'],
      ['Can I return my order?', 'Yes, if it does not carry your name, lap time or car number. You have 14 days after delivery to <a href="/en/shop/withdraw.html">withdraw from your order</a>. You pay the return shipping and we refund the full price.'],
    ],
    terms: 'shop terms', soldBy: 'The shop is sold and shipped by SimracingMatch.',
  },
};
for (const [lang, X] of Object.entries(L)) X.cats.forEach((c) => { c.path = `${X.base}${c.slug}.html`; c.lang = lang; });
const other = (lang) => (lang === 'nl' ? 'en' : 'nl');
const fmtDate = (X, d) => { const [y, m, dd] = d.split('-').map(Number); return X === L.en ? `${dd} ${X.months[m - 1]} ${y}` : `${dd} ${X.months[m - 1]} ${y}`; };

// ---------- shell ----------
const SHELLS = {};
function shell(lang) {
  if (SHELLS[lang]) return SHELLS[lang];
  const s = readFileSync(join(GF, lang === 'nl' ? 'merch.html' : 'en/fov-calculator.html'), 'utf8');
  const pre = s.slice(0, s.indexOf('<title>'));
  const header = s.slice(s.indexOf('</head>'), s.indexOf('<main id="main">'));
  const me = s.indexOf('</main>'), sj = s.indexOf('<script src="/script.js');
  const footer = s.slice(me + '</main>'.length, s.indexOf('\n', sj) + 1).replace(/(<a [^>]*?) aria-current="page"/g, '$1');
  const css = s.match(/[ \t]*(?:<link rel="preload"[^>]*as="font"[^>]*>\s*)?<link rel="stylesheet" href="\/style\.css[^>]*>/)[0]; // same style.css version (and font preload) as the page we copy from
  return (SHELLS[lang] = { pre, header, footer, css });
}

function page(lang, p) {
  const X = L[lang], S = shell(lang);
  const url = DOM + p.path;
  const alt = p.alt ? DOM + p.alt : null;
  const nlUrl = lang === 'nl' ? url : alt, enUrl = lang === 'en' ? url : alt;
  // Language switch in the nav points to the twin page.
  let header = S.header.replace(/<body([^>]*)>/, (m, a) => (/class=/.test(a) ? m : `<body class="listing"${a}>`));
  header = header.replace(/(<a [^>]*?) aria-current="page"/g, '$1').replace(/(class="dropdown-toggle"[^>]*?) aria-current="true"/g, '$1');
  if (alt) header = lang === 'nl' ? header.replace('<a href="/en/" lang="en" hreflang="en">', `<a href="${p.alt}" lang="en" hreflang="en">`) : header.replace(/(<li class="lang-switch"[^>]*>\s*<a href=")[^"]*(">NL<\/a>)/, `$1${p.alt}$2`);
  header = header.replace(new RegExp(`(<li><a href="${X.base}")>`), '$1 aria-current="page">');
  const og = p.og || `${DOM}/img/shop/og-shop.png`;
  const head = `  <title>${esc(p.title)}</title>
  <meta name="description" content="${esc(p.description)}">

  <link rel="canonical" href="${url}">
${nlUrl && enUrl ? `  <link rel="alternate" hreflang="nl" href="${nlUrl}">
  <link rel="alternate" hreflang="en" href="${enUrl}">
  <link rel="alternate" hreflang="x-default" href="${nlUrl}">
` : ''}
  <meta name="robots" content="${p.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1'}">
  <meta name="theme-color" content="#ffffff">

  <meta property="og:type" content="${p.ogType || 'website'}">
  <meta property="og:site_name" content="Goodfellas Simracing">
  <meta property="og:locale" content="${X.locale}">
  <meta property="og:title" content="${esc(p.title)}">
  <meta property="og:description" content="${esc(p.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${og}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(p.title)}">
  <meta name="twitter:description" content="${esc(p.description)}">
  <meta name="twitter:image" content="${og}">
  <link rel="icon" href="/assets/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="icon" href="/assets/favicon-16.png" type="image/png" sizes="16x16">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png" sizes="180x180">
  <link rel="manifest" href="/site.webmanifest">

${S.css}
  <link rel="stylesheet" href="/shop/shop.css?v=${CSS_V}">
`;
  const crumbs = [[X.home, 'Home'], ...(p.parents || []), [null, p.crumb]];
  const crumbHtml = `<nav class="container breadcrumb" aria-label="${X.crumbs}">
      <ol>
${crumbs.map(([h, n]) => h ? `        <li><a href="${h}">${esc(n)}</a></li>` : `        <li aria-current="page">${esc(n)}</li>`).join('\n')}
      </ol>
    </nav>`;
  const graph = [
    { '@type': 'WebPage', '@id': url, url, name: p.title, description: p.description, inLanguage: lang, ...(p.noindex ? {} : { datePublished: PUB, dateModified: DATE }) },
    { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([h, n], i) => ({ '@type': 'ListItem', position: i + 1, name: n, ...(h ? { item: DOM + h } : {}) })) },
    ...(p.schema || []),
  ];
  const ld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
  return `${S.pre}${head}${header}<main id="main" class="gf-shop">
    ${crumbHtml}
    <section class="section section--tight" style="padding-top:1.5rem">
      <div class="container">
${p.body}
      </div>
    </section>
  </main>${S.footer}${p.script ? `<script src="/shop/shop.js?v=${JS_V}" type="module"></script>\n` : ''}  ${ld}
</body>
</html>
`;
}

// ---------- building blocks ----------
const upd = (X) => `<p class="updated">${X.updated} <time datetime="${DATE}">${fmtDate(X, DATE)}</time></p>`;
const country = (X, t) => X.region.of(t.cc.toUpperCase()) || t.country;
const thumb = (X, t) => `<a class="pr-card" href="${X.track(t)}"><img src="/img/shop/${t.id}-night.webp" alt="${esc(t.title)} circuit poster" width="300" height="420" loading="lazy" decoding="async"><span class="pr-card-t">${esc(t.title)}</span><span class="pr-card-s">${esc(country(X, t))} · ${X.from} ${X.eur(FROM)}</span></a>`;
const catNav = (X, cur) => `<nav class="pr-catnav" aria-label="${X.catsLabel}"><a href="${X.base}"${cur === '' ? ' aria-current="page"' : ''}>${X.all}</a>${X.cats.filter((c) => onSale(c.tile)).map((c) => `<a href="${c.path}"${cur === c.slug ? ' aria-current="page"' : ''}>${esc(c.name)}</a>`).join('')}<a href="${X.merch}">${X.team}</a></nav>`;
const catCard = (X, c) => `<a class="pr-cat" href="${c.path}"><img src="/img/shop/tiles/${c.tile}-zandvoort.webp" alt="${esc(c.name)}" width="480" height="480" loading="lazy" decoding="async"><span class="pr-card-t">${esc(c.name)}</span><span class="pr-card-s">${c.fromWord ? X.from + ' ' : ''}${X.eur(c.from)}</span></a>`;
const merchCard = (X) => `<a class="pr-cat" href="${X.merch}"><img src="/img/merch/tee-achter-400.webp" alt="GoodFellas T-shirt" width="480" height="480" loading="lazy" decoding="async"><span class="pr-card-t">${X.team}</span><span class="pr-card-s">${X === L.nl ? `shirt, sweater, ${onSale('mug') ? 'mok en meer' : 'hoesje'}` : `shirt, sweater, ${onSale('mug') ? 'mug and more' : 'phone case'}`}</span></a>`;
const saleGrid = (X) => `<div class="pr-grid pr-cats">${X.cats.filter((c) => onSale(c.tile)).map((c) => catCard(X, c)).join('')}${merchCard(X)}</div>`;
const faqHtml = (X, faq) => `<div class="faq"><h2>${X.q}</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${a}</p>`).join('')}</div>`;
const faqLd = (faq) => ({ '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });
const usp = (X, from, fromWord) => `<p class="pr-usp"><span>${fromWord ? X.From + ' ' : ''}${X.eur(from)}</span><span>${X.ship}</span><span>${X.free}</span></p>`;

// ---------- hub ----------
function hub(lang) {
  const X = L[lang], nl = lang === 'nl';
  const faq = [[nl ? 'Wat verkoopt de GoodFellas shop?' : 'What does the GoodFellas shop sell?', nl
    ? `Posters, ${listSale({ framed: 'ingelijste posters', mug: 'mokken', bottle: 'drinkflessen', tote: 'tassen', case: 'telefoonhoesjes' }, 'en')} met ${TRACKS.length} bekende racecircuits, getekend uit echte baandata. Plus onze <a href="/merch.html">teamkleding</a> met het GoodFellas-logo.`
    : `Posters, ${listSale({ framed: 'framed posters', mug: 'mugs', bottle: 'water bottles', tote: 'tote bags', case: 'phone cases' }, 'and')} with ${TRACKS.length} famous racing circuits, drawn from real track data. Plus our <a href="/en/merch.html">team merch</a> with the GoodFellas logo.`], ...X.faq];
  return {
    path: X.base, alt: L[other(lang)].base, crumb: 'Shop',
    title: nl ? `GoodFellas shop: circuitposters, ${onSale('mug') ? 'mokken' : 'hoesjes'} en meer` : `GoodFellas shop: circuit posters, ${onSale('mug') ? 'mugs' : 'phone cases'} and more`,
    description: nl ? `Posters, ${listSale({ framed: 'ingelijste posters', mug: 'mokken', bottle: 'drinkflessen', tote: 'tassen', case: 'hoesjes' }, 'en')} van ${TRACKS.length} racecircuits, met je naam en rondetijd. Verzending inbegrepen. Plus GoodFellas-teamkleding.`
      : `Posters, ${listSale({ framed: 'framed posters', mug: 'mugs', bottle: 'water bottles', tote: 'tote bags', case: 'phone cases' }, 'and')} of ${TRACKS.length} race tracks, with your name and lap time. Shipping included. Plus GoodFellas team merch.`,
    schema: [{ '@type': 'CollectionPage', name: 'GoodFellas shop', url: DOM + X.base, inLanguage: lang,
      mainEntity: { '@type': 'ItemList', itemListElement: TRACKS.map((t, i) => ({ '@type': 'ListItem', position: i + 1, url: DOM + X.track(t), name: `${t.title} circuit poster` })) } }, faqLd(faq)],
    body: `${catNav(X, '')}
<section class="pr-hero"><div><span class="eyebrow">GoodFellas shop</span><h1>${nl ? 'Jouw favoriete circuit aan de muur' : 'Your favourite circuit, on your wall'}</h1>${upd(X)}
<p class="lede">${nl ? `Strakke posters van ${TRACKS.length} racecircuits, getekend uit echte baandata. Ook op een ${listSale({ mug: 'mok', bottle: 'drinkfles', tote: 'tas', case: 'telefoonhoesje' }, 'of')}. Zet je naam en snelste ronde erop, gratis. Op bestelling gedrukt, dicht bij huis, en de verzending zit in de prijs.` : `Minimalist posters of ${TRACKS.length} racing circuits, drawn from real track data. Also on a ${listSale({ mug: 'mug', bottle: 'water bottle', tote: 'tote bag', case: 'phone case' }, 'or')}. Add your driver name and best lap for free. Printed to order near you, shipping included.`}</p>
${usp(X, FROM, true)}
<p><a class="btn btn--primary" href="#producten">${nl ? 'Shop per product' : 'Shop by product'}</a> <a class="btn btn--ghost" href="#circuits">${nl ? 'Kies je circuit' : 'Choose your circuit'}</a></p></div>
<img class="pr-hero-img" src="/img/shop/hero.webp" alt="${nl ? 'Drie ingelijste circuitposters aan een muur' : 'Three framed circuit posters on a wall'}" width="640" height="448"></section>
<h2 id="producten">${nl ? 'Shop per product' : 'Shop by product'}</h2>
${saleGrid(X)}
<h2 id="circuits">${nl ? 'Alle circuits' : 'All circuits'}</h2>
<div class="pr-grid">${TRACKS.map((t) => thumb(X, t)).join('')}</div>
<section class="article pr-about">
<h2>${nl ? 'Vier stijlen, drie maten' : 'Four styles, three sizes'}</h2>
<p>${nl ? `Elk circuit is er in vier stijlen: <strong>Night</strong> (witte lijn op bijna zwart), <strong>Paper</strong> (zwart op warm wit), <strong>Kerb</strong> (rood-witte kerblijn) en <strong>Racing Green</strong> (crème op donkergroen). De posters zijn er in ${Object.values(SIZES).map((s) => `${s.label} (€ ${s.eur})`).join(', ')}, en in elke maat ook ingelijst vanaf € ${FRAMED_EUR['30x40']}.`
  : `Every circuit comes in four styles: <strong>Night</strong> (white line on near-black), <strong>Paper</strong> (black on warm white), <strong>Kerb</strong> (red-and-white kerb line) and <strong>Racing Green</strong> (cream on deep green). Posters come in ${Object.values(SIZES).map((s) => `${s.label} (€${s.eur})`).join(', ')}, and every size is also available framed from €${FRAMED_EUR['30x40']}.`}</p>
<h2>${nl ? 'Gemaakt voor simracers' : 'Made for sim racers'}</h2>
<p>${nl ? `De meeste banen rijd je elke week in iRacing, ACC of Le Mans Ultimate. Hang het circuit waar je je snelste tijd reed boven je rig, met je naam en rondetijd eronder. Zoek je een cadeau voor een andere simracer? Kijk ook in onze <a href="/kerstcadeau-simracer.html">cadeaugids</a>. Liever het GoodFellas-logo? Dat vind je bij de <a href="/merch.html">teamkleding</a>.`
  : `You probably lap most of these tracks every week in iRacing, ACC or Le Mans Ultimate. Hang the circuit where you set your best time above your rig, with your name and lap time under it. Rather wear the GoodFellas logo? See our <a href="/en/merch.html">team merch</a>.`}</p>
${faqHtml(X, faq)}
<p class="pr-legal">${X.soldBy}</p>
</section>${legalRow(lang, 'gf')}`,
  };
}

// ---------- category pages ----------
function catPage(lang, c, i) {
  const X = L[lang], nl = lang === 'nl';
  // Paused product: the address keeps working and shows what is for sale, but it stays out of the search index and the sitemap.
  if (!onSale(c.tile)) {
    const name = c.name.toLowerCase();
    return {
      path: c.path, alt: L[other(lang)].cats[i].path, crumb: c.name, parents: [[X.base, 'Shop']], noindex: true,
      title: `Circuit ${name} | GoodFellas shop`,
      description: nl ? `De circuit-${name} zijn nu niet te koop. Bekijk de andere producten met jouw favoriete circuit.` : `Our circuit ${name} are not for sale right now. See the other products with your favourite race track.`,
      body: `${catNav(X, c.slug)}
<header class="pr-cathead"><span class="eyebrow">GoodFellas shop</span><h1>Circuit ${esc(name)}</h1><p class="lede">${nl ? `De ${esc(name)} zijn nu niet te koop. Je kunt elk circuit wel bestellen op een van deze producten.` : `Our ${esc(name)} are not for sale right now. You can order every circuit on one of these products.`}</p></header>
${saleGrid(X)}
<p><a class="btn btn--ghost" href="${X.base}">${nl ? 'Terug naar de shop' : 'Back to the shop'}</a></p>${legalRow(lang, 'gf')}`,
    };
  }
  const card = (t) => `<a class="pr-card" href="${X.track(t)}${c.q}"><img src="${c.tile === 'poster' || c.tile === 'framed' ? `/img/shop/${t.id}-night.webp` : `/img/shop/tiles/${c.tile}-${t.id}.webp`}" alt="${esc(t.title)} circuit ${c.one}" width="${c.tile === 'poster' || c.tile === 'framed' ? 300 : 480}" height="${c.tile === 'poster' || c.tile === 'framed' ? 420 : 480}" loading="lazy" decoding="async"${c.framed ? ' class="pr-framed"' : ''}><span class="pr-card-t">${esc(t.title)}</span><span class="pr-card-s">${esc(country(X, t))} · ${c.fromWord ? X.from + ' ' : ''}${X.eur(c.from)}</span></a>`;
  const faq = [
    [nl ? `Wat kost een circuit-${c.one}?` : `How much does a circuit ${c.one} cost?`, `${c.fromWord ? X.From + ' ' : ''}${X.eur(c.from)}, ${nl ? `inclusief btw en verzending naar de ${nCountries} landen waar we naartoe sturen.` : `including VAT and shipping to the ${nCountries} countries we deliver to.`}`],
    X.faq[0], X.faq[5],
  ];
  return {
    path: c.path, alt: L[other(lang)].cats[i].path, crumb: c.name, parents: [[X.base, 'Shop']],
    title: nl ? `Circuit ${c.name.toLowerCase()} met je naam | GoodFellas shop` : `Circuit ${c.name.toLowerCase()} with your name | GoodFellas shop`,
    description: `${c.lead.split('. ')[0].replace(/\.$/, '')}. ${TRACKS.length} circuits, ${c.fromWord ? X.from + ' ' : ''}${X.eur(c.from)} ${X.incl}.`,
    schema: [{ '@type': 'CollectionPage', name: `Circuit ${c.name.toLowerCase()}`, url: DOM + c.path, inLanguage: lang,
      mainEntity: { '@type': 'ItemList', itemListElement: TRACKS.map((t, j) => ({ '@type': 'ListItem', position: j + 1, url: DOM + X.track(t), name: `${t.title} circuit ${c.one}` })) } }, faqLd(faq)],
    body: `${catNav(X, c.slug)}
<header class="pr-cathead"><span class="eyebrow">GoodFellas shop</span><h1>Circuit ${esc(c.name.toLowerCase())}</h1>${upd(X)}<p class="lede">${c.lead}</p>
${usp(X, c.from, c.fromWord)}</header>
<h2 id="circuits">${nl ? 'Kies je circuit' : 'Choose your circuit'}</h2>
<div class="pr-grid">${TRACKS.map(card).join('')}</div>
<section class="article pr-about"><h2>${nl ? `Over onze ${c.name.toLowerCase()}` : `About our ${c.name.toLowerCase()}`}</h2><p>${c.intro}</p>
${faqHtml(X, faq)}<p><a class="btn btn--ghost" href="${X.base}">${nl ? 'Terug naar de shop' : 'Back to the shop'}</a></p></section>${legalRow(lang, 'gf')}`,
  };
}

// ---------- circuit pages ----------
function trackPage(lang, t) {
  const X = L[lang], nl = lang === 'nl';
  const km = t.length_m ? (nl ? (t.length_m / 1000).toFixed(3).replace('.', ',') : (t.length_m / 1000).toFixed(3)) + ' km' : '';
  const [aboutEn, corners] = NOTES[t.id] || [`${t.title} in ${t.country} is a circuit many sim racers know by heart.`, []];
  const about = nl
    ? `Het circuit bij ${t.title} ligt in ${country(X, t)}${t.length_m ? ` en een ronde is ${km} lang` : ''}${t.opened ? `. De baan werd geopend in ${t.opened}` : ''}. De lijn op de poster volgt de echte ligging van de baan, met een stip op start/finish${corners.length ? `. Simracers herkennen hem aan ${corners.map(esc).join(', ').replace(/, ([^,]*)$/, ' en $1')}` : ''}.`
    : `${esc(aboutEn)}${corners.length ? ` On the poster you can trace ${corners.map(esc).join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : ''}`;
  const facts = [
    [nl ? 'Locatie' : 'Location', `${t.location}, ${country(X, t)}`],
    t.length_m && [nl ? 'Lengte per ronde' : 'Lap length', km],
    t.opened && [nl ? 'Geopend' : 'Opened', String(t.opened)],
    [nl ? 'Coördinaten' : 'Coordinates', `${t.lat.toFixed(4)}, ${t.lon.toFixed(4)}`],
  ].filter(Boolean);
  const others = TRACKS.filter((x) => x.id !== t.id && x.cc === t.cc).concat(TRACKS.filter((x) => x.id !== t.id && x.cc !== t.cc)).slice(0, 4);
  const faq = [
    [nl ? `Wat staat er op de ${t.title}-poster?` : `What does the ${t.title} poster show?`, nl
      ? `De lijn van het circuit van ${t.title}${km ? ` (${km})` : ''}, getekend uit echte baancoördinaten, met een stip op start/finish. Daaronder ${esc(t.title.toUpperCase())}, de coördinaten en de lengte${t.opened ? `, en het jaar waarin de baan openging (${t.opened})` : ''}.`
      : `The outline of the ${t.title} circuit${km ? ` (${km})` : ''}, drawn from real track coordinates, with the start/finish marked by a dot. Under it: ${esc(t.title.toUpperCase())}, the coordinates and the lap length${t.opened ? `, and the year the circuit opened (${t.opened})` : ''}.`],
    ...X.faq.slice(0, 2), X.faq[4], X.faq[5], X.faq[7],
  ];
  const svg = toSVG(t, { size: '50x70', style: 'night' });
  const data = JSON.stringify({ id: t.id, title: t.title, country: t.country, opened: t.opened, length_m: t.length_m, lat: t.lat, lon: t.lon, w: t.w, h: t.h, pts: t.pts }).replace(/</g, '\\u003c');
  const radio = (name, entries, checked) => entries.map(([k, inner], i) => `<label class="${name === 'size' ? 'pr-sz' : name === 'product' ? 'pr-pt' : 'pr-sw' + (name === 'frame' ? ' pr-fr' : '')}"${name === 'size' ? ` data-size="${k}"` : ''}><input type="radio" name="${name}" value="${k}"${i === checked ? ' checked' : ''}>${inner}</label>`).join('');
  const styles = radio('style', Object.entries(STYLES).map(([k, s]) => [k, `<span class="pr-sw-c" style="background:${s.bg};border-color:${s.line}"><i style="background:${s.line}"></i></span><span>${X.styles[k]}</span>`]), 0);
  const sizes = radio('size', Object.entries(SIZES).map(([k, s]) => [k, `<span><b>${s.label}</b><small>${nl ? 'poster' : s.in}</small></span><span class="pr-sz-p">${X.eur(s.eur)}</span>`]), 1);
  const frames = radio('frame', Object.entries(FRAMES).map(([k, f]) => [k, `<span class="pr-sw-c pr-fr-${k}"${f.color ? ` style="border-color:${f.color}"` : ''}><i></i></span><span>${X.frames[k]}</span>`]), 0);
  const prods = radio('product', Object.keys(SALE_PRODUCTS).map((k) => [k, `<span>${X.products[k]}</span>`]), 0);
  const models = `<option value="">${nl ? 'Kies je telefoon…' : 'Choose your phone…'}</option>` + Object.entries(CASE_MODELS).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('');
  const countries = `<option value="">${nl ? 'Kies…' : 'Choose…'}</option>` + Object.keys(COUNTRIES).map((c) => [c, X.region.of(c)]).sort((a, b) => a[1].localeCompare(b[1], lang)).map(([c, n]) => `<option value="${c}">${esc(n)}</option>`).join('');
  return {
    path: X.track(t), alt: L[other(lang)].track(t), crumb: t.title, parents: [[X.base, 'Shop']], script: true, ogType: 'product',
    og: `${DOM}/img/shop/${t.id}-night.webp`,
    title: nl ? `${t.title} circuit poster of ${onSale('mug') ? 'mok' : 'hoesje'} met je naam` : `${t.title} circuit poster${onSale('mug') ? ', mug' : ''} or case with your name`,
    description: nl ? `${t.title} circuit (${km}) als poster, met of zonder lijst, of op een ${listSale({ mug: 'mok', bottle: 'drinkfles', tote: 'tas', case: 'hoesje' }, 'of')}. Naam en rondetijd gratis. Vanaf € ${FROM} incl. verzending.`
      : `${t.title} race track (${km}) as a poster, framed, or on a ${listSale({ mug: 'mug', bottle: 'bottle', tote: 'tote bag', case: 'phone case' }, 'or')}. Name and lap time free. From €${FROM} incl. shipping.`,
    schema: [{ '@type': 'Product', name: `${t.title} circuit poster`, sku: `gf-shop-${t.id}`, brand: { '@type': 'Brand', name: 'Goodfellas Simracing' },
      image: `${DOM}/img/shop/${t.id}-night.webp`, description: nl ? `Poster van het circuit van ${t.title} in ${country(X, t)}, op mat papier. Naam en rondetijd optioneel.` : `Poster of the ${t.title} circuit in ${country(X, t)}, printed on matte paper. Optional driver name and lap time.`,
      offers: { '@type': 'AggregateOffer', priceCurrency: 'EUR', lowPrice: String(Math.min(FROM, ...Object.values(SALE_PRODUCTS).map((p) => p.eur || FROM))), highPrice: String(Math.max(...Object.values(FRAMED_EUR))), offerCount: Object.keys(SIZES).length * Object.keys(FRAMES).length + Object.keys(SALE_PRODUCTS).length - 1, availability: 'https://schema.org/InStock' } }, faqLd(faq)],
    body: `${catNav(X, null)}
<div class="pr-prod">
<div class="pr-prev-wrap"><div class="pr-prev" id="pr-prev">${svg}</div><p class="pr-prev-note">${nl ? 'Live voorbeeld. Je ontwerp wordt gedrukt vanuit een scherp vectorbestand.' : 'Live preview. Your design is printed from a sharp vector file.'}</p></div>
<form class="pr-buy" id="pr-form" novalidate data-api="${API}">
<h1>${esc(t.title)} circuit poster</h1>
<p class="pr-price"><b id="pr-price">${X.eur(SIZES['50x70'].eur)}</b> <span class="muted">${X.incl}</span></p>
<fieldset class="pr-fs"><legend>${nl ? 'Product' : 'Product'}</legend><div class="pr-pts">${prods}</div></fieldset>
<fieldset class="pr-fs" id="pr-model" hidden><legend>${nl ? 'Telefoon' : 'Phone'}</legend><select name="model" class="pr-model">${models}</select></fieldset>
<fieldset class="pr-fs" id="pr-style"><legend>${nl ? 'Stijl' : 'Style'}</legend><div class="pr-sws">${styles}</div></fieldset>
<fieldset class="pr-fs" id="pr-size"><legend>${nl ? 'Maat' : 'Size'}</legend><div class="pr-szs">${sizes}</div></fieldset>
<fieldset class="pr-fs" id="pr-frame"><legend>${nl ? 'Lijst' : 'Frame'}</legend><div class="pr-sws pr-frs">${frames}</div></fieldset>
<fieldset class="pr-fs"><legend>${nl ? 'Maak hem van jou' : 'Make it yours'} <span class="muted">(${nl ? 'optioneel, gratis' : 'optional, free'})</span></legend>
<div class="pr-pers"><label>${nl ? 'Naam' : 'Driver name'}<input name="driver" maxlength="28" autocomplete="nickname" placeholder="${nl ? 'Je naam' : 'Your name'}"></label>
<label>${nl ? 'Rondetijd' : 'Lap time'}<input name="laptime" maxlength="12" inputmode="decimal" placeholder="1:35.432"></label>
<label>${nl ? 'Nummer' : 'Car no.'}<input name="car" maxlength="4" inputmode="numeric" placeholder="27"></label></div></fieldset>
<div class="pr-ship" id="pr-ship" hidden>
<fieldset class="pr-fs"><legend>${nl ? 'Verzendadres' : 'Shipping address'}</legend>
<div class="pr-addr">
<label>${nl ? 'Voornaam' : 'First name'}<input name="firstName" autocomplete="given-name" required></label>
<label>${nl ? 'Achternaam' : 'Last name'}<input name="lastName" autocomplete="family-name" required></label>
<label class="w2">${nl ? 'E-mail' : 'Email'}<input name="email" type="email" autocomplete="email" required></label>
<label class="w2">${nl ? 'Straat en huisnummer' : 'Street and number'}<input name="addressLine1" autocomplete="address-line1" required></label>
<label class="w2">${nl ? 'Toevoeging (optioneel)' : 'Apartment, suite (optional)'}<input name="addressLine2" autocomplete="address-line2"></label>
<label>Postcode<input name="postCode" autocomplete="postal-code" required></label>
<label>${nl ? 'Plaats' : 'City'}<input name="city" autocomplete="address-level2" required></label>
<label>${nl ? 'Land' : 'Country'}<select name="country" autocomplete="country" required>${countries}</select></label>
<label id="pr-state" hidden>${nl ? 'Staat / provincie' : 'State / province'}<input name="state" autocomplete="address-level1"></label>
</div></fieldset>
<p class="pr-legal">${nl ? `Je betaalt veilig via Mollie. Met je bestelling ga je akkoord met de <a href="${TERMS_URL.nl}" rel="noopener">verkoopvoorwaarden</a>. Je kunt je bestelling tot 14 dagen na ontvangst terugsturen, behalve als je naam, rondetijd of startnummer erop staat.` : `You pay securely via Mollie. By ordering you agree to the <a href="${TERMS_URL.en}" rel="noopener">shop terms</a>. You can return your order within 14 days after delivery, unless it carries your name, lap time or car number.`}</p>
<p class="pr-sum" id="pr-sum" aria-live="polite"></p>
</div>
<p class="pr-err" id="pr-err" role="alert" hidden></p>
${OPEN ? `<button class="btn btn--primary pr-go" id="pr-go" type="submit">${nl ? 'Verder naar verzending' : 'Continue to shipping'}</button>` : `<p class="pr-soon"><strong>${nl ? 'Bestellen kan over een paar dagen.' : 'Orders open in a few days.'}</strong> ${nl ? 'Ontwerp hem nu alvast; afrekenen volgt snel.' : 'Design yours now; checkout follows shortly.'}</p>`}
<ul class="pr-trust">${(nl ? ['Dicht bij huis gedrukt, binnen ongeveer een week bezorgd', 'Betaal met iDEAL, Bancontact, creditcard, Apple Pay of PayPal', 'Beschadigd aangekomen? We sturen gratis een nieuwe'] : ['Printed near you, delivered in about a week', 'Pay with iDEAL, card, Apple Pay, PayPal and more', 'Damaged on arrival? We replace it for free']).map((x) => `<li>${x}</li>`).join('')}</ul>
${guaranteeBlock(lang, existsSync(join(SRM, `src/assets/img/prints/legal-guarantee-${lang}.svg`)) ? NOTICE.gf[lang] : '')}${safetyBlock(lang, `${esc(t.title)} circuit print (gf-shop-${t.id})`)}
<script type="application/json" id="pr-data">${data}</script>
</form></div>
<section class="article pr-about">
<h2>${nl ? `Over het circuit van ${esc(t.title)}` : `About ${esc(t.title)}`}</h2>
<p>${about}</p>
<table class="pr-facts"><tbody>${facts.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>
<h2>${nl ? 'Welke stijl past bij jouw kamer?' : 'Which style fits your room?'}</h2>
<p>${nl ? '<strong>Night</strong> staat het mooist boven een donkere rig of gamebureau. <strong>Paper</strong> past bij lichte muren en een zwarte lijst. <strong>Kerb</strong> tekent de ronde als rood-witte kerb, de opvallendste keuze. <strong>Racing Green</strong> past bij hout en messing, voor een klassieke motorsportsfeer.'
  : '<strong>Night</strong> looks best above a dark rig or gaming desk. <strong>Paper</strong> suits light walls and a black frame. <strong>Kerb</strong> draws the lap as a red-and-white kerb, the boldest choice. <strong>Racing Green</strong> pairs with wood and brass for a classic motorsport feel.'}</p>
${faqHtml(X, faq)}
<h2>${nl ? 'Meer circuits' : 'More circuits'}</h2>
<div class="pr-grid pr-grid-4">${others.map((x) => thumb(X, x)).join('')}</div>
<p><a class="btn btn--ghost" href="${X.base}">${nl ? `Alle ${TRACKS.length} circuits` : `All ${TRACKS.length} circuits`}</a></p>
${upd(X)}
</section>${legalRow(lang, 'gf')}`,
  };
}

function thanks(lang) {
  const X = L[lang], nl = lang === 'nl';
  return {
    path: X.thanks, alt: L[other(lang)].thanks, crumb: nl ? 'Bedankt' : 'Thank you', parents: [[X.base, 'Shop']], noindex: true, script: true,
    title: nl ? 'Bedankt voor je bestelling | GoodFellas shop' : 'Thank you for your order | GoodFellas shop',
    description: nl ? 'Status van je bestelling in de GoodFellas shop.' : 'Status of your GoodFellas shop order.',
    body: `<div class="article"><h1>${nl ? 'Bedankt voor je bestelling' : 'Thank you for your order'}</h1>
<p class="lede" id="pr-status" data-api="${API}">${nl ? 'We controleren je betaling…' : 'Checking your payment…'}</p>
<p>${nl ? 'Je bestelling wordt dicht bij je adres gedrukt en gaat meestal binnen 2 tot 4 werkdagen op weg. Je krijgt een track-and-trace zodra het pakket onderweg is.' : 'Your order is printed near you and usually ships within 2 to 4 working days. You get a tracking link as soon as it ships.'}</p>
<p>${nl ? 'Je krijgt een mail met je bestelling en onze voorwaarden. Bewaar die: er staat ook in hoe je iets terugstuurt.' : 'You get an email with your order and our terms. Keep it: it also tells you how to return your order.'}</p>
<p>${nl ? 'Vragen? Mail naar' : 'Questions? Email'} <a href="mailto:info@simracingmatch.com">info@simracingmatch.com</a> ${nl ? 'en zet je bestelnummer erbij.' : 'with your order number.'}</p>
<p><a class="btn btn--primary" href="https://discord.gg/EbQUWEPvkb" rel="noopener">${nl ? 'Naar de Discord' : 'Join the Discord'}</a> <a class="btn btn--ghost" href="${X.base}">${nl ? 'Terug naar de shop' : 'Back to the shop'}</a></p>${legalRow(lang, 'gf')}</div>`,
  };
}

// Withdrawal function (art. 6:230oa BW): form → "Herroeping bevestigen" → confirmation by email from the srm-prints worker.
function withdraw(lang) {
  const X = L[lang], nl = lang === 'nl', P = { nl: '/shop/herroepen.html', en: '/en/shop/withdraw.html' };
  return {
    path: P[lang], alt: P[other(lang)], crumb: nl ? 'Herroepen' : 'Withdraw', parents: [[X.base, 'Shop']], noindex: true, script: true,
    ...withdrawMeta(lang), title: `${withdrawMeta(lang).title} | GoodFellas shop`,
    body: `<div class="article">${withdrawForm(lang, 'gf', API, 'btn btn--primary')}<p><a href="${TERMS_URL[lang]}#s1" rel="noopener">${nl ? 'Retouradres en alle voorwaarden' : 'Return address and all terms'}</a></p></div>`,
  };
}

// ---------- write ----------
const pages = [];
for (const lang of ['nl', 'en']) {
  pages.push([lang, hub(lang)], ...L[lang].cats.map((c, i) => [lang, catPage(lang, c, i)]), ...TRACKS.map((t) => [lang, trackPage(lang, t)]), [lang, thanks(lang)], [lang, withdraw(lang)]);
}
for (const [lang, p] of pages) {
  const f = join(GF, p.path.endsWith('/') ? p.path + 'index.html' : p.path);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, page(lang, p));
}

// Assets: thumbnails, product tiles, photos, fonts, CSS, client bundle.
const IMG = join(SRM, 'src/assets/img/prints');
mkdirSync(join(GF, 'img/shop/tiles'), { recursive: true });
for (const t of TRACKS) {
  copyFileSync(join(IMG, `${t.id}-night.webp`), join(GF, `img/shop/${t.id}-night.webp`));
  for (const k of ['mug', 'bottle', 'tote', 'case']) copyFileSync(join(IMG, `shop/${k}-${t.id}.webp`), join(GF, `img/shop/tiles/${k}-${t.id}.webp`));
}
for (const k of ['poster', 'framed']) copyFileSync(join(IMG, `shop/${k}-zandvoort.webp`), join(GF, `img/shop/tiles/${k}-zandvoort.webp`));
for (const k of ['mug', 'bottle', 'tote', 'case']) copyFileSync(join(IMG, `${k}-photo.webp`), join(GF, `img/shop/${k}-photo.webp`));
copyFileSync(join(IMG, 'hero.webp'), join(GF, 'img/shop/hero.webp'));
copyFileSync(join(SRM, 'src/assets/og/prints.png'), join(GF, 'img/shop/og-shop.png'));
mkdirSync(join(GF, 'shop/fonts'), { recursive: true });
for (const f of ['barlow-condensed-bold.woff2', 'barlow-condensed-medium.woff2', 'LICENSE-BarlowCondensed.txt']) copyFileSync(join(SRM, 'src/assets/fonts', f), join(GF, 'shop/fonts', f));
writeFileSync(join(GF, 'shop/shop.css'), readFileSync(join(SRM, 'scripts/gf-shop/shop.css'), 'utf8') + LEGAL_CSS + '\n');
for (const l of ['nl', 'en']) if (existsSync(join(IMG, `legal-guarantee-${l}.svg`))) copyFileSync(join(IMG, `legal-guarantee-${l}.svg`), join(GF, `img/shop/legal-guarantee-${l}.svg`));
execFileSync(join(SRM, 'worker/prints/node_modules/.bin/esbuild'), [join(SRM, 'scripts/gf-shop/client.js'), '--bundle', '--minify', '--format=esm', `--outfile=${join(GF, 'shop/shop.js')}`, '--log-level=warning']);

// Sitemap: indexable shop pages with NL/EN alternates.
const sm = join(GF, 'sitemap.xml');
let xml = readFileSync(sm, 'utf8').replace(/\s*<url>\s*<loc>https:\/\/www\.goodfellassimracing\.nl\/(?:en\/)?shop\/[\s\S]*?<\/url>/g, '');
const entries = pages.filter(([, p]) => !p.noindex).map(([lang, p]) => {
  const nlP = lang === 'nl' ? p.path : p.alt, enP = lang === 'en' ? p.path : p.alt;
  return `  <url>
    <loc>${DOM}${p.path}</loc>
    <xhtml:link rel="alternate" hreflang="nl" href="${DOM}${nlP}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${DOM}${enP}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${DOM}${nlP}"/>
    <lastmod>${DATE}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${p.path.endsWith('/') ? '0.8' : '0.6'}</priority>
  </url>`;
}).join('\n');
xml = xml.replace('</urlset>', entries + '\n</urlset>');
writeFileSync(sm, xml);
console.log(`GF shop: ${pages.length} pages written to ${GF}`);
