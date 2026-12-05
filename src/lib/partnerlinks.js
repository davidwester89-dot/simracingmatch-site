// Approved partner links. EMPTY until Partnermanager approves a programme for simracingmatch.com.
// The match must NEVER import this file.
export const PARTNERLINKS = {
  // Moza is not a partner: its manufacturer links stay neutral (11 Nov 2026).
  // Keep the existing GoAffPro → Impact disclosure order on /privacy/; no content or date change there.
  // Sim-Lab, own programme via GoAffPro (ref=SINRACINGMATCH, code as supplied), approved 28-10-2026.
  simlab: 'https://sim-lab.eu/?ref=SINRACINGMATCH',
  // PXN SIM Racing, Impact (sjv.io deep link, no ?ref=), approved 6-11-2026.
  pxn: 'https://pxnsimracing.sjv.io/7X6qgd',
  // Razer, Daisycon campaign 13299, media SimracingMatch 445229, approved 3-12-2026. Deep links keep si + wi.
  razer: 'https://lt45.net/c/?si=13299&li=1584209&wi=445229&ws=srm&dl=eu-en%2Fshop%2Faudio%2Fgaming-headsets',
  // Teufel (NL), Daisycon campaign 15574, media SimracingMatch 445229, approved 3-12-2026 (fr135.net). Deep links keep si + wi.
  teufel: 'https://fr135.net/c/?si=15574&li=1673006&wi=445229&ws=srm&dl=consono-25-concept-21-set-106297000',
  // Apex Sim Racing (US store, USD), own programme via GoAffPro (ref=20169), approved 3-12-2026. Product deep link = product URL + ?ref=20169 (tested 3-12).
  apex: 'https://www.apexsimracing.com/?ref=20169',
  // Simsonn (EU store, EUR), own programme via GoAffPro (ref=SIMRACINGMATCH), approved 5-12-2026. Product deep link = product URL + ?ref=SIMRACINGMATCH (tested 5-12).
  simsonn: 'https://www.simsonn.com/?ref=SIMRACINGMATCH',
};

// B: in-text partner links on an existing brand word (GB2 18-11-2026, MM-OK via Partnermanager; rules as SEO decision E-CTA-1 B).
// Kept apart from PARTNERLINKS: no new store button, no change to the privacy network list. The visible label inside the
// anchor is the disclosure, so a block with only B links gets no extra partner note (no new text, no date lift).
// Asetek SimSports, GoAffPro, reflink as supplied (Partnermanager, overzicht.md 18-11).
export const B_PARTNERLINKS = Object.freeze({ asetek: 'https://www.asetek.com/simsports/?aff=SIMRACINGMATCH' });
export const B_NAAM = Object.freeze({ asetek: 'Asetek' });
export const B_LABEL = ' (partner link)';
// Product deep links (Dave 3-12-2026: a partner link lands on the product the text is about, never on the home page).
// Asetek: GoAffPro reads ?aff= on every page (tested 3-12: product page sets ref=SIMRACINGMATCH).
export const ASETEK_PRODUCT = Object.freeze({
  dd10: 'https://www.asetek.com/simsports/product/asetek-racing-dd10-eu/',
  forte: 'https://www.asetek.com/simsports/product/forte-direct-drive-wheelbase-18nm/',
  initium: 'https://www.asetek.com/simsports/product/initium-direct-drive-wheelbase-eu/',
});
export const asetekProduct = (k) => {
  if (!ASETEK_PRODUCT[k]) throw new Error(`Unknown Asetek product ${k}`);
  return `${ASETEK_PRODUCT[k]}?aff=SIMRACINGMATCH`;
};
/** Impact deep link: same tracking link, ?u= = the product page (tested 3-12 for PXN). */
export const impactDeep = (link, url) => `${link}?u=${encodeURIComponent(url)}`;
export const PRODUCTLINKS = Object.freeze({
  pxnV10ProBundle: impactDeep(PARTNERLINKS.pxn, 'https://eu.e-pxn.com/products/pxn-v10-pro-bundle'),
  simlabP1xPro: 'https://sim-lab.eu/en-nl/products/p1x-pro-sim-racing-cockpit?ref=SINRACINGMATCH',
  asetekDd10: asetekProduct('dd10'),
});
/** Exactly the B links: rel sponsored + data-pos="mid" + visible label, no nested tags. Same rule as scripts/l7.config.mjs stripCta. */
export const B_RE = /<a\b(?=[^>]*\srel="sponsored nofollow noopener")(?=[^>]*\sdata-pos="mid")[^>]*>([^<]*?) \(partner link\)<\/a>/g;
/** html with every B link reduced to its existing word (markup and label removed). */
export const zonderB = (html) => html.replace(new RegExp(B_RE.source, B_RE.flags), '$1');
/** In-text partner link on an existing word. tekst = the word that is already there (default: brand name). */
export function bTekstlink(vendor, tekst, product) {
  const href = product ? asetekProduct(product) : B_PARTNERLINKS[vendor];
  if (!href) throw new Error(`bTekstlink: no B partner link for ${vendor}`);
  const t = tekst || B_NAAM[vendor];
  return `<a href="${href}" rel="sponsored nofollow noopener" target="_blank" data-vendor="${vendor}" data-cta="outbound" data-pos="mid">${t}${B_LABEL}</a>`;
}

