// Wheel base cluster (SMM-01 #1-#3): /wheel-bases/compare/, /wheel-bases/direct-drive-vs-belt/, /wheel-bases/how-much-torque/.
// Rules (SC/MM 20-10): Nm and price per model only from the manufacturer's own product page, with link + check date.
// No estimates: a value we cannot read on the page stays 'unknown'. 'Price per Nm' is a plain sum (price / Nm), never a verdict.
// Order: price per Nm, low to high. Never commission or partner status. Partner links only via src/lib/partnerlinks.js.
import { SITE, esc, ORG, AUTHOR, fmtDate, MATCH_CTA, MATCH_LIVE } from './layout.mjs';
import { AUTEUR } from './auteurs.mjs';
import { PARTNERLINKS, knop, mozaEuProductExit, productExitAnchor, bTekstlink } from './lib/partnerlinks.js';

/** Expected push/go-live date: every date field (visible, JSON-LD, sitemap). */
export const WB_DATE = '2026-10-30';
/** Push date of Moza vs Fanatec (SEO wk45) and of the compare page, which links to it. */
export const MVF_DATE = '2026-11-03';
/** Day we re-read the Moza and Fanatec product pages for Moza vs Fanatec (same regular prices and torque as on WB_CHECKED). */
export const MVF_CHECKED = '2026-11-02';
/** Push date of the blog post /blog/load-cell-pedals/; Moza vs Fanatec links to it in its body since then (L7). */
export const LCP_DATE = '2026-11-05';
/** Push date of the live setup match: pages whose match link text changed with it carry this as dateModified (L7). */
export const MATCH_DATE = '2026-11-05';
// AEO + CRO Golf 3 (2-12-2026): direct answer under the H1, CTA and FAQ (FAQPage) on how-much-torque and moza-vs-fanatec.
// Chosen on content (search intent + money pages; no GSC export available), not on commission. Only these two pages lift.
export const G3_DATE = '2026-12-02';
/** Push date of the Moza GoAffPro ref update on /wheel-bases/compare/ (L7). */
export const MOZA_REF_DATE = '2026-11-06';
/** L7 push date of neutral Moza links on /wheel-bases/compare/. */
export const MOZA_EU_EXIT_DATE = '2026-11-11';
/** L7 push date of / for neutral quiz exits and removal of the quiz partner note. */
export const HOME_DATE = '2026-12-28'; // 28-12: shop block without mug and bottle; redesign 27-12: new home (was 20-12 hub link /wheel-bases/)
// Partners first (Dave 2-12-2026): partner stores first in store lists, with the tag Partner. The match and the table order
// (price per Nm) stay as they are. Body change on /, /wheel-bases/compare/ and /disclaimer/.
export const DR_DATE = '2026-12-02';
/** Spelling check 3-12-2026: brand no longer doubled in the compare table (Simucube). L7. */
export const SPELL_DATE = '2026-12-03';
export const NEXT_DATE = '2026-12-06';
/** Taalronde 20-12: two wording fixes ('marked PC only' on compare, 'the highest of the two brands' on Moza vs Fanatec). L7. */
export const TAAL20_DATE = '2026-12-20'; // next-step box (rig configurator, gift guide, comparisons) on compare, torque, Moza vs Fanatec
/** SEO round 20-12 (Dave 20-12): hub /wheel-bases/, FAQ on compare and direct drive vs belt, Moza PS5 launch (10-12) in the text, titles 2027. L7. */
export const SEO20_DATE = '2026-12-20';
export const TAAL21_DATE = '2026-12-21'; // hub: 'In our table those are A, B and C' (was 'that is A, B, C')
/** Night run 26-12: Moza vs Fanatec answers 'fanatec wheel on moza base' and 'is moza or fanatec better' (GSC pos 6-10, no answer on the page). L7. */
export const MIX26_DATE = '2026-12-26';
export const TAAL28_DATE = '2026-12-28'; // compare FAQ: brand name no longer doubled ('Simucube Simucube 3 Ultimate')
/** Moza PS5 line-up, on sale 10-12-2026 (mozaracing.com news, read 20-12). Not in BASES until the next full price check of the EU store. */
export const MOZA_PS5 = { r16s: 699, r16sNm: 18, r16sSim: 799, r5s: 499, r5sNm: 6, date: '10 December 2026', url: 'https://mozaracing.com/blogs/news/moza-playstation-officially-licensed-direct-drive-lineup' };
export const PTAG = '<span class="ptag">Partner<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 10.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
/** Day we read every price and spec on the manufacturer pages. */
export const WB_CHECKED = '2026-10-28';

const eur = (n) => '€' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const perNm = (b) => (b.price == null ? null : b.price / b.nm);

/**
 * Direct drive wheel bases sold on the makers' own EU stores, read on WB_CHECKED.
 * price = the store's regular price incl. VAT as shown; Sale prices are not listed: none of the stores showed an end date (L4).
 * torque = the maker's own wording, because 'peak', 'holding', 'sustained' and 'constant' are not the same thing.
 */
export const BASES = [
  { brand: 'Moza', model: 'R9 V3', nm: 9, torque: '9 Nm peak torque', platforms: ['PC'], price: 399, url: 'https://eu.mozaracing.com/products/r9-wheelbase' },
  { brand: 'Moza', model: 'R12 V2', nm: 12, torque: '12 Nm peak torque', platforms: ['PC'], price: 529, url: 'https://eu.mozaracing.com/products/r12-wheelbase' },
  { brand: 'Moza', model: 'R16 Ultra', nm: 16, torque: '16 Nm sustained', platforms: ['PC', 'Xbox'], note: 'Xbox only with the Moza ESX wheel', price: 549, url: 'https://eu.mozaracing.com/products/r16-ultra' },
  { brand: 'Moza', model: 'R21 Ultra', nm: 21, torque: '21 Nm sustained', platforms: ['PC'], price: 799, url: 'https://eu.mozaracing.com/products/r21-ultra' },
  { brand: 'Moza', model: 'R25 Ultra', nm: 25, torque: '25 Nm sustained', platforms: ['PC'], price: 999, url: 'https://eu.mozaracing.com/products/r25-ultra' },
  { brand: 'Fanatec', model: 'CSL DD (5 Nm)', nm: 5, torque: '5 Nm peak torque (8 Nm with the Boost Kit 180, sold separately)', platforms: ['PC', 'Xbox'], note: 'Xbox only with a Fanatec Xbox-licensed wheel', price: 329.95, url: 'https://www.fanatec.com/eu/en/p/wheel-bases/csl_dd_qr2l_90_eu/csl-dd-qr2l-5-nm-eu' },
  { brand: 'Fanatec', model: 'CSL DD (8 Nm)', nm: 8, torque: '8 Nm peak torque (Boost Kit 180 included)', platforms: ['PC', 'Xbox'], note: 'Xbox only with a Fanatec Xbox-licensed wheel', price: 429.95, url: 'https://www.fanatec.com/eu/en/p/wheel-bases/csl_dd_qr2l_180_eu/csl-dd-qr2l-8-nm-eu' },
  { brand: 'Fanatec', model: 'Gran Turismo DD Pro Wheel Base (8 Nm)', nm: 8, torque: '8 Nm peak torque (Boost Kit 180 included)', platforms: ['PC', 'PlayStation'], price: 499.95, url: 'https://www.fanatec.com/eu/en/p/wheel-bases/crd-9020006-eu/gran-turismo-dd-pro-wheel-base-qr2-eu' },
  { brand: 'Fanatec', model: 'ClubSport DD (15 Nm)', nm: 15, torque: '15 Nm holding torque', platforms: ['PC', 'Xbox'], note: 'Xbox only with a Fanatec Xbox-licensed wheel', price: 599.95, url: 'https://www.fanatec.com/eu/en/p/wheel-bases/cs_dd_eu/clubsport-dd-eu' },
  { brand: 'Fanatec', model: 'ClubSport DD+ (18 Nm)', nm: 18, torque: '18 Nm holding torque', platforms: ['PC', 'PlayStation'], price: 799.95, url: 'https://www.fanatec.com/eu/en/p/wheel-bases/cs_dd+_eu/clubsport-dd-plus-eu' },
  { brand: 'Fanatec', model: 'Podium DD (25 Nm)', nm: 25, torque: '25 Nm holding torque (33 Nm peak overshoot)', platforms: ['PC', 'Xbox'], note: 'Xbox only with a Fanatec Xbox-licensed wheel', price: 1099.95, url: 'https://www.fanatec.com/eu/en/p/wheel-bases/crd-9020022-eu/podium-dd-eu' },
  { brand: 'Simucube', model: 'Simucube 2 Sport', nm: 17, torque: '17 Nm max torque', platforms: ['PC'], price: 989.78, url: 'https://simucube.com/products/simucube-2-sport' },
  { brand: 'Simucube', model: 'Simucube 2 Pro', nm: 25, torque: '25 Nm max torque', platforms: ['PC'], price: 1298.33, url: 'https://simucube.com/products/simucube-2-pro' },
  { brand: 'Simucube', model: 'Simucube 3 Sport', nm: 15, torque: '15 Nm max torque', platforms: ['PC'], note: 'needs a Simucube Link Hub, sold separately', price: 1257.19, url: 'https://simucube.com/products/simucube-3-sport' },
  { brand: 'Simucube', model: 'Simucube 3 Pro', nm: 25, torque: '25 Nm max torque', platforms: ['PC'], note: 'needs a Simucube Link Hub, sold separately', price: 1499.19, url: 'https://simucube.com/products/simucube-3-pro' },
  { brand: 'Simucube', model: 'Simucube 3 Ultimate', nm: 35, torque: '35 Nm max torque', platforms: ['PC'], note: 'needs a Simucube Link Hub, sold separately', price: 3241.59, url: 'https://simucube.com/products/simucube-3-ultimate' },
  { brand: 'Asetek Racing', model: 'Initium Direct Drive Wheelbase', nm: 5.5, torque: '5.5 Nm max torque (8 Nm with the Initium Wheelbase Boost Kit, sold separately)', platforms: ['PC'], price: 354.87, exVat: 293.28, url: 'https://www.asetek.com/simsports/product/initium-direct-drive-wheelbase-eu/' },
  { brand: 'Asetek Racing', model: 'Initium DD10', nm: 10, torque: '10 Nm (14 Nm with the Asetek Racing Wheelbase Boost Kit, sold separately)', platforms: ['PC', 'Xbox'], note: 'Xbox only with an Asetek Racing Xbox-compatible wheel', price: 507.39, exVat: 419.33, url: 'https://www.asetek.com/simsports/product/asetek-racing-dd10-eu/' },
  { brand: 'Asetek Racing', model: 'La Prima Direct Drive Wheelbase', nm: 12, torque: '12 Nm peak/holding', platforms: ['PC'], price: 761.59, exVat: 629.41, url: 'https://www.asetek.com/simsports/product/la-prima-direct-drive-wheelbase-12nm/' },
  { brand: 'Asetek Racing', model: 'Forte Direct Drive Wheelbase', nm: 18, torque: '18 Nm peak/holding', platforms: ['PC'], price: 964.95, exVat: 797.48, url: 'https://www.asetek.com/simsports/product/forte-direct-drive-wheelbase-18nm/' },
  { brand: 'Asetek Racing', model: 'Invicta Direct Drive Wheelbase', nm: 27, torque: '27 Nm peak/holding', platforms: ['PC'], price: 1422.51, exVat: 1175.63, url: 'https://www.asetek.com/simsports/product/invicta-direct-drive-wheelbase-27nm/' },
  { brand: 'Logitech G', model: 'RS50 Base (PC)', nm: 8, torque: 'up to 8 Nm peak torque', platforms: ['PC', 'Xbox'], note: 'Xbox only with a Logitech G Xbox-compatible wheel, such as the RS Wheel Hub for Xbox', price: 299.99, url: 'https://www.logitechg.com/en-eu/shop/p/rs50-base' },
  { brand: 'Logitech G', model: 'RS50 Base (PS/PC)', nm: 8, torque: 'up to 8 Nm peak torque', platforms: ['PC', 'PlayStation', 'Xbox'], note: 'Xbox only with a Logitech G Xbox-compatible wheel, such as the RS Wheel Hub for Xbox', price: 399.99, url: 'https://www.logitechg.com/en-eu/shop/p/rs50-base' },
  { brand: 'Logitech G', model: 'PRO DD11 Wheel Base (PC)', nm: 11, torque: '11 Nm', platforms: ['PC', 'Xbox'], note: 'Xbox only with a Logitech G Xbox-compatible wheel, such as the RS Wheel Hub for Xbox', price: 649.99, url: 'https://www.logitechg.com/en-eu/shop/p/pro-dd11-base' },
  { brand: 'Logitech G', model: 'PRO DD11 Wheel Base (PS/PC)', nm: 11, torque: '11 Nm', platforms: ['PC', 'PlayStation', 'Xbox'], note: 'Xbox only with a Logitech G Xbox-compatible wheel, such as the RS Wheel Hub for Xbox', price: 699.99, url: 'https://www.logitechg.com/en-eu/shop/p/pro-dd11-base' },
  { brand: 'Thrustmaster', model: 'T818 Black Edition', nm: 10, torque: '10 N·m constant torque', platforms: ['PC'], price: 599.99, url: 'https://shop.thrustmaster.com/en_eu/t818-black-edition.html' },
  { brand: 'Thrustmaster', model: 'T598 Servo Base', nm: 5, torque: '5 Nm constant torque, overshoot of +100%', platforms: ['PC', 'PlayStation'], price: 399.99, url: 'https://shop.thrustmaster.com/en_eu/t598-eu-servo-base-playstation-pc.html' },
];

