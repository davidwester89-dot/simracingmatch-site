// Track prints shop (/prints/): circuit posters printed on demand by Gelato and shipped by them.
// Checkout runs on the srm-prints worker (worker/prints): Mollie payment → Gelato order, no manual step.
import { readFileSync } from 'node:fs';
import { SITE, esc, ORG, fmtDate } from './layout.mjs';
import { STYLES, SIZES, FRAMES, FRAMED_EUR, PRODUCTS, CASE_MODELS, COUNTRIES, NEEDS_STATE, toSVG } from './lib/poster.js';
import { NOTES } from './data/track-notes.mjs';

export const PRINTS_DATE = '2026-12-21';
export const PRINTS_API = 'https://srm-prints.matchteller.workers.dev';
// false until the srm-prints worker has its Mollie and Gelato keys: the page shows the preview, but no checkout.
export const SHOP_OPEN = false;
const TRACKS = JSON.parse(readFileSync(new URL('./data/tracks.json', import.meta.url), 'utf8'));
const FROM = Math.min(...Object.values(SIZES).map((s) => s.eur));
const UPD = `<p class="muted pr-upd">Updated <time datetime="${PRINTS_DATE}">${fmtDate(PRINTS_DATE)}</time></p>`;
const eur = (n) => '€' + n.toFixed(2);
const km = (t) => (t.length_m ? (t.length_m / 1000).toFixed(3) + ' km' : '');
const img = (t, style = 'night') => `/img/prints/${t.id}-${style}.webp`;

const thumb = (t, style = 'night') => `<a class="pr-card" href="/prints/${t.id}/" data-cta="prints_card"><img src="${img(t, style)}" alt="${esc(t.title)} circuit poster, ${STYLES[style].label} style" width="300" height="420" loading="lazy" decoding="async"><span class="pr-card-t">${esc(t.title)}</span><span class="pr-card-s">${esc(t.country)} · from ${eur(FROM)}</span></a>`;

const SHIP_FAQ = [
  ['How long does delivery take?', 'Each poster is printed to order at a print partner close to you, usually within 2 to 4 working days, and then shipped. In most of Europe, the UK and North America it arrives within about a week.'],
  ['Is shipping included?', `Yes. The price you see is the price you pay, including VAT and shipping to the ${Object.keys(COUNTRIES).length} countries we deliver to.`],
  ['What paper do you print on?', 'Thick matte poster paper (around 200 gsm) with a soft, non-reflective finish. It is printed in high resolution from a vector file, so lines and text stay razor sharp at every size.'],
  ['Can I order it framed?', `Yes. Choose a black, white or oak wooden frame with a shatterproof plexiglass front and it arrives ready to hang: ${Object.entries(FRAMED_EUR).map(([k, v]) => `${SIZES[k].label} ${eur(v)}`).join(', ')}, including shipping. Without a frame you get the print only, in a standard frame size.`],
  ['Is the design also on a tote bag or phone case?', `Yes. Pick <strong>Tote bag</strong> for a black cotton tote with the circuit in white (${'€'}${PRODUCTS.tote.eur}), or <strong>Phone case</strong> for a tough glossy case for ${Object.keys(CASE_MODELS).length} iPhone and Galaxy models (${'€'}${PRODUCTS.case.eur}). Both include shipping and can carry your name and lap time.`],
  ['Can I add my name and lap time?', 'Yes, for free. Add your driver name, your personal best lap time and your car number, and they are printed under the circuit name. Personalised posters are made just for you, so they cannot be returned unless they arrive damaged.'],
  ['What if my poster arrives damaged?', `Email <a href="mailto:${SITE.email}">${SITE.email}</a> with a photo within 14 days and we send a new one at no cost.`],
];
const faqSchema = (faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });
const faqHtml = (faq) => `<h2>Questions</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}`;

const FONT_CSS = `<style>@font-face{font-family:'Barlow Condensed';font-weight:700;font-display:swap;src:url(/fonts/barlow-condensed-bold.woff2) format('woff2')}@font-face{font-family:'Barlow Condensed';font-weight:500;font-display:swap;src:url(/fonts/barlow-condensed-medium.woff2) format('woff2')}</style>`;