// Neutral manufacturer exits for the five Moza wheel bases. Same EU pages as the sources.
// No referral parameters, sponsored rel or partner tracking (11 Nov 2026).
export const MOZA_EU_PRODUCT_EXITS = Object.freeze({
  'R9 V3': 'https://eu.mozaracing.com/products/r9-wheelbase',
  'R12 V2': 'https://eu.mozaracing.com/products/r12-wheelbase',
  'R16 Ultra': 'https://eu.mozaracing.com/products/r16-ultra',
  'R21 Ultra': 'https://eu.mozaracing.com/products/r21-ultra',
  'R25 Ultra': 'https://eu.mozaracing.com/products/r25-ultra',
});

const MOZA_EU_EXIT_RE = /^https:\/\/eu\.mozaracing\.com\/products\/([a-z0-9-]+)$/;

/** Exact EU product exit for a comparison model, or '' when this model has none. */
export function mozaEuProductExit(model, sourceUrl) {
  const href = MOZA_EU_PRODUCT_EXITS[model] || '';
  if (!href) return '';
  if (!MOZA_EU_EXIT_RE.test(href)) throw new Error(`Bad Moza EU product exit for ${model}`);
  if (sourceUrl != null && href !== sourceUrl) {
    throw new Error(`Moza EU product exit is not the same EU page as the source for ${model}`);
  }
  return href;
}

export function mozaExitSlug(href) {
  const m = String(href).match(MOZA_EU_EXIT_RE);
  return m ? m[1] : '';
}

/** Vendor key when href is an approved partner link. Exact URL first (Impact sjv.io without ?ref=); else same host + same ref (GoAffPro). */
export function partnerVendor(href) {
  let u; try { u = new URL(href); } catch { return ''; }
  for (const [vendor, p] of Object.entries(PARTNERLINKS)) {
    if (href === p) return vendor;
    if (href.startsWith(`${p}?u=`)) return vendor; // Impact deep link
    const q = new URL(p);
    const ref = q.searchParams.get('ref');
    if (ref != null && u.hostname === q.hostname && u.searchParams.get('ref') === ref) return vendor;
    const si = q.searchParams.get('si'); // Daisycon deep link: same campaign + same media
    if (si != null && u.hostname === q.hostname && u.searchParams.get('si') === si && u.searchParams.get('wi') === q.searchParams.get('wi')) return vendor;
  }
  return '';
}

export function uitgaand(href, { partner = false, label = 'Visit shop', vendor = 'external' } = {}) {
  if (partner) return { href, rel: 'sponsored nofollow noopener', partner: true, label, vendor };
  return { href, rel: 'noopener', partner: false, label, vendor };
}

/** Outbound button. Partner links get sponsored rel; track=false leaves a neutral link without click hooks. */
export function knop(href, pos, { partner = false, label = 'Visit shop', vendor = 'external', cls = 'btn', track = true } = {}) {
  const o = uitgaand(href, { partner, label, vendor });
  return `<a class="${cls}" href="${o.href}" rel="${o.rel}" target="_blank"${track ? ` data-vendor="${o.vendor}" data-pos="${pos}" data-cta="outbound"` : ''}${partner ? ` data-partner-slot="${o.vendor}"` : ''}>${o.label}</a>`;
}

/** Neutral comparison-table manufacturer exit; no partner status or click hooks. */
export function productExitAnchor(href) {
  return `<a href="${href}" rel="noopener" target="_blank">product page</a>`;
}