/** Price per Nm low → high; bases without a clear price last (alphabetical). Commission is not an input. */
export const sortedBases = () => [...BASES].sort((a, b) => {
  const x = perNm(a), y = perNm(b);
  if (x == null && y == null) return (a.brand + a.model).localeCompare(b.brand + b.model);
  if (x == null) return 1; if (y == null) return -1;
  return x - y;
});

/** Store links for the button block, alphabetical. Partner links (PXN, Sim-Lab) only via PARTNERLINKS; order never depends on it. */
const STORES = [
  ['asetek', 'Asetek Racing', 'https://www.asetek.com/simsports/product-category/wheelbases/'],
  ['fanatec', 'Fanatec', 'https://www.fanatec.com/eu/en/c/wheel-bases'],
  ['logitech-g', 'Logitech G', 'https://www.logitechg.com/en-eu/shop/c/racing-wheels-pedals'],
  ['moza', 'Moza Racing', 'https://eu.mozaracing.com/'],
  ['pxn', 'PXN', PARTNERLINKS.pxn],
  ['simlab', 'Sim-Lab', PARTNERLINKS.simlab],
  ['simucube', 'Simucube', 'https://simucube.com/'],
  ['thrustmaster', 'Thrustmaster', 'https://shop.thrustmaster.com/en_eu/products-steering-wheels/plateform.html'],
];

const STORES_PEERST = [...STORES.filter(([, , h]) => Object.values(PARTNERLINKS).includes(h)), ...STORES.filter(([, , h]) => !Object.values(PARTNERLINKS).includes(h))];
const g3FaqHtml = (faq) => `<h2>FAQ</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}`;
const g3FaqSchema = (faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });
// Next-step box (6-12): internal links to the rig configurator, gift guide and buying comparisons.
const nextStep = (links) => `<p class="post-cta">${links.map(([h, t], n) => `<a href="${h}"${n === 0 ? ' class="btn"' : ''} data-cta="next_step">${esc(t)}</a>`).join('')}</p>`;
const page = ({ path, title, h1, crumb, description, keyword, body, scripts, faq, next, published = WB_DATE, updated = WB_DATE, checked = WB_CHECKED, updatedLine = updated !== published }) => ({
  path, title, h1, crumb, description, og: 'home', ogType: 'article', lastmod: updated,
  article: { date: published, updated },
  parents: [['/wheel-bases/', 'Wheel bases']].filter(([h]) => h !== path),
  hreflangNl: '', scripts,
  schema: [{ '@context': 'https://schema.org', '@type': 'Article', headline: h1, description, datePublished: published, dateModified: updated, author: AUTHOR, publisher: ORG, mainEntityOfPage: SITE.domain + path, inLanguage: 'en', keywords: keyword }, ...(faq ? [g3FaqSchema(faq)] : [])],
  body: `<article class="article-body prose"><header class="article-head"><p class="meta"><span class="kicker">Wheel bases</span><time datetime="${updated}">${fmtDate(updated)}</time></p><h1>${esc(h1)}</h1>
<p class="src author">By ${AUTEUR} · Published ${fmtDate(published)}${updatedLine ? ` · Updated ${fmtDate(updated)}` : ''} · Prices and specs checked on the manufacturers’ pages on ${fmtDate(checked)}</p></header>
${next ? body.replace('</p>', '</p>\n' + nextStep(next)) : body}${faq ? '\n' + g3FaqHtml(faq) : ''}
<p class="post-cta"><a href="/blog/" class="btn">More articles on the blog</a><a href="/#setup-match" data-cta="wb_match" data-quiz="start">${MATCH_LIVE ? MATCH_CTA : 'Preview the 5 questions'}</a></p></article>`,
});

const a = (href, text) => `<a href="${href}" rel="noopener">${text}</a>`;
const sources = (list) => `<h2 class="src-h">Sources</h2><ul>${list.map(([t, h]) => `<li>${a(h, esc(t))}</li>`).join('')}</ul>`;
const cluster = (self) => `<h2>More on wheel bases</h2><ul>${[
  ['/wheel-bases/', 'Sim racing wheel bases: every brand, type and price range in one overview'],
  ['/wheel-bases/compare/', 'Direct drive wheel base comparison: torque, platform and price per Nm'],
  ['/wheel-bases/direct-drive-vs-belt/', 'Direct drive vs belt and gear: how the drive types differ'],
  ['/wheel-bases/how-much-torque/', 'How much torque you need for sim racing, and what your mount must hold'],
  ['/wheel-bases/moza-vs-fanatec/', 'Moza vs Fanatec: both brands’ direct drive bases side by side'],
  ['/blog/ps5-direct-drive-wheels-2026/', 'PS5 direct drive wheels, including Moza’s new R16S Ultra'],
].filter(([h]) => h !== self).map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul>`;

/**
 * Maker logos in the table (Dave 30-10). Files are the makers' own site logos (sources in the commit message), not redrawn.
 * Fixed width/height per file (no CLS); shown white on the dark table via CSS, like the home brand grid. Logos never change the order.
 */