// ---------- hub ----------
export const printsHub = () => {
  const path = '/prints/';
  const faq = [
    ['What are SimracingMatch track prints?', `Minimalist posters of ${TRACKS.length} famous racing circuits, drawn from real track geometry. Choose a style and size, add your name and lap time if you like, and we print it for you.`],
    ...SHIP_FAQ,
  ];
  return {
    path, title: 'Racing circuit posters, personalised | SimracingMatch', h1: 'Track prints', crumb: 'Track prints', og: 'prints', lastmod: PRINTS_DATE,
    description: `Minimalist race track posters of ${TRACKS.length} circuits. Add your name and lap time for free. From ${eur(FROM)}, shipping included.`,
    schema: [
      { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Track prints', url: SITE.domain + path, publisher: ORG,
        mainEntity: { '@type': 'ItemList', itemListElement: TRACKS.map((t, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE.domain}/prints/${t.id}/`, name: `${t.title} circuit poster` })) } },
      faqSchema(faq),
    ],
    body: `${FONT_CSS}<section class="pr-hero"><div><p class="pr-kicker">SimracingMatch prints</p><h1>Your favourite circuit, on your wall</h1>
<p class="lead">Minimalist posters of ${TRACKS.length} racing circuits, drawn from real track data. Add your driver name and personal best lap for free. Printed near you and shipped to your door.</p>
<p class="pr-usp"><span>From ${eur(FROM)}</span><span>Shipping included</span><span>Name + lap time free</span></p>
<p><a class="btn lg" href="#circuits" data-cta="prints_hero">Choose your circuit</a></p></div>
<img class="pr-hero-img" src="/img/prints/hero.webp" alt="Three framed circuit posters on a wall: Spa-Francorchamps, Suzuka and Zandvoort" width="640" height="448"></section>
<h2 id="circuits">All circuits</h2>
<div class="pr-grid">${TRACKS.map((t) => thumb(t)).join('')}</div>
<h2>Four styles, three sizes</h2>
<p>Every circuit comes in four styles: <strong>Night</strong> (white line on near-black), <strong>Paper</strong> (black on warm white), <strong>Kerb</strong> (red-and-white kerb line) and <strong>Racing Green</strong> (cream on deep green). Sizes are ${Object.values(SIZES).map((s) => `${s.label} (${eur(s.eur)})`).join(', ')}, all including shipping. Every size is also available ready to hang in a black, white or oak frame, from ${eur(FRAMED_EUR['30x40'])}.</p>
<h2>Made for sim racers</h2>
<p>Most of these tracks are the ones you lap every week in your sim. Put the circuit where you set your best time above your rig, with your driver name and lap time printed under it. It also makes an easy gift: see our <a href="/blog/gifts-for-sim-racers/">gift guide for sim racers</a>. Not sure which circuit, style or size to pick? Read our <a href="/blog/race-track-posters/">guide to race track posters</a>.</p>
${faqHtml(faq)}${UPD}`,
  };
};

// ---------- product pages ----------
const optStyle = (t) => Object.entries(STYLES).map(([k, s], i) => `<label class="pr-sw"><input type="radio" name="style" value="${k}"${i === 0 ? ' checked' : ''}><span class="pr-sw-c" style="background:${s.bg};border-color:${s.line}"><i style="background:${s.line}"></i></span><span>${s.label}</span></label>`).join('');
const optSize = () => Object.entries(SIZES).map(([k, s], i) => `<label class="pr-sz" data-size="${k}"><input type="radio" name="size" value="${k}"${i === 1 ? ' checked' : ''}><span><b>${s.label}</b><small>${s.in}</small></span><span class="pr-sz-p">${eur(s.eur)}</span></label>`).join('');
const optFrame = () => Object.entries(FRAMES).map(([k, f], i) => `<label class="pr-sw pr-fr"><input type="radio" name="frame" value="${k}"${i === 0 ? ' checked' : ''}><span class="pr-sw-c pr-fr-${k}"${f.color ? ` style="border-color:${f.color}"` : ''}><i></i></span><span>${f.label}</span></label>`).join('');
const optProduct = () => Object.entries(PRODUCTS).map(([k, p], i) => `<label class="pr-pt"><input type="radio" name="product" value="${k}"${i === 0 ? ' checked' : ''}><span>${p.label}</span></label>`).join('');
const modelOpts = () => `<option value="">Choose your phone…</option>` + Object.entries(CASE_MODELS).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('');
const countryOpts = () => `<option value="">Choose…</option>` + Object.entries(COUNTRIES).sort((a, b) => a[1].localeCompare(b[1])).map(([c, n]) => `<option value="${c}">${esc(n)}</option>`).join('');

const productPage = (t, i) => {
  const path = `/prints/${t.id}/`;
  const [about, corners] = NOTES[t.id] || [`${t.title} in ${t.country} is a circuit many sim racers know by heart.`, []];
  const facts = [
    ['Location', `${t.location}, ${t.country}`],
    t.length_m && ['Lap length', km(t)],
    t.opened && ['Opened', String(t.opened)],
    t.altitude_m != null && ['Altitude', `${t.altitude_m} m`],
    ['Coordinates', `${t.lat.toFixed(4)}, ${t.lon.toFixed(4)}`],
  ].filter(Boolean);
  const others = TRACKS.filter((x) => x.id !== t.id && (x.country === t.country)).concat(TRACKS.filter((x) => x.id !== t.id && x.country !== t.country)).slice(0, 4);
  const faq = [
    [`What does the ${t.title} poster show?`, `The outline of the ${t.title} circuit (${km(t)}), drawn from real track coordinates, with the start/finish marked by a dot. Under it: ${esc(t.title.toUpperCase())}, the coordinates and the lap length${t.opened ? `, and the year the circuit opened (${t.opened})` : ''}.`],
    ...SHIP_FAQ.slice(0, 5),
  ];
  const svg = toSVG(t, { size: '50x70', style: 'night' });
  const data = JSON.stringify({ id: t.id, title: t.title, country: t.country, opened: t.opened, length_m: t.length_m, lat: t.lat, lon: t.lon, w: t.w, h: t.h, pts: t.pts }).replace(/</g, '\\u003c');
  return {
    path, title: `${t.title} circuit poster, personalised`, h1: `${t.title} circuit poster`, crumb: t.title, parents: [['/prints/', 'Track prints']],
    og: `prints/${t.id}`, lastmod: PRINTS_DATE, ogType: 'product',
    description: `Minimalist ${t.title} race track poster (${km(t)}). Four styles, three sizes, optional frame, free name and lap time. From ${eur(FROM)} incl. shipping.`,
    scripts: ['/js/prints.js'],
    schema: [
      { '@context': 'https://schema.org', '@type': 'Product', name: `${t.title} circuit poster`, sku: `srm-print-${t.id}`, brand: { '@type': 'Brand', name: SITE.name },
        image: Object.keys(STYLES).map((s) => SITE.domain + img(t, s)), description: `Minimalist poster of the ${t.title} circuit in ${t.country}, printed on matte paper. Optional driver name and lap time.`,
        offers: { '@type': 'AggregateOffer', priceCurrency: 'EUR', lowPrice: FROM.toFixed(2), highPrice: Math.max(...Object.values(FRAMED_EUR)).toFixed(2), offerCount: Object.keys(SIZES).length * Object.keys(FRAMES).length, availability: 'https://schema.org/InStock',
          shippingDetails: { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'EUR' } } } },
      faqSchema(faq),
    ],
    body: `${FONT_CSS}<div class="pr-prod">
<div class="pr-prev-wrap"><div class="pr-prev" id="pr-prev">${svg}</div><p class="pr-prev-note muted">Live preview. Your poster is printed from a sharp vector file.</p></div>
<form class="pr-buy" id="pr-form" novalidate data-api="${PRINTS_API}" data-track="${t.id}">
<h1>${esc(t.title)} circuit poster</h1>
<p class="pr-price"><b id="pr-price">${eur(SIZES['50x70'].eur)}</b> <span class="muted">incl. VAT and shipping</span></p>
<fieldset class="pr-fs"><legend>Product</legend><div class="pr-pts">${optProduct()}</div></fieldset>
<fieldset class="pr-fs" id="pr-model" hidden><legend>Phone</legend><select name="model" class="pr-model">${modelOpts()}</select></fieldset>
<fieldset class="pr-fs" id="pr-style"><legend>Style</legend><div class="pr-sws">${optStyle(t)}</div></fieldset>
<fieldset class="pr-fs" id="pr-size"><legend>Size</legend><div class="pr-szs">${optSize()}</div></fieldset>
<fieldset class="pr-fs" id="pr-frame"><legend>Frame</legend><div class="pr-sws pr-frs">${optFrame()}</div></fieldset>
<fieldset class="pr-fs"><legend>Make it yours <span class="muted">(optional, free)</span></legend>
<div class="pr-pers"><label>Driver name<input name="driver" maxlength="28" autocomplete="nickname" placeholder="Your name"></label>
<label>Lap time<input name="laptime" maxlength="12" inputmode="decimal" placeholder="2:17.432"></label>
<label>Car no.<input name="car" maxlength="4" inputmode="numeric" placeholder="27"></label></div></fieldset>
<div class="pr-ship" id="pr-ship" hidden>
<fieldset class="pr-fs"><legend>Shipping address</legend>
<div class="pr-addr">
<label>First name<input name="firstName" autocomplete="given-name" required></label>
<label>Last name<input name="lastName" autocomplete="family-name" required></label>
<label class="w2">Email<input name="email" type="email" autocomplete="email" required></label>
<label class="w2">Street and number<input name="addressLine1" autocomplete="address-line1" required></label>
<label class="w2">Apartment, suite (optional)<input name="addressLine2" autocomplete="address-line2"></label>
<label>Postcode<input name="postCode" autocomplete="postal-code" required></label>
<label>City<input name="city" autocomplete="address-level2" required></label>
<label>Country<select name="country" autocomplete="country" required>${countryOpts()}</select></label>
<label id="pr-state" hidden>State / province<input name="state" autocomplete="address-level1"></label>
</div></fieldset>
<p class="pr-legal muted">By ordering you agree to our <a href="/prints/terms/">shop terms</a>. Personalised posters are made for you and cannot be returned.</p>
</div>
<p class="pr-err" id="pr-err" role="alert" hidden></p>
${SHOP_OPEN ? '<button class="btn lg pr-go" id="pr-go" type="submit" data-cta="prints_buy">Continue to shipping</button>' : '<p class="pr-soon"><strong>Orders open in a few days.</strong> Design your poster now; checkout follows shortly.</p>'}
<ul class="pr-trust"><li>Printed near you, shipped in about a week</li><li>Pay with iDEAL, card, Apple Pay, PayPal and more</li><li>Damaged on arrival? We replace it for free</li></ul>
<script type="application/json" id="pr-data">${data}</script>
</form></div>
<section class="prose pr-about">
<h2>About ${esc(t.title)}</h2>
<p>${esc(about)}${corners.length ? ` On the poster you can trace ${corners.map(esc).join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : ''}</p>
<table class="pr-facts"><tbody>${facts.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>
<h2>Which style fits your room?</h2>
<p><strong>Night</strong> looks best above a dark rig or gaming desk. <strong>Paper</strong> suits light walls and a black frame. <strong>Kerb</strong> draws the lap as a red-and-white kerb, the boldest choice. <strong>Racing Green</strong> pairs with wood and brass for a classic motorsport feel.</p>
${faqHtml(faq)}
<h2>More circuits</h2>
<div class="pr-grid pr-grid-4">${others.map((x) => thumb(x)).join('')}</div>
<p><a class="btn ghost" href="/prints/">All ${TRACKS.length} circuits</a></p>
${UPD}</section>`,
  };
};

export const printsThanks = {
  path: '/prints/thank-you/', title: 'Thank you for your order | SimracingMatch', h1: 'Thank you', crumb: 'Thank you', parents: [['/prints/', 'Track prints']], noindex: true, og: 'prints',
  description: 'Order status for your SimracingMatch print.',
  scripts: ['/js/prints-thanks.js'],
  body: `<article class="prose pr-thanks" data-api="${PRINTS_API}"><h1>Thank you!</h1><p class="lead" id="pr-status">Checking your payment…</p>
<p>Your poster is printed to order near you and usually ships within 2 to 4 working days. The print partner emails you a tracking link as soon as it ships.</p>
<p>Questions? Email <a href="mailto:${SITE.email}">${SITE.email}</a> with your order number.</p>
<p><a class="btn ghost" href="/prints/">Back to all circuits</a></p></article>`,
};

export const printsTerms = {
  path: '/prints/terms/', title: 'Shop terms for track prints | SimracingMatch', h1: 'Shop terms', crumb: 'Shop terms', parents: [['/prints/', 'Track prints']], og: 'prints', lastmod: PRINTS_DATE,
  description: 'Terms for ordering SimracingMatch track prints and GoodFellas merch: prices, delivery, withdrawal, damage and contact.',
  body: `<article class="prose"><h1>Shop terms</h1>
<p class="muted">Updated <time datetime="${PRINTS_DATE}">${fmtDate(PRINTS_DATE)}</time></p>
<h2>Seller</h2><p>Track prints, tote bags, phone cases and the GoodFellas Simracing team merch on goodfellassimracing.nl are sold by Matchcheck (sole proprietorship, trading as SimracingMatch), Spoorstraat 17, 1815 BG Alkmaar, the Netherlands. Chamber of Commerce (KvK) 42213411. Email <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
<h2>Prices and payment</h2><p>All prices are in euros and include VAT and shipping. You pay in advance through Mollie (iDEAL, card, Apple Pay, PayPal and other methods). Your order is final once the payment succeeds.</p>
<h2>Production and delivery</h2><p>Each item is printed to order by our print partner at a location close to the delivery address and shipped directly to you. Printing usually takes 2 to 4 working days; delivery time depends on the country. You receive a tracking link by email when it ships. We deliver to the countries listed in the checkout.</p>
<h2>Right of withdrawal</h2><p>Items <strong>without</strong> personalisation, including tote bags, phone cases and GoodFellas T-shirts and sweaters, can be returned within 14 days after delivery without giving a reason. Tell us by email within those 14 days and send the item back unworn and undamaged within 14 days after that; return shipping is at your own cost. We refund the purchase price within 14 days after we receive it.</p>
<p>Posters <strong>with</strong> a driver name, lap time or car number are made to your specification and are excluded from the right of withdrawal (EU Directive 2011/83/EU, article 16(c)).</p>
<h2>Damage and print errors</h2><p>If your order arrives damaged or with a print error, email a photo within 14 days of delivery. We send a replacement at no cost, or refund you if you prefer.</p>
<h2>Track data</h2><p>Track outlines are drawn from open geodata and simplified for print. Circuit and place names are used only to describe the location shown. SimracingMatch is not affiliated with any circuit, series or team.</p>
<h2>Privacy</h2><p>We use your name, address and email only to make and deliver your order; they are shared with the payment provider (Mollie) and the print partner (Gelato). See our <a href="/privacy/">privacy policy</a>.</p>
<h2>Complaints</h2><p>Email <a href="mailto:${SITE.email}">${SITE.email}</a>. We reply within 3 working days. Dutch law applies; as a consumer you keep the protection of the law of your own country.</p></article>`,
};

export const printsPages = () => [printsHub(), ...TRACKS.map(productPage), printsThanks, printsTerms];
export const PRINT_TRACKS = TRACKS;