// Partner note: no label per button; exactly one short sentence right after each block (or paragraph/list) that
// contains a partner link (rel sponsored). Automatic: no partner link in a block, no sentence.
export const PARTNER_NOOT = 'Some links are partner links; this never affects the ranking.';
export const NOOT_HTML = `<p class="pnoot">${PARTNER_NOOT}</p>`;
// Partners first (Dave 2-12-2026): pages whose store list puts partners first get this shorter note instead.
export const PEERST_PADEN = new Set(['/wheel-bases/compare/', '/']);
export const NOOT_KORT = '<p class="pnoot">Some links are partner links.</p>';
// Footer (fine print, every page): the fuller disclosure, says what a partner link is (SC review e4176d2). The notes next to the buttons stay PARTNER_NOOT.
export const FOOTER_NOOT = 'Some links are partner links, which may earn us a commission; this never affects the match.';
const SPONSORED = /<a\s[^>]*rel="[^"]*\bsponsored\b/;
/** Eén blok als string: de zin erachter als er een partnerlink in staat. */
export const metNoot = (html) => (SPONSORED.test(zonderB(html)) ? html + NOOT_HTML : html);
/** Blokken (op class) met knoppen of links naar aanbieders. Het buitenste blok telt; binnen een blok komt geen tweede zin. */
export const BLOKKEN = ['out', 'pc-cta', 'table-wrap']; // table-wrap: tables with a partner button per row (Dave 3-12)
/** Begin en eind van elk blok in html (buitenste eerst), en of er een partnerlink in staat. kaal = ook <p>, <ul>, <ol> zonder class. */
export function partnerBlokken(html, { blokken = BLOKKEN, kaal = true } = {}) {
  const cls = `<(div|ol|ul|p|aside|section)\\s[^>]*class="(?:[^"]*\\s)?(?:${blokken.join('|')})(?:\\s[^"]*)?"[^>]*>`;
  const re = new RegExp(kaal ? `${cls}|<(p|ul|ol)>` : cls, 'g');
  const res = []; let m;
  while ((m = re.exec(html))) {
    const tag = m[1] || m[2];
    const t = new RegExp(`<${tag}\\b|</${tag}>`, 'g'); t.lastIndex = m.index;
    let d = 0, eind = -1, x;
    while ((x = t.exec(html))) { if (x[0][1] === '/') { if (--d === 0) { eind = x.index + x[0].length; break; } } else d++; }
    if (eind < 0) continue;
    res.push({ start: m.index, end: eind, partner: SPONSORED.test(zonderB(html.slice(m.index, eind))) }); // B links carry their own label
    re.lastIndex = eind;
  }
  return res;
}
/** Hele pagina: precies één zin direct na elk blok met een partnerlink. */
export function partnerNoten(html, opts) {
  let out = '', i = 0;
  for (const b of partnerBlokken(html, opts)) if (b.partner && !html.startsWith(NOOT_HTML, b.end)) { out += html.slice(i, b.end) + NOOT_HTML; i = b.end; }
  return out + html.slice(i);
}

// Amazon (Amazon Associates US store ID matchcheck20-20, Global Earning on for 10 countries, 4 Dec 2026).
// amazon.com links send visitors from UK/DE/NL/FR/IT/ES/PL/SE/CA to their own Amazon store (same or matched product).
// ASINs were checked on amazon.nl 2 Dec 2026. No Amazon prices or images (API only).
// Never affects the match or ranking. The links sit in <p class="out">, so partnerNoten() adds the usual partner note right after it.
export const AMAZON_TAG = 'matchcheck20-20';
export const AMAZON_NOOT = 'As an Amazon Associate we earn from qualifying purchases.';
export const AMAZON = {
  B0F94B7PTB: 'Fanatec Gran Turismo DD Pro (base and pedals)',
  B0FKGV88JX: 'Logitech G RS50 System',
  B0F94F27XV: 'Fanatec CSL Elite Pedals V2',
  B0FKGWRQ29: 'Logitech G RS Pedals',
  B07W5JKTTH: 'Logitech G PRO Racing Pedals',
  B0FKGDN7H6: 'Moza CRP2',
  B0G3PW11ZD: 'Thrustmaster Raceline Pedals III LC',
}; // all checked on amazon.nl 2 Dec 2026 (in stock)
export const amazonUrl = (asin) => `https://www.amazon.com/dp/${asin}?tag=${AMAZON_TAG}`;
/** Block with Amazon product links (rel sponsored nofollow) and the required Amazon sentence. */
export function amazonBlok(asins, pos) {
  for (const a of asins) if (!AMAZON[a]) throw new Error('Unknown ASIN ' + a);
  const links = asins.map((a) => `<a href="${amazonUrl(a)}" rel="sponsored nofollow noopener" target="_blank" data-vendor="amazon" data-pos="${pos}" data-cta="outbound">${AMAZON[a]}</a>`).join(' · ');
  return `<div class="amz"><p class="out"><strong>On Amazon:</strong> ${links}</p><p class="pnoot">${AMAZON_NOOT}</p></div>`;
}