export const WB_LOGOS = {
  'Moza': ['/brands/moza.svg', 88, 20],
  'Fanatec': ['/brands/fanatec.svg', 140, 13],
  'Simucube': ['/brands/simucube.webp', 124, 14],
  'Asetek Racing': ['/brands/asetek.webp', 124, 17],
  'Logitech G': ['/brands/logitech-g.svg', 83, 20],
  'Thrustmaster': ['/brands/thrustmaster.webp', 150, 11],
};
const brandLogo = (brand) => {
  const l = WB_LOGOS[brand];
  return l ? `<img class="wb-logo" src="${l[0]}" width="${l[1]}" height="${l[2]}" alt="${esc(brand)} logo" loading="lazy" decoding="async">` : '';
};

function compareTable(brands = null) {
  // Full comparison keeps the EU manufacturer exits. All Moza links are neutral; ranking is unchanged.
  const commercial = !brands;
  const rows = sortedBases().filter((b) => !brands || brands.includes(b.brand)).map((b) => {
    const pn = perNm(b);
    const priceCell = b.price == null ? `unknown <span class="muted">(${esc(b.shown)})</span>`
      : `${eur(b.price)}${b.exVat ? `<br><span class="muted bronregel">our sum: ${eur(b.exVat)} excl. VAT + 21% Dutch VAT</span>` : ''}`;
    const exit = commercial ? mozaEuProductExit(b.model, b.url) : '';
    const source = exit ? productExitAnchor(exit) : a(b.url, 'product page');
    return `<tr data-platforms="${b.platforms.join(' ').toLowerCase()}"><td>${brandLogo(b.brand)}<strong>${esc(b.brand)}</strong> ${esc(b.model.startsWith(b.brand + ' ') ? b.model.slice(b.brand.length + 1) : b.model)}</td><td>${esc(b.torque)}</td><td>${b.platforms.join(', ')}${b.note ? ` <span class="muted">(${esc(b.note)})</span>` : ''}</td><td>${priceCell}</td><td>${pn == null ? 'unknown' : eur(Math.round(pn * 100) / 100)}</td><td>${source}</td></tr>`;
  }).join('\n');
  const table = `<div class="wb-filter" hidden><p class="muted">Show bases for:</p><div class="actions"><button type="button" class="btn ghost" data-wb="all" aria-pressed="true">All platforms</button><button type="button" class="btn ghost" data-wb="pc" aria-pressed="false">PC</button><button type="button" class="btn ghost" data-wb="playstation" aria-pressed="false">PlayStation</button><button type="button" class="btn ghost" data-wb="xbox" aria-pressed="false">Xbox</button></div></div>
<div class="table-wrap wb-wrap"><table class="wb-table"><caption class="muted bronregel">Ordered by price per Nm, lowest first. Our sum: regular price ÷ Nm as the maker states it. Prices checked ${fmtDate(brands ? MVF_CHECKED : WB_CHECKED)}.</caption>
<thead><tr><th scope="col">Wheel base</th><th scope="col">Torque (maker’s wording)</th><th scope="col">Platforms (maker)</th><th scope="col">Regular price, EU store</th><th scope="col">Price per Nm</th><th scope="col">Source</th></tr></thead>
<tbody>
${rows}
</tbody></table></div>`;
  return commercial ? `<div class="out">${table}</div>` : table;
}

const cheapest = () => [...BASES].sort((x, y) => x.price - y.price)[0];
const strongest = () => [...BASES].sort((x, y) => y.nm - x.nm)[0];
const psBases = () => BASES.filter((b) => b.platforms.includes('PlayStation'));
const COMPARE_FAQ = [
  ['Which direct drive wheel base has the best price per Nm?', `At regular prices, the ${sortedBases()[0].brand} ${sortedBases()[0].model}: ${eur(Math.round(perNm(sortedBases()[0]) * 100) / 100)} per Nm (${eur(sortedBases()[0].price)} ÷ ${sortedBases()[0].nm}). Price per Nm is our sum and says nothing about feel, software or build quality.`],
  ['What is the cheapest direct drive wheel base?', `In this table, the ${cheapest().brand} ${cheapest().model} at ${eur(cheapest().price)} regular price, base only, with ${cheapest().torque}. A steering wheel, pedals and a mount come on top.`],
  ['Which direct drive wheel bases work on PS5?', `In this table: ${psBases().map((b) => `${b.brand} ${b.model}`).join(', ')}. Moza’s R16S Ultra (€${MOZA_PS5.r16s}) also works on PS5 and went on sale on ${MOZA_PS5.date}. The base itself must be PlayStation-licensed; a PlayStation wheel on another base is not enough.`],
  ['What is the strongest direct drive wheel base?', `The ${strongest().model.startsWith(strongest().brand) ? strongest().model : `${strongest().brand} ${strongest().model}`}, with ${strongest().torque}, at ${eur(strongest().price)}. Most sim racers need far less: Fanatec calls 10 to 15 Nm the sweet spot.`],
  ['Does a wheel base come with a steering wheel and pedals?', 'No. Every price in this table is for the base only. Bundles with a wheel and pedals are left out because their prices include other parts.'],
];

export const wbCompare = page({
  path: '/wheel-bases/compare/',
  title: `Direct Drive Wheel Base Comparison 2027: ${BASES.length} bases`,
  h1: 'Direct drive wheel base comparison',
  crumb: 'Comparison',
  keyword: 'direct drive wheel base comparison',
  description: 'Compare direct drive wheel bases from Moza, Fanatec, Simucube, Asetek, Logitech G and Thrustmaster: torque, platforms, EU price and price per Nm.',
  scripts: ['/js/wb-filter.js'],
  updated: TAAL28_DATE,
  faq: COMPARE_FAQ,
  next: [['/rig-configurator/', 'Build your rig in the configurator'], ['/blog/best-direct-drive-wheel-base-under-500/', 'Best direct drive base under €500'], ['/blog/gifts-for-sim-racers/', 'Gift ideas for sim racers']],
  body: `<p class="lead">This table puts the direct drive wheel bases that six brands sell on their own EU stores side by side: torque, platforms, regular price and price per Nm. We read every figure on the maker’s product page on ${fmtDate(WB_CHECKED)}. The order is price per Nm, lowest first, and it never depends on commission.</p>
<p>New to direct drive? Read <a href="/wheel-bases/direct-drive-vs-belt/">how direct drive differs from belt and gear drive</a> first. Not sure how strong a base you need? See <a href="/wheel-bases/how-much-torque/">how much torque you need for sim racing</a>. Choosing between two brands? Read <a href="/wheel-bases/moza-vs-fanatec/">Moza vs Fanatec</a>.</p>
<h2>The comparison table</h2>
${compareTable()}
<h2>How to read the table</h2>
<ul>
<li><strong>Price per Nm is our sum, not a score.</strong> It is the regular price divided by the torque figure in the second column. A low number means you pay less for each newton metre. It says nothing about feel, detail, software or build quality.</li>
<li><strong>Torque figures are not all measured the same way.</strong> Makers use different words: “peak”, “holding”, “sustained”, “constant” or “max”. Moza says the 21 Nm of its R21 Ultra “refers to sustained torque, not a short-term peak”. Fanatec rates its ClubSport bases by holding torque and lists the Podium DD at 25 Nm holding torque with 33 Nm peak overshoot. Thrustmaster gives the T818 as 10 N·m of constant torque. So two bases with the same number can still feel different.</li>
<li><strong>Regular price.</strong> We list the store’s regular price. Some stores showed a temporary sale price on ${fmtDate(WB_CHECKED)} without an end date; we leave those out, because they can end at any time. Price per Nm uses the regular price.</li>
<li><strong>VAT.</strong> Most stores show one EU price with VAT. Simucube and ${bTekstlink('asetek')} adjust the price to your country, so for both we use the price excl. VAT plus 21% Dutch VAT. The amount at checkout may differ per country.</li>
<li><strong>A base alone does not drive.</strong> Every price here is for the base only. You still need a steering wheel, pedals and a way to mount it. Simucube 3 bases also need a Simucube Link Hub, which is sold separately.</li>
</ul>
<h2>Platform: check this before price</h2>
<p>A cheap price per Nm is no use if the base does not work on your console. The makers are clear about it:</p>
<ul>
<li><strong>PlayStation:</strong> in this table only the Fanatec Gran Turismo DD Pro and ClubSport DD+, the PS/PC versions of the Logitech G RS50 Base and PRO DD11, and the Thrustmaster T598 Servo Base are listed for PlayStation. Fanatec states that the CSL DD “is not compatible with any PlayStation® console and cannot be upgraded to achieve compatibility”. Moza says PlayStation is “not officially supported” on the R16 Ultra; its separate PS5 base, the R16S Ultra (${MOZA_PS5.r16sNm} N·m peak torque, €${MOZA_PS5.r16s}), went on sale on ${MOZA_PS5.date}.</li>
<li><strong>Xbox:</strong> several bases work on Xbox only with the right steering wheel. Fanatec says the CSL DD “becomes compatible with XBOX One® and XBOX Series X|S when used with any Fanatec XBOX-licensed Steering Wheel”. Moza says the R16 Ultra “can be used on Xbox when paired with the officially licensed MOZA ESX Steering Wheel”. ${bTekstlink('asetek')} says the DD10 is Xbox-ready “when paired with an Asetek Racing Xbox-compatible steering wheel”. Logitech G says Xbox compatibility “can be added by attaching a wheel that is compatible with Xbox, such as the RS Wheel Hub for Xbox”.</li>
<li><strong>PC only:</strong> Simucube’s FAQ says: “Our products are compatible with PC only.” The other bases marked PC only in the table are listed for PC only on their product pages.</li>
</ul>
<p>Racing on PS5? Our news article on <a href="/blog/ps5-direct-drive-wheels-2026/">Moza’s first PS5 direct drive wheels and the Thrustmaster T-GT III</a> covers Moza’s new R16S Ultra and R5S Pro and the T-GT III bundle, which are not yet in this table.</p>
<h2>What the table shows per budget</h2>
<p>A few patterns stand out from the figures, without saying which base is “best”:</p>
<ul>
<li><strong>Under €400 (regular price):</strong> the Fanatec CSL DD (5 Nm), the Asetek Racing Initium, the Logitech G RS50 Base (PC and PS/PC), the Moza R9 V3 and the Thrustmaster T598 Servo Base. Two of them are listed for PlayStation: the RS50 Base (PS/PC) and the T598 Servo Base.</li>
<li><strong>€400 to €800:</strong> the largest group in the table. Here you find 8 to 21 Nm, including the Moza R16 Ultra, which has the lowest price per Nm in the table at its regular price.</li>
<li><strong>Above €800:</strong> the Fanatec Podium DD, the Moza R25 Ultra, the Asetek Racing Forte and Invicta, and the Simucube bases. The Simucube 3 Ultimate has the highest torque figure in the table: 35 Nm max torque.</li>
</ul>
<p>Torque is not the only cost. Fanatec warns that for its Podium bases “it is particularly important to have a very strong sim cockpit”. Moza asks you to confirm “that the mounting solution can securely support a 16 N·m direct drive wheelbase” before buying the R16 Ultra. More on that in <a href="/wheel-bases/how-much-torque/">how much torque you need</a>.</p>
<h2>Not in this table</h2>
<ul>
<li><strong>Sim-Lab DDS TorqueSync™ Founders Edition:</strong> Sim-Lab’s EU store lists this direct drive base as a preorder, with new orders shipping “from the end of November” (DDS26, 26 Nm, €1,499; DDS39, 39 Nm, €1,999; with VAT; checked on ${fmtDate(WB_CHECKED)}). We add it to the table once it ships.</li>
<li><strong>Bundles</strong> with a wheel and pedals are left out, because their prices include other parts. Belt and gear wheels such as the Thrustmaster T300RS GT are covered in <a href="/wheel-bases/direct-drive-vs-belt/">direct drive vs belt</a>.</li>
<li><strong>New PS5 bases:</strong> Moza’s R16S Ultra (€${MOZA_PS5.r16s}, base only) and R5S Pro set (€${MOZA_PS5.r5s}) went on sale on ${MOZA_PS5.date}, the Thrustmaster T-GT III bundle on 3 December 2026. We add the R16S Ultra after our next full price check. See the <a href="/blog/ps5-direct-drive-wheels-2026/">PS5 article</a> and the <a href="/blog/simracing-expo-2026-announcements/">SimRacing Expo 2026 round-up</a>.</li>
</ul>
<h2>Brand stores</h2>
<p>Partner stores come first, then the other brand stores in alphabetical order. That order says nothing about the table.</p>
<div class="out actions stores">${STORES_PEERST.map(([v, n, h], i) => { const partner = Object.values(PARTNERLINKS).includes(h); return `<span class="store">${knop(h, `wb_compare_${i + 1}`, { partner, label: n, vendor: v, cls: 'btn ghost', track: v !== 'moza' })}${partner ? PTAG : ''}</span>`; }).join('')}</div>
${cluster('/wheel-bases/compare/')}
${sources(sortedBases().map((b) => [`${b.brand}: ${b.model}`, b.url]).concat([
  ['Simucube FAQ (platforms)', 'https://simucube.com/pages/faq'],
  ['Asetek Racing: DD10 wheelbase (Xbox FAQ)', 'https://www.asetek.com/simsports/landing/dd10-wheelbase/'],
  ['Fanatec: wheel bases', 'https://www.fanatec.com/eu/en/c/wheel-bases'],
  ['Fanatec: NM for sim racing – what is best?', 'https://www.fanatec.com/eu/en/explorer/products/racing-wheels-wheel-bases/nm-for-sim-racing-what-is-best/'],
  ['Sim-Lab: DDS TorqueSync™ Founders Edition', 'https://sim-lab.eu/products/dds-torquesync'],
]).filter(([, h], i, arr) => arr.findIndex(([, x]) => x === h) === i))}`,
});

export const wbDdVsBelt = page({
  path: '/wheel-bases/direct-drive-vs-belt/',
  updated: SEO20_DATE, // FAQ + hub link 20-12 (was 6-12 byline)
  title: 'Direct Drive vs Belt Driven Wheel: Which to Buy?',
  faq: [
    ['Is direct drive better than a belt driven wheel?', 'Direct drive gives more torque and, according to its makers, more detail at low force, because there is no belt or gear between motor and wheel. It also costs more, and a direct drive price is usually for the base alone. A belt or gear wheel is still a sound choice for a small budget or a desk setup.'],
    ['How much torque does a belt driven wheel have?', 'Fanatec says the popular entry belt and gear systems typically run at around 2 to 3 Nm, so 5 Nm is already a step up. Logitech lists its G29 and G920 as a 2.3 Nm racing system.'],
    ['What is the cheapest direct drive wheel base?', 'Base only, at regular prices on the makers’ EU stores: the Logitech G RS50 Base (PC) at €299.99, the Fanatec CSL DD (5 Nm) at €329.95, the Asetek Racing Initium at €354.87 and the Moza R9 V3 at €399.'],
  ],
  h1: 'Direct drive vs belt driven wheel: what is the difference?',
  crumb: 'Direct drive vs belt',
  keyword: 'direct drive vs belt driven wheel',
  description: 'Direct drive, belt or gear: how each sim racing wheel drive works, what makers say about torque and feel, and when a belt wheel still makes sense.',
  body: `<p class="lead">Every force feedback wheel has a motor. What differs is how the motor’s force reaches your hands: through gears, through a belt, or straight from the motor shaft. That choice changes how strong the wheel can be, how much detail you feel and what you pay. Here is what the manufacturers themselves say.</p>
<h2>Three ways to drive a wheel</h2>
<h3>Gear drive</h3>
<p>In a gear-driven wheel, gears between the motor and the steering shaft pass the force on. Logitech lists its G29 and G920 as a “2.3 Nm Racing System” with “dual-motor force feedback”.</p>
<h3>Belt drive</h3>
<p>In a belt-driven wheel, a belt connects the motor to the steering shaft. Thrustmaster describes the T300RS GT this way: “Its dual-belt system reduces disruptive noises and allows for smoother movements”. Thrustmaster also sells a mix of both: the T248 has a “HYBRID DRIVE system with a mixed belt and gear mechanism”.</p>
<h3>Direct drive</h3>
<p>A direct drive base has no gears or belt at all. Fanatec puts it like this: “A DD wheel base allows a steering wheel to be mounted directly to the motor shaft. Unlike cheaper solutions, there is no belt or gear reduction drive between the motor and your hands, so the force feedback you feel is the cleanest representation of the game’s physics.”</p>
<h2>Torque: the biggest practical difference</h2>
<p>According to Fanatec, “The most popular entry-level belt drive and gear drive systems from other manufacturers typically operate around 2-3 Nm, so 5 Nm is already a step up from a ‘beginner’ device.”</p>
<p>On the direct drive side, the bases in our <a href="/wheel-bases/compare/">wheel base comparison</a> range from 5 Nm (Fanatec CSL DD, Thrustmaster T598 Servo Base) to 35 Nm (Simucube 3 Ultimate), as their makers state it. Note that Thrustmaster calls the T598 motor “Direct Axial Drive”, and gives it “5 Nm of constant torque” with “an overshoot capability of +100%”.</p>
<p>More torque is not automatically better. Fanatec’s own advice is that “There’s no specific minimum or maximum torque required for any racing game”. How much you actually need is the subject of <a href="/wheel-bases/how-much-torque/">how much torque you need for sim racing</a>.</p>
<h2>Feel and detail</h2>
<p>The makers of direct drive bases mainly point to what happens at low force. Fanatec says its “direct drive technology means that there is no mechanical resistance in the steering system, so very light effects can still be felt.” Thrustmaster says of its belt system that it “removes the possible presence of any dead zones and decreases uncomfortable jolting”.</p>
<p>We have not tested these wheels ourselves, and we do not score feel. What you can compare on paper is the torque figure, the platform and the price. The rest is personal: some people prefer a softer wheel for casual racing, others want every kerb in their hands.</p>
<h2>Price: what a step to direct drive costs</h2>
<p>Prices on the makers’ own EU stores, checked ${fmtDate(WB_CHECKED)}:</p>
<ul>
<li><strong>Thrustmaster T248 (Xbox/PC), hybrid belt and gear:</strong> €299.99. Thrustmaster lists a magnetic pedal set with it.</li>
<li><strong>Thrustmaster T300RS GT Edition, belt:</strong> regular price €399.99; Thrustmaster says it “Includes a T3PAGT 3-pedal pedal set”. On ${fmtDate(WB_CHECKED)} the store showed the product as out of stock.</li>
<li><strong>Cheapest direct drive bases (base only, regular price):</strong> Logitech G RS50 Base (PC) at €299.99, Fanatec CSL DD (5 Nm) at €329.95, Asetek Racing Initium at €354.87 and Moza R9 V3 at €399.</li>
</ul>
<p>Keep in mind that a belt or gear wheel usually comes with the wheel rim and often pedals in the box, while a direct drive base price is for the base alone. Add a steering wheel, pedals and a mount before you compare totals.</p>
<h2>When a belt or gear wheel still makes sense</h2>
<ul>
<li><strong>Small budget, complete set.</strong> If you want to start racing for around €300 including wheel and pedals, a belt, gear or hybrid set is the simple choice.</li>
<li><strong>Console first.</strong> Many direct drive bases are PC only, or need a specific wheel for Xbox. Thrustmaster says “The T300RS GT is an officially-licensed PlayStation and Gran Turismo product, and is compatible with PS5, PS4 and PC.” Check our <a href="/wheel-bases/compare/">comparison table</a> for which direct drive bases are listed for PlayStation or Xbox.</li>
<li><strong>Desk racing.</strong> A lower-torque wheel puts less force on a desk clamp. Mounting is covered in <a href="/wheel-bases/how-much-torque/">how much torque you need</a>.</li>
<li><strong>Existing ecosystem.</strong> If you already own wheels or pedals from one brand, check what works with your next base. Thrustmaster says all products in the T300RS series “feature a quick and easy wheel changing system”, and the T818 base is “compatible with all Thrustmaster wheel rims, pedal sets and add-ons”.</li>
</ul>
<h2>When direct drive is worth it</h2>
<ul>
<li>You race several times a week and want more force and detail than 2–3 Nm.</li>
<li>You race on PC, where every brand in our table works.</li>
<li>You have, or plan, a stand or cockpit that can hold the base.</li>
</ul>
<p>Not sure which mix fits your budget, platform and room? Our setup match will ask five questions about exactly that.</p>
${cluster('/wheel-bases/direct-drive-vs-belt/')}
${sources([
  ['Fanatec: wheel bases (what a DD wheel base is)', 'https://www.fanatec.com/eu/en/c/wheel-bases'],
  ['Fanatec: NM for sim racing – what is best?', 'https://www.fanatec.com/eu/en/explorer/products/racing-wheels-wheel-bases/nm-for-sim-racing-what-is-best/'],
  ['Fanatec: Choosing the right wheel base and pedals for different sim racing titles', 'https://www.fanatec.com/eu/en/explorer/products/racing-wheels-wheel-bases/right-wheel-base-and-pedals-for-different-sim-racing-titles/'],
  ['Logitech G: G920/G29 Driving Force', 'https://www.logitechg.com/en-eu/products/driving/driving-force-racing-wheel.html'],
  ['Thrustmaster: T300RS GT Edition', 'https://shop.thrustmaster.com/en_eu/t300-rs-gt-edition.html'],
  ['Thrustmaster: T248 (Xbox/PC)', 'https://shop.thrustmaster.com/en_eu/t248-x-eu.html'],
  ['Thrustmaster: T598 Servo Base', 'https://shop.thrustmaster.com/en_eu/t598-eu-servo-base-playstation-pc.html'],
  ['Thrustmaster: T818 Black Edition', 'https://shop.thrustmaster.com/en_eu/t818-black-edition.html'],
  ['Fanatec: CSL DD (5 Nm)', 'https://www.fanatec.com/eu/en/p/wheel-bases/csl_dd_qr2l_90_eu/csl-dd-qr2l-5-nm-eu'],
  ['Asetek Racing: Initium Direct Drive Wheelbase', 'https://www.asetek.com/simsports/product/initium-direct-drive-wheelbase-eu/'],
  ['Moza Racing: R9 V3', 'https://eu.mozaracing.com/products/r9-wheelbase'],
  ['Logitech G: RS50 Base', 'https://www.logitechg.com/en-eu/shop/p/rs50-base'],
  ['Simucube: Simucube 3 Ultimate', 'https://simucube.com/products/simucube-3-ultimate'],
])}`,
});

export const wbTorque = page({
  path: '/wheel-bases/how-much-torque/',
  updated: SEO20_DATE, // cluster list adds hub link 20-12
  faq: [
    ['Is 8 Nm enough for sim racing?', 'For many sim racers, yes. Fanatec writes that 8 Nm “can also be more than sufficient” and that for many it is all they need. In our comparison table, bases from 5 to 8 Nm cost €299.99 to €499.95 (base only).'],
    ['Do GT and formula cars need more torque than rally cars?', 'No. Fanatec notes that modern race cars such as GT3 and formula cars often have power steering, so high torque is not needed for realism. Extra headroom helps most with rally, drift and older cars without power steering.'],
    ['Do I need a cockpit for a strong wheel base?', 'Above desk-clamp level, check your mount. Moza asks R16 Ultra buyers to confirm the mount can hold 16 N·m, and for its 25 Nm Podium bases Fanatec says a very strong cockpit is particularly important.'],
  ],
  title: 'How Much Torque for Sim Racing? | SimracingMatch',
  h1: 'How much torque do you need for sim racing?',
  crumb: 'How much torque',
  keyword: 'how much torque do you need for sim racing',
  description: 'How many Nm you need for sim racing, what makers advise for GT, formula and rally, and what a desk clamp, wheel stand or cockpit must hold at each level.',
  next: [['/rig-configurator/', 'Build your rig in the configurator'], ['/blog/best-direct-drive-wheel-base-under-500/', 'Best direct drive base under €500'], ['/blog/sim-lab-p1x-pro-vs-ultimate/', 'Sim-Lab P1X Pro vs Ultimate']],
  body: `<p class="lead">For most sim racers, 8 to 15 Nm is enough. Fanatec calls 10–15 Nm “the sweet spot” for most players and says 8 Nm “can also be more than sufficient”. Modern GT and formula cars need less than rally, drift or classic cars. Above 15 Nm, check that your desk, stand or cockpit can hold the force.</p>
<p><strong>Pick a base by torque:</strong> filter the <a href="/wheel-bases/compare/">wheel base comparison</a> by platform, or let the <a href="/#setup-match" data-cta="wb_match" data-quiz="start">setup match</a> suggest a full setup.</p>
<p>Wheel bases are sold by their torque in newton metres (Nm). The bases in our <a href="/wheel-bases/compare/">wheel base comparison</a> range from 5 to 35 Nm. So how much do you actually need? The manufacturers give surprisingly modest answers, and they all point to one thing that is easy to forget: your mount.</p>
<h2>What Nm means on a wheel base</h2>
<p>Nm is the turning force the motor can put on the steering shaft. More Nm means the base can push back harder in a fast corner or when a wheel hits a kerb. Fanatec explains that “A higher Nm value tends to provide a larger dynamic range of force feedback”.</p>
<p>Be careful when you compare numbers. Makers use “peak”, “holding”, “sustained”, “constant” and “max” torque, and these are not the same. Moza says the R21 Ultra’s rating “refers to sustained torque, not a short-term peak”. Fanatec lists the Podium DD at 25 Nm holding torque with 33 Nm peak overshoot. Thrustmaster gives the T598 Servo Base “5 Nm of constant torque” with “an overshoot capability of +100%”.</p>
<h2>What the makers advise</h2>
<p>Fanatec, which sells bases from 5 to 25 Nm, is the most explicit. In its own guides it says:</p>
<ul>
<li>“There’s no specific minimum or maximum torque required for any racing game; it’s all about how the force feedback feels and suits your racing style.”</li>
<li>“For most players, the sweet spot for force feedback lies between 10-15Nm, as this range provides a great balance between immersion and control. However, 8Nm can also be more than sufficient”.</li>
<li>“At 8 Nm, the feedback is notably stronger. […] For many sim racers, 8 Nm is all they need for a great experience.”</li>
</ul>
<p>${bTekstlink('asetek', 'Asetek Racing', 'forte')} answers the same question for its 18 Nm Forte: “Few run a base anywhere near maximum, so 18 Nm already sits above the forces you drive with day to day.” And Moza writes about the R16 Ultra: “You do not have to use the full 16 N·m output.”</p>
<h2>Torque per discipline: GT, formula, rally and drift</h2>
<p>The car you drive matters more than the game. Fanatec notes that extra torque helps “especially when driving older cars without power steering or rally vehicles. However, modern race cars, like those in GT3 or Formula racing, often have power steering, meaning high torque levels are not necessary for realism.”</p>
<ul>
<li><strong>GT and formula:</strong> modern cars with power steering. Here Fanatec’s general advice applies: 8 Nm “can also be more than sufficient”, and 10–15 Nm is “the sweet spot” for most players.</li>
<li><strong>Rally, drift and classic cars:</strong> Fanatec recommends extra headroom for cars without power steering or with fast, heavy wheel movements.</li>
<li><strong>Casual console racing:</strong> belt and gear wheels around 2–3 Nm, as Fanatec describes them, are enough to start. See <a href="/wheel-bases/direct-drive-vs-belt/">direct drive vs belt</a> for the difference.</li>
</ul>
<h2>Torque per budget</h2>
<p>From the regular prices in our <a href="/wheel-bases/compare/">comparison table</a> (base only, checked ${fmtDate(WB_CHECKED)}):</p>
<ul>
<li><strong>5–8 Nm:</strong> from €299.99 (Logitech G RS50 Base, PC) to €499.95 (Fanatec Gran Turismo DD Pro, 8 Nm). Fanatec calls 5 to 8 Nm “A Great Starting Point”.</li>
<li><strong>9–12 Nm:</strong> Moza R9 V3 (€399) and R12 V2 (€529), Asetek Racing Initium DD10 (€507.39), Thrustmaster T818 (€599.99), Logitech G PRO DD11 (from €649.99) and Asetek Racing La Prima (€761.59).</li>
<li><strong>15–18 Nm:</strong> Fanatec ClubSport DD (€599.95) and DD+ (€799.95), Moza R16 Ultra (€549), Simucube 2 Sport (€989.78), Asetek Racing Forte (€964.95) and Simucube 3 Sport (€1,257.19).</li>
<li><strong>21 Nm and up:</strong> Moza R21 Ultra (€799) and R25 Ultra (€999), Fanatec Podium DD (€1,099.95), Simucube 2 Pro (€1,298.33), Simucube 3 Pro (€1,499.19), Simucube 3 Ultimate (€3,241.59) and Asetek Racing Invicta (€1,422.51).</li>
</ul>
<h2>What your mount has to hold</h2>
<p>The stronger the base, the more force goes into whatever it is bolted to. If the desk or rig flexes, you lose detail and the setup can move. The makers say so plainly:</p>
<ul>
<li><strong>Desk clamp:</strong> the usual choice at lower torque. Fanatec’s CSL DD page lists the CSL DD Table Clamp and the ClubSport DD Table Clamp as compatible mounts. ${bTekstlink('asetek', '', 'initium')} includes a table clamp with the Initium. Asetek lists no included table clamp for the DD10 or the Forte.</li>
<li><strong>Wheel stand or cockpit:</strong> Moza asks buyers of the R16 Ultra to “confirm that the mounting solution can securely support a 16 N·m direct drive wheelbase”.</li>
<li><strong>Rigid cockpit for the strongest bases:</strong> for its 25 Nm Podium bases Fanatec says “it is particularly important to have a very strong sim cockpit, not just because of the torque, but also the physical weight (approx 10 KG).”</li>
</ul>
<p>Also check the steering wheel. Fanatec’s torque FAQ says its bases “are limited to a maximum torque of 8 Nm” with some Fanatec wheels, such as the CSL Steering Wheel P1 V2, even on a Podium DD.</p>
<h2>A simple way to decide</h2>
<ol>
<li><strong>Platform first.</strong> Check in the <a href="/wheel-bases/compare/">comparison table</a> which bases work on your PC, PlayStation or Xbox.</li>
<li><strong>Then your mount.</strong> Desk only? Stay in the lower torque range, or plan a stand.</li>
<li><strong>Then torque.</strong> For modern GT and formula cars, the makers’ own advice points to 8–15 Nm. More gives headroom, not automatically a better lap.</li>
<li><strong>Then the whole budget.</strong> Add wheel, pedals and mount to the base price.</li>
</ol>
<p>Our <a href="/#setup-match" data-cta="wb_match" data-quiz="start">setup match</a> asks about budget, platform, space, experience and driving style, and puts those steps together for you.</p>
${cluster('/wheel-bases/how-much-torque/')}
${sources([
  ['Fanatec: What does Nm represent when selecting a wheelbase for sim racing?', 'https://www.fanatec.com/eu/en/explorer/games/gaming-tips/what-does-nm-represent-when-selecting-a-wheelbase-for-sim-racing/'],
  ['Fanatec: Choosing the right wheel base and pedals for different sim racing titles', 'https://www.fanatec.com/eu/en/explorer/products/racing-wheels-wheel-bases/right-wheel-base-and-pedals-for-different-sim-racing-titles/'],
  ['Fanatec: NM for sim racing – what is best?', 'https://www.fanatec.com/eu/en/explorer/products/racing-wheels-wheel-bases/nm-for-sim-racing-what-is-best/'],
  ['Fanatec Support: Wheel Base Torque FAQ', 'https://help.fanatec.com/hc/en-us/articles/48812077676177-Wheel-Base-Torque-FAQ'],
  ['Fanatec: Podium DD (25 Nm)', 'https://www.fanatec.com/eu/en/p/wheel-bases/crd-9020022-eu/podium-dd-eu'],
  ['Fanatec: CSL DD (5 Nm)', 'https://www.fanatec.com/eu/en/p/wheel-bases/csl_dd_qr2l_90_eu/csl-dd-qr2l-5-nm-eu'],
  ['Asetek Racing: Forte Direct Drive Wheelbase', 'https://www.asetek.com/simsports/product/forte-direct-drive-wheelbase-18nm/'],
  ['Asetek Racing: compare wheelbases', 'https://www.asetek.com/simsports/compare/wheelbases/'],
  ['Moza Racing: R16 Ultra', 'https://eu.mozaracing.com/products/r16-ultra'],
  ['Moza Racing: R21 Ultra', 'https://eu.mozaracing.com/products/r21-ultra'],
  ['Thrustmaster: T598 Servo Base', 'https://shop.thrustmaster.com/en_eu/t598-eu-servo-base-playstation-pc.html'],
])}`,
});

// Moza vs Fanatec (SEO briefing wk45): only the Moza and Fanatec rows of BASES (same values as /wheel-bases/compare/), re-read on
// the brands' own product pages on MVF_CHECKED. No winner, no partner links.
const MF = ['Moza', 'Fanatec'];
const mf = (brand) => BASES.filter((b) => b.brand === brand);
const mfEur = (b) => eur(b.price);
const mfPerNm = (b) => eur(Math.round(perNm(b) * 100) / 100);
const byModel = (m) => BASES.find((b) => b.model === m);
export const wbMozaFanatec = page({
  path: '/wheel-bases/moza-vs-fanatec/',
  title: 'Moza vs Fanatec 2027: direct drive wheel bases compared',
  h1: 'Moza vs Fanatec: direct drive wheel bases compared',
  crumb: 'Moza vs Fanatec',
  keyword: 'moza vs fanatec',
  description: 'Moza or Fanatec? Their direct drive wheel bases side by side: torque, price, PS5, Xbox and PC support, and the wheels and pedals that work with each.',
  scripts: ['/js/wb-filter.js'],
  published: MVF_DATE, updated: MIX26_DATE, checked: MVF_CHECKED, updatedLine: true,
  faq: [
    ['Which Moza or Fanatec wheel bases work on PS5?', `In this table, only Fanatec’s ClubSport DD+ (18 Nm, ${mfEur(byModel('ClubSport DD+ (18 Nm)'))}) and Gran Turismo DD Pro (8 Nm, ${mfEur(byModel('Gran Turismo DD Pro Wheel Base (8 Nm)'))}) list PlayStation. The Moza bases here are for PC; the R16 Ultra also works on Xbox with the Moza ESX wheel. Moza’s separate PS5 base, the R16S Ultra (€${MOZA_PS5.r16s}), went on sale on ${MOZA_PS5.date}.`],
    ['Is Moza cheaper than Fanatec?', `Per Nm, Moza’s three Ultra bases are the lowest in this table: ${mfPerNm(byModel('R16 Ultra'))} to ${mfPerNm(byModel('R25 Ultra'))}. Fanatec’s bases run from ${mfPerNm(byModel('ClubSport DD (15 Nm)'))} to ${mfPerNm(byModel('CSL DD (5 Nm)'))} per Nm. The makers state torque differently, so compare the wording too.`],
    ['What is the strongest Moza and Fanatec base?', `Both top out at 25 Nm: the Moza R25 Ultra (sustained, ${mfEur(byModel('R25 Ultra'))}) and the Fanatec Podium DD (holding torque, 33 Nm peak overshoot, ${mfEur(byModel('Podium DD (25 Nm)'))}).`],
    ['Do Fanatec wheels work with Moza bases?', 'Only partly, and only on PC. With a Moza quick release adapter and a Fanatec Podium Hub you can mount a Fanatec wheel on a Moza base and feel the force feedback, but the buttons, screen and rev lights do not work. Moza does not vouch for third-party adapters.'],
    ['Can you use a Moza wheel on a Fanatec base?', 'Yes, on PC, if the Moza wheel has its own data port, such as the FSR or KS. You also need a Fanatec hub with a QR2 adapter, and the wheel connects to the PC by USB. Fanatec allows this but cannot guarantee trouble-free operation.'],
  ],
  next: [['/rig-configurator/', 'Build your rig in the configurator'], ['/blog/best-direct-drive-wheel-base-under-500/', 'Best direct drive base under €500'], ['/blog/gifts-for-sim-racers/', 'Gift ideas for sim racers']],
  body: `<p class="lead">Moza’s direct drive bases run from 9 Nm (R9 V3, ${mfEur(byModel('R9 V3'))}) to 25 Nm (R25 Ultra, ${mfEur(byModel('R25 Ultra'))}); Fanatec’s from 5 Nm (CSL DD, ${mfEur(byModel('CSL DD (5 Nm)'))}) to 25 Nm (Podium DD, ${mfEur(byModel('Podium DD (25 Nm)'))}). On PS5 only Fanatec has licensed bases in this table. Per Nm, Moza’s Ultra bases cost least. Which fits depends on your platform and budget.</p>
<p><strong>Compare all six brands:</strong> the full <a href="/wheel-bases/compare/">wheel base comparison</a> adds Simucube, Asetek Racing, Logitech G and Thrustmaster, or let the <a href="/#setup-match" data-cta="wb_match" data-quiz="start">setup match</a> pick a setup for you.</p>
<p>Moza and Fanatec both sell direct drive wheel bases on their own EU stores. This page puts the ${mf('Moza').length} Moza and ${mf('Fanatec').length} Fanatec bases from our <a href="/wheel-bases/compare/">wheel base comparison</a> side by side: torque in the maker’s own wording, platforms, regular price and price per Nm. Every figure comes from the brand’s product page. We do not pick a winner; which base fits depends on your platform, budget and the gear you already own.</p>
<h2>Quick comparison table</h2>
${compareTable(MF)}
<p>Every price is for the base only. You still need a steering wheel, pedals and a way to mount it. The full table with Simucube, Asetek Racing, Logitech G and Thrustmaster is on the <a href="/wheel-bases/compare/">comparison page</a>.</p>
<h2>Torque and price per Nm</h2>
<ul>
<li><strong>Range.</strong> Moza’s bases run from 9 Nm (R9 V3, ${mfEur(byModel('R9 V3'))}) to 25 Nm (R25 Ultra, ${mfEur(byModel('R25 Ultra'))}). Fanatec’s run from 5 Nm (CSL DD, ${mfEur(byModel('CSL DD (5 Nm)'))}) to 25 Nm (Podium DD, ${mfEur(byModel('Podium DD (25 Nm)'))}).</li>
<li><strong>Price per Nm.</strong> Our sum is the regular price divided by the maker’s torque figure. The lowest of the two brands is the Moza R16 Ultra at ${mfPerNm(byModel('R16 Ultra'))} (${mfEur(byModel('R16 Ultra'))} ÷ 16). Fanatec’s lowest is the ClubSport DD at ${mfPerNm(byModel('ClubSport DD (15 Nm)'))} (${mfEur(byModel('ClubSport DD (15 Nm)'))} ÷ 15). The highest of the two brands is the Fanatec CSL DD (5 Nm) at ${mfPerNm(byModel('CSL DD (5 Nm)'))}.</li>
<li><strong>The numbers are not measured the same way.</strong> Moza gives “Peak Torque: 9 N·m” for the R9 V3 and “Peak Torque: 12 N·m” for the R12 V2, but sustained torque for its Ultra bases: the R21 Ultra’s rating “refers to sustained torque, not a short-term peak”. Fanatec rates its ClubSport and Podium bases by holding torque and lists the Podium DD at “25 Nm holding torque (33 Nm peak overshoot)”. So the R25 Ultra and the Podium DD both say 25 Nm, but not for the same thing.</li>
<li><strong>Fanatec CSL DD: 5 or 8 Nm.</strong> The 5 Nm version reaches 8 Nm with the “Boost Kit 180 (sold separately)”. The 8 Nm version has the “Boost Kit 180 included”.</li>
<li><strong>Regular price.</strong> On ${fmtDate(MVF_CHECKED)} Moza’s store showed a temporary sale price for the R9 V3 and R12 V2 without an end date; we leave those out and use the regular price everywhere on this page.</li>
</ul>
<p>How much torque you actually need is covered in <a href="/wheel-bases/how-much-torque/">how much torque do you need for sim racing</a>.</p>
<h2>PS5, Xbox and PC support</h2>
<p>Platform is where the two brands differ most, so check it before price.</p>
<ul>
<li><strong>PC:</strong> all ${mf('Moza').length + mf('Fanatec').length} bases in the table. Moza says the R9 V3 “is fully PC-compatible”. Fanatec says its bases are compatible with PC “when combined with a Fanatec Steering Wheel”.</li>
<li><strong>PlayStation:</strong> only two of these bases, both from Fanatec. The Gran Turismo DD Pro “is compatible with PS5® and PS4® consoles”, and the ClubSport DD+ “is compatible with all PlayStation®4 consoles and PlayStation®5 consoles”. For the CSL DD, ClubSport DD and Podium DD, Fanatec says the base “is not compatible with any PlayStation® console and cannot be upgraded to achieve compatibility”. On the R16 Ultra page Moza says “PlayStation is not officially supported”; its other bases list “Platform: PC”. Moza’s first PS5 bases went on sale on ${MOZA_PS5.date}: the R16S Ultra base (${MOZA_PS5.r16sNm} N·m peak torque, €${MOZA_PS5.r16s}) and the R5S Pro set (€${MOZA_PS5.r5s}); see our <a href="/blog/ps5-direct-drive-wheels-2026/">article on Moza’s PS5 direct drive wheels</a>.</li>
<li><strong>Xbox:</strong> always through the steering wheel. Fanatec says the CSL DD, ClubSport DD and Podium DD become compatible with “XBOX One® and XBOX Series X|S when used with any Fanatec XBOX-licensed steering wheel”. Of the Moza bases, only the R16 Ultra is listed for Xbox: it “can be used on Xbox when paired with the officially licensed MOZA ESX Steering Wheel. The wheelbase alone does not provide Xbox compatibility.”</li>
</ul>
<h2>Wheels and pedals in each ecosystem</h2>
<p>A base is the start of a set, and both brands build their own wheels and pedals around it.</p>
<ul>
<li><strong>Fanatec:</strong> the ClubSport DD page says the base “is compatible with: All Fanatec Steering Wheels (with QR2)” and “All Fanatec Pedals (adapter cables might be required on pedals without RJ12 connection)”. Because Xbox and PlayStation support depend on the wheel, check the wheel’s own product page too; Fanatec says to “Check the individual Steering Wheel product pages for Wheel Base compatibility”.</li>
<li><strong>Moza:</strong> the R16 Ultra has “dedicated ports for compatible MOZA pedals, shifters, dashboards, handbrakes, and emergency stop switches”, so you can “Connect peripherals directly to the wheelbase without extra USB hubs or separate PC connections”. On the R9 V3, Moza says its Pit House software and app “allow one-click setup and fine-tuning of wheel, pedals, and other peripherals”.</li>
</ul>
<p>Already own a wheel or pedals from one of the two brands? Then the compatibility lists above matter more than a few euros per Nm. Thinking about a stronger brake? Our guide to <a href="/blog/load-cell-pedals/">load cell pedals</a> compares the sets from both brands, and from others, by brake force, platform and price.</p>
<h2>Can you mix Moza and Fanatec?</h2>
<p>Pedals are easy to mix, steering wheels are not. The two brands use different quick releases, and the buttons and screen on a wheel normally talk only to a base of the same brand. This is what works on PC:</p>
<div class="table-wrap" tabindex="0" role="region" aria-label="Table: mixing Moza and Fanatec"><table>
<thead><tr><th scope="col">Combination</th><th scope="col">Does it work?</th><th scope="col">What you need</th></tr></thead>
<tbody>
<tr><td><strong>Fanatec wheel on a Moza base</strong></td><td>Partly: force feedback yes; buttons, screen and rev lights no</td><td>Moza quick release adapter and a Fanatec Podium Hub</td></tr>
<tr><td><strong>Moza wheel on a Fanatec base</strong></td><td>Yes, if the wheel has a data port (FSR, KS, Vision GS)</td><td>Fanatec hub with QR2 adapter, Moza Universal Hub and a USB cable to the PC</td></tr>
<tr><td><strong>Fanatec pedals with a Moza base</strong></td><td>Yes</td><td>A separate USB cable from the pedals to the PC</td></tr>
<tr><td><strong>Moza pedals with a Fanatec base</strong></td><td>Yes</td><td>A separate USB cable from the pedals to the PC</td></tr>
</tbody></table></div>
<p>Neither brand promises that a mixed set works. Moza says that “Often, devices from different vendors are not compatible with each other” and makes no promises about third-party adapters. Fanatec limits support to wheels “that connect to a Windows PC through their own USB interface”. On Xbox you cannot combine the two brands. If you already own a Fanatec wheel you like, a Fanatec base is the simpler upgrade, and the same goes for Moza.</p>
<h2>Is Moza or Fanatec better for you?</h2>
<p>Neither is better for everyone. Moza costs less per Nm on PC; Fanatec has more bases that work on PlayStation and Xbox. Sorted by platform and regular price, using only the figures above:</p>
<ul>
<li><strong>PlayStation:</strong> of these two brands, only the Fanatec Gran Turismo DD Pro (${mfEur(byModel('Gran Turismo DD Pro Wheel Base (8 Nm)'))}, 8 Nm) and ClubSport DD+ (${mfEur(byModel('ClubSport DD+ (18 Nm)'))}, 18 Nm) are in this table for PS5. Moza’s R16S Ultra (€${MOZA_PS5.r16s}, 18 N·m peak) is the new Moza option since ${MOZA_PS5.date}.</li>
<li><strong>Xbox:</strong> a Fanatec CSL DD, ClubSport DD or Podium DD with a Fanatec Xbox-licensed wheel, or the Moza R16 Ultra (${mfEur(byModel('R16 Ultra'))}) with the Moza ESX wheel.</li>
<li><strong>PC, up to €400:</strong> Fanatec CSL DD (5 Nm) at ${mfEur(byModel('CSL DD (5 Nm)'))} or Moza R9 V3 (9 Nm) at ${mfEur(byModel('R9 V3'))}.</li>
<li><strong>PC, €400 to €800:</strong> Fanatec CSL DD (8 Nm) ${mfEur(byModel('CSL DD (8 Nm)'))}, Gran Turismo DD Pro ${mfEur(byModel('Gran Turismo DD Pro Wheel Base (8 Nm)'))}, ClubSport DD ${mfEur(byModel('ClubSport DD (15 Nm)'))} and ClubSport DD+ ${mfEur(byModel('ClubSport DD+ (18 Nm)'))}; Moza R12 V2 ${mfEur(byModel('R12 V2'))}, R16 Ultra ${mfEur(byModel('R16 Ultra'))} and R21 Ultra ${mfEur(byModel('R21 Ultra'))}.</li>
<li><strong>PC, above €800:</strong> Moza R25 Ultra ${mfEur(byModel('R25 Ultra'))} and Fanatec Podium DD ${mfEur(byModel('Podium DD (25 Nm)'))}.</li>
</ul>
<p>Plan the mount as well. Moza asks R16 Ultra buyers to confirm “that the mounting solution can securely support a 16 N·m direct drive wheelbase”, and Fanatec says that for its Podium bases “it is particularly important to have a very strong sim cockpit”. Still deciding between direct drive and a belt wheel? Read <a href="/wheel-bases/direct-drive-vs-belt/">direct drive vs belt</a>.</p>
${cluster('/wheel-bases/moza-vs-fanatec/')}
${sources([...mf('Moza'), ...mf('Fanatec')].map((b) => [`${b.brand}: ${b.model}`, b.url]).concat([
  ['Moza Racing: PS5 racing wheels at TGS 2026', 'https://eu.mozaracing.com/blogs/news/moza-tgs-2026'],
  ['Moza support: wheel base FAQs', 'https://support.mozaracing.com/support/solutions/articles/70000627811-wheel-base-faqs'],
  ['Fanatec support: third-party steering wheels', 'https://help.fanatec.com/hc/en-us/articles/43787854674961-How-to-use-a-third-party-steering-wheel-with-Fanatec-wheel-bases'],
  ['Sim Racing Setup: using Moza and Fanatec together', 'https://simracingsetup.com/product-guides/fanatec-moza-compatibility/'],
  ['Fanatec: NM for sim racing – what is best?', 'https://www.fanatec.com/eu/en/explorer/products/racing-wheels-wheel-bases/nm-for-sim-racing-what-is-best/'],
]))}`,
});

// Hub /wheel-bases/ (SEO 20-12): GSC showed 'wheel bases' and 'sim racing wheel base' at position 75-80 with no page for them.
// Everything on it comes from BASES (maker pages, WB_CHECKED) or from the child pages; no new claims.
const BRANDS = ['Moza', 'Fanatec', 'Simucube', 'Asetek Racing', 'Logitech G', 'Thrustmaster'];
const range = (xs, f) => { const a = Math.min(...xs), b = Math.max(...xs); return a === b ? f(a) : `${f(a)} – ${f(b)}`; };
const nmF = (n) => `${n} Nm`;
const brandRow = (brand) => {
  const bs = BASES.filter((b) => b.brand === brand);
  const pf = ['PC', 'PlayStation', 'Xbox'].filter((p) => bs.some((b) => b.platforms.includes(p)));
  return `<tr><td>${brandLogo(brand)}<strong>${esc(brand)}</strong></td><td>${bs.length}</td><td>${range(bs.map((b) => b.nm), nmF)}</td><td>${range(bs.map((b) => b.price), eur)}</td><td>${pf.join(', ')}</td></tr>`;
};
const cheapestOn = (p) => [...BASES].filter((b) => b.platforms.includes(p)).sort((x, y) => x.price - y.price)[0];
const HUB_FAQ = [
  ['What is a wheel base in sim racing?', 'The wheel base is the motor unit your steering wheel clicks onto. It reads your steering and pushes back with force feedback. On a direct drive base the wheel sits straight on the motor shaft; cheaper wheels pass the force through a belt or gears.'],
  ['Which wheel base brand is best?', `No brand is best for everyone. Platform decides first: Simucube is PC only, while Fanatec, Logitech G, Thrustmaster and, since December 2026, Moza sell PlayStation-licensed bases. Then compare torque and price: our table of ${BASES.length} bases lists price per Nm, lowest first, and the order never depends on commission.`],
  ['How many Nm do I need?', 'For most sim racers 8 to 15 Nm is enough. Fanatec calls 10 to 15 Nm the sweet spot and says 8 Nm can be more than sufficient. Above 15 Nm, check that your desk, stand or cockpit can hold the base.'],
  ['What is the cheapest direct drive wheel base?', `In our table, the ${cheapest().brand} ${cheapest().model} at ${eur(cheapest().price)} (base only). For PlayStation, the cheapest are the ${cheapestOn('PlayStation').brand} ${cheapestOn('PlayStation').model} at ${eur(cheapestOn('PlayStation').price)} and, since ${MOZA_PS5.date}, Moza’s R5S Pro set at €${MOZA_PS5.r5s}.`],
];
export const wbHub = (() => {
  const p = page({
    path: '/wheel-bases/',
    title: 'Sim Racing Wheel Bases 2027: Every Brand Compared',
    h1: 'Sim racing wheel bases: brands, torque and prices',
    crumb: 'Wheel bases',
    keyword: 'sim racing wheel bases',
    description: `Sim racing wheel bases from Moza, Fanatec, Simucube, Asetek, Logitech G and Thrustmaster: ${BASES.length} direct drive bases by torque, platform and price.`,
    published: SEO20_DATE, updated: TAAL28_DATE,
    faq: HUB_FAQ,
    next: [['/wheel-bases/compare/', `Compare all ${BASES.length} wheel bases`], ['/rig-configurator/', 'Build your rig in the configurator'], ['/blog/best-direct-drive-wheel-base-under-500/', 'Best direct drive base under €500']],
    body: `<p class="lead">A wheel base is the motor your steering wheel clicks onto, and it decides how strong and detailed your force feedback feels. We compare ${BASES.length} direct drive wheel bases from six brands, from ${eur(cheapest().price)} to ${eur(Math.max(...BASES.map((b) => b.price)))} and from ${Math.min(...BASES.map((b) => b.nm))} to ${strongest().nm} Nm, using only the makers’ own product pages.</p>
<h2>Quick answers by platform</h2>
<ul>
<li><strong>PC:</strong> every brand works. The lowest regular price is the ${cheapestOn('PC').brand} ${cheapestOn('PC').model} at ${eur(cheapestOn('PC').price)}; the best price per Nm is the ${sortedBases()[0].brand} ${sortedBases()[0].model}.</li>
<li><strong>PlayStation 5:</strong> the base itself must be licensed. In our table ${(() => { const n = psBases().map((b) => `${b.brand} ${b.model}`); return n.length === 1 ? `that is ${n[0]}` : `those are ${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}`; })()}. Moza’s R16S Ultra (€${MOZA_PS5.r16s}) joined on ${MOZA_PS5.date}. More in <a href="/blog/ps5-direct-drive-wheels-2026/">PS5 direct drive wheels</a>.</li>
<li><strong>Xbox:</strong> usually through the steering wheel. Fanatec, Moza, Asetek Racing and Logitech G bases work on Xbox only with one of their Xbox-compatible wheels.</li>
<li><strong>Under €500:</strong> see the <a href="/blog/best-direct-drive-wheel-base-under-500/">best direct drive bases under €500</a>.</li>
</ul>
<h2>Wheel base brands at a glance</h2>
<div class="table-wrap wb-wrap"><table class="wb-table"><thead><tr><th scope="col">Brand</th><th scope="col">Bases</th><th scope="col">Torque (maker)</th><th scope="col">Regular price, EU store</th><th scope="col">Platforms</th></tr></thead>
<tbody>
${BRANDS.map(brandRow).join('\n')}
</tbody></table></div>
<p>Torque figures are the makers’ own and are not all measured the same way (“peak”, “holding”, “sustained”). Every model, with price per Nm and a platform filter, is in the <a href="/wheel-bases/compare/">full wheel base comparison</a>.</p>
<h2>Direct drive, belt or gear?</h2>
<p>Gear and belt wheels pass the motor’s force through gears or a belt and usually come with a wheel and pedals in the box. Fanatec says entry belt and gear systems typically run at around 2 to 3 Nm. A direct drive base puts the wheel straight on the motor shaft, which gives more torque and more detail, but the price is usually for the base alone. The full explanation is in <a href="/wheel-bases/direct-drive-vs-belt/">direct drive vs belt driven wheels</a>.</p>
<h2>How much torque you need</h2>
<p>For most drivers 8 to 15 Nm is plenty; modern GT and formula cars need less than rally or drift cars. More torque also asks more of your mount: Moza asks R16 Ultra buyers to confirm their mount can hold 16 N·m. Read <a href="/wheel-bases/how-much-torque/">how much torque you need for sim racing</a> before you pick a strong base.</p>
<h2>All wheel base guides</h2>
<ul>
<li><a href="/wheel-bases/compare/">Direct drive wheel base comparison</a>: all ${BASES.length} bases with torque, platform, price and price per Nm.</li>
<li><a href="/wheel-bases/moza-vs-fanatec/">Moza vs Fanatec</a>: the two biggest ranges side by side.</li>
<li><a href="/blog/best-direct-drive-wheel-base-under-500/">Best direct drive wheel base under €500</a>: picks for PC, PS5 and Xbox.</li>
<li><a href="/blog/ps5-direct-drive-wheels-2026/">PS5 direct drive wheels</a>: what works on PlayStation, including Moza’s new bases.</li>
<li><a href="/wheel-bases/how-much-torque/">How much torque do you need?</a> and <a href="/wheel-bases/direct-drive-vs-belt/">direct drive vs belt</a>.</li>
<li>Pedals and rigs: <a href="/blog/load-cell-pedals/">load cell pedals compared</a> and the <a href="/blog/sim-racing-cockpit-guide/">sim racing cockpit guide</a>.</li>
</ul>`,
  });
  return { ...p, schema: [...p.schema, { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Sim racing wheel base guides', itemListElement: ['/wheel-bases/compare/', '/wheel-bases/moza-vs-fanatec/', '/wheel-bases/how-much-torque/', '/wheel-bases/direct-drive-vs-belt/'].map((u, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE.domain + u })) }] };
})();

export const wheelBasePages = () => [wbHub, wbCompare, wbDdVsBelt, wbTorque, wbMozaFanatec];
