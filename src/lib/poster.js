// Poster renderer shared by the shop (SVG previews) and the print worker (PDF).
// Units: millimetres. Origin top-left.

export const STYLES = {
  night: { label: 'Night', bg: '#0d0e11', line: '#f3efe6', accent: '#e63b2e', text: '#f3efe6', mute: '#8b8a86' },
  paper: { label: 'Paper', bg: '#f3efe6', line: '#121317', accent: '#e63b2e', text: '#121317', mute: '#6d6b66' },
  kerb:  { label: 'Kerb',  bg: '#f3efe6', line: '#e63b2e', kerb: '#ffffff', accent: '#121317', text: '#121317', mute: '#6d6b66' },
  racing: { label: 'Racing Green', bg: '#123526', line: '#efe6cf', accent: '#d9a441', text: '#efe6cf', mute: '#9fb0a4' },
};

// eur = consumer price incl. VAT and shipping. Shared by the shop pages and the checkout worker.
export const SIZES = {
  '30x40': { w: 300, h: 400, label: '30 × 40 cm', in: '12 × 16 in', eur: 34 },
  '50x70': { w: 500, h: 700, label: '50 × 70 cm', in: '20 × 28 in', eur: 49 },
  '70x100': { w: 700, h: 1000, label: '70 × 100 cm', in: '28 × 40 in', eur: 69 },
};

// Optional frame (Gelato classic wooden frame, 12 x 22 mm, pine, plexiglass; since 28-12-2026 the mounted product, so the poster ships inside the frame). 'oak' is only the stored key: the wood is pine in its natural colour. eur = full price incl. frame, VAT and shipping.
export const FRAMES = {
  none: { label: 'No frame' },
  black: { label: 'Black frame', color: '#141414' },
  white: { label: 'White frame', color: '#f4f4f2' },
  oak: { label: 'Natural wood frame', color: '#c69c6d' },
};
export const FRAMED_EUR = { '30x40': 69, '50x70': 129, '70x100': 189 };

// Other products with the same artwork. size = print-file format (FORMATS), style = forced style or null (free choice).
export const PRODUCTS = {
  poster: { label: 'Poster' },
  mug: { label: 'Mug', eur: 25, size: 'mug', style: null },
  bottle: { label: 'Water bottle', eur: 39, size: 'bottle', style: null },
  tote: { label: 'Tote bag', eur: 39, size: 'tote', style: 'night' },
  case: { label: 'Phone case', eur: 35, size: 'case', style: null },
};
// Products that are off both shops (SimracingMatch and GoodFellas). Mug and bottle: since 28-12-2026, until a supplier gives the written
// declaration for food contact, lead and cadmium that a seller of drinkware must have. To put them back: empty this list, build SimracingMatch,
// run scripts/gf-shop/build.mjs, roll out worker/prints and put the mug and bottle back in GoodFellas merch.html + en/merch.html (git history, 28-12-2026).
export const PAUSED = ['mug', 'bottle'];
export const onSale = (product) => !PAUSED.includes(String(product).replace(/^gf-/, ''));
export const SALE_PRODUCTS = Object.fromEntries(Object.entries(PRODUCTS).filter(([k]) => onSale(k)));
// "a, b and c" from the items that are for sale: listSale({ mug: 'mug', tote: 'tote bag' }, 'and').
export const listSale = (items, word) => Object.entries(items).filter(([k]) => onSale(k)).map(([, v]) => v).join(', ').replace(/, ([^,]*)$/, ` ${word} $1`);
// Print formats for non-poster products (mm). tote: printed on a black bag, so no background. case: wrap file, artwork kept clear of the camera.
export const FORMATS = {
  tote: { w: 300, h: 400, noBg: true, bleed: 0 },
  case: { w: 90, h: 170, top: 52, bottom: 14, bleed: 0 },
  // Wrap files: background over the full wrap, the poster artwork in one or more panels (mm offsets in the file).
  // mug: 11 oz, panels sit on both sides so left- and right-handers see the circuit. bottle: 20 oz, front = file centre.
  mug: { w: 204, h: 100, bleed: 0, panels: [{ x: 17, y: 0, w: 68, h: 100, margin: 8 }, { x: 119, y: 0, w: 68, h: 100, margin: 8 }] },
  bottle: { w: 212, h: 195, bleed: 0, panels: [{ x: 75, y: 22, w: 62, h: 150, margin: 5 }] },
};
const CM = (b, m, label) => [`${b}_${m}`, label];
export const CASE_MODELS = Object.fromEntries([
  ...['16promax', '16pro', '16plus', '16', '15promax', '15pro', '15plus', '15', '14promax', '14pro', '14plus', '14', '13promax', '13pro', '13', '13mini', '12promax', '12pro', '12', '12mini']
    .map((m) => CM('apple', 'iphone-' + m, 'iPhone ' + m.replace('promax', ' Pro Max').replace('pro', ' Pro').replace('plus', ' Plus').replace('mini', ' mini'))),
  ...['23ultra', '23plus', '23', '22ultra', '22plus', '22', '21ultra', '21plus', '21']
    .map((m) => CM('samsung', 'galaxy-s' + m, 'Galaxy S' + m.replace('ultra', ' Ultra').replace('plus', '+'))),
]);
export const priceFor = (size, frame, product = 'poster') => {
  if (PRODUCTS[product] && PRODUCTS[product].eur) return PRODUCTS[product].eur;
  return frame && frame !== 'none' && FRAMES[frame] ? FRAMED_EUR[size] : (SIZES[size] || {}).eur;
};

// Countries we ship to (Gelato prints locally in most of these). Prices include shipping.
export const COUNTRIES = {
  AT: 'Austria', BE: 'Belgium', BG: 'Bulgaria', HR: 'Croatia', CY: 'Cyprus', CZ: 'Czechia', DK: 'Denmark', EE: 'Estonia', FI: 'Finland', FR: 'France',
  DE: 'Germany', GR: 'Greece', HU: 'Hungary', IE: 'Ireland', IT: 'Italy', LV: 'Latvia', LT: 'Lithuania', LU: 'Luxembourg', MT: 'Malta', NL: 'Netherlands',
  PL: 'Poland', PT: 'Portugal', RO: 'Romania', SK: 'Slovakia', SI: 'Slovenia', ES: 'Spain', SE: 'Sweden', GB: 'United Kingdom', CH: 'Switzerland', NO: 'Norway',
  US: 'United States', CA: 'Canada', AU: 'Australia',
};
export const NEEDS_STATE = new Set(['US', 'CA', 'AU']);

export function fmtCoord(lat, lon) {
  return `${Math.abs(lat).toFixed(4)}°${lat >= 0 ? 'N' : 'S'}  ·  ${Math.abs(lon).toFixed(4)}°${lon >= 0 ? 'E' : 'W'}`;
}

function clean(s, max) {
  return String(s || '').replace(/[^\p{L}\p{N} .,:'#&+\-]/gu, '').slice(0, max).trim();
}

// Build a resolution-independent layout for a track poster.
export function layout(track, { size = '50x70', style = 'night', driver = '', laptime = '', car = '' } = {}, panel = null) {
  const S = panel || SIZES[size] || FORMATS[size] || SIZES['50x70'];
  const st = STYLES[style] || STYLES.night;
  const W = S.w, H = S.h, u = W / 100; // u = 1% of width
  const margin = (S.margin != null ? S.margin : 12) * u;
  const top = S.top ? S.top + 2 * u : 18 * u;
  const boxW = W - 2 * margin;
  const Hb = H - (S.bottom || 0); // usable bottom edge for text
  const boxH = Hb - top - 34 * u;
  const scale = Math.min(boxW / track.w, boxH / track.h);
  const ox = (W - track.w * scale) / 2;
  const oy = top + (boxH - track.h * scale) / 2;
  const pts = track.pts.map(([x, y]) => [ox + x * scale, oy + y * scale]);
  const path = 'M' + pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' L') + ' Z';
  const p = {
    driver: clean(driver, 28).toUpperCase(),
    laptime: clean(laptime, 12),
    car: clean(car, 4),
  };
  const km = track.length_m ? `${(track.length_m / 1000).toFixed(3)} KM` : '';
  const meta = [fmtCoord(track.lat, track.lon), km].filter(Boolean).join('  ·  ');
  const personal = p.driver || p.laptime;
  const personalLine = [p.car && `#${p.car}`, p.driver, p.laptime && `PB ${p.laptime}`].filter(Boolean).join('  ·  ');
  return {
    W, H, st, u, path, start: pts[0], noBg: !!S.noBg, bleed: S.bleed,
    strokeW: 1.7 * u,
    texts: [
      { x: W / 2, y: S.top ? S.top - 1.5 * u : 11 * u, size: 2.2 * u, color: st.mute, weight: 'medium', spacing: 0.6 * u, t: `${track.country.toUpperCase()}${track.opened ? '  ·  EST. ' + track.opened : ''}` },
      { x: W / 2, y: Hb - 15 * u - (personal ? 3.5 * u : 0), size: 7.2 * u, color: st.text, weight: 'bold', spacing: 0.5 * u, t: track.title.toUpperCase() },
      { x: W / 2, y: Hb - 8.6 * u - (personal ? 3.5 * u : 0), size: 2 * u, color: st.mute, weight: 'medium', spacing: 0.45 * u, t: meta },
      ...(personal ? [{ x: W / 2, y: Hb - 6 * u, size: 2.6 * u, color: st.accent === '#121317' ? st.line : st.accent, weight: 'bold', spacing: 0.5 * u, t: personalLine }] : []),
    ],
    rule: { x1: W / 2 - 6 * u, x2: W / 2 + 6 * u, y: Hb - 12.4 * u - (personal ? 3.5 * u : 0), w: 0.35 * u, color: st.accent === '#121317' ? st.line : st.accent },
  };
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Panels of a wrap format, or the whole sheet as one panel.
function panelsOf(opts) {
  const F = FORMATS[opts.size];
  return F && F.panels ? F.panels : null;
}

export function toSVG(track, opts = {}, { fontFamily = "'Barlow Condensed', 'Arial Narrow', sans-serif", pxWidth } = {}) {
  const panels = panelsOf(opts);
  const F = panels ? FORMATS[opts.size] : null;
  const parts = panels ? panels.map((p) => ({ L: layout(track, opts, { ...p, bleed: 0 }), dx: p.x, dy: p.y })) : [{ L: layout(track, opts), dx: 0, dy: 0 }];
  const { st } = parts[0].L;
  const W = F ? F.w : parts[0].L.W, H = F ? F.h : parts[0].L.H;
  const dims = pxWidth ? ` width="${pxWidth}" height="${Math.round(pxWidth * H / W)}"` : '';
  const body = parts.map(({ L, dx, dy }) => {
    const { u } = L;
    const kerb = st.kerb
      ? `<path d="${L.path}" fill="none" stroke="${st.kerb}" stroke-width="${(L.strokeW * 0.62).toFixed(2)}" stroke-dasharray="${(1.6 * u).toFixed(2)} ${(1.6 * u).toFixed(2)}" stroke-linejoin="round"/>`
      : '';
    const texts = L.texts.map((t) => `<text x="${t.x}" y="${t.y}" fill="${t.color}" font-family="${fontFamily}" font-weight="${t.weight === 'bold' ? 700 : 500}" font-size="${t.size.toFixed(2)}" letter-spacing="${t.spacing.toFixed(2)}" text-anchor="middle">${esc(t.t)}</text>`).join('');
    return (dx || dy ? `<g transform="translate(${dx} ${dy})">` : '') +
      `<path d="${L.path}" fill="none" stroke="${st.line}" stroke-width="${L.strokeW.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/>` + kerb +
      `<circle cx="${L.start[0].toFixed(2)}" cy="${L.start[1].toFixed(2)}" r="${(1.5 * u).toFixed(2)}" fill="${st.accent === '#121317' ? '#121317' : st.accent}"/>` +
      `<line x1="${L.rule.x1}" y1="${L.rule.y}" x2="${L.rule.x2}" y2="${L.rule.y}" stroke="${L.rule.color}" stroke-width="${L.rule.w}"/>` +
      texts + (dx || dy ? '</g>' : '');
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"${dims} role="img" aria-label="${esc(track.title)} circuit poster">` +
    (parts[0].L.noBg && !F ? '' : `<rect width="${W}" height="${H}" fill="${st.bg}"/>`) + body + `</svg>`;
}

// PDF print file via pdf-lib. fonts = { bold: Uint8Array, medium: Uint8Array }
// bleedMm adds background bleed around the trim size.
export async function toPDF(track, opts, { PDFLib, fontkit, fonts, bleedMm = 3 }) {
  const { PDFDocument, rgb } = PDFLib;
  const panels = panelsOf(opts);
  const F = panels ? FORMATS[opts.size] : null;
  const parts = panels ? panels.map((p) => ({ L: layout(track, opts, { ...p, bleed: 0 }), dx: p.x, dy: p.y })) : [{ L: layout(track, opts), dx: 0, dy: 0 }];
  const { st } = parts[0].L;
  const W = F ? F.w : parts[0].L.W, H = F ? F.h : parts[0].L.H;
  const MM = 72 / 25.4;
  const b = F ? (F.bleed || 0) : parts[0].L.bleed != null ? parts[0].L.bleed : bleedMm;
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const fBold = await doc.embedFont(fonts.bold, { subset: true });
  const fMed = await doc.embedFont(fonts.medium, { subset: true });
  doc.setTitle(`${track.title} circuit poster`);
  const page = doc.addPage([(W + 2 * b) * MM, (H + 2 * b) * MM]);
  const hex = (h) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
  const PH = (H + 2 * b) * MM;
  if (!parts[0].L.noBg || F) page.drawRectangle({ x: 0, y: 0, width: (W + 2 * b) * MM, height: PH, color: hex(st.bg) });
  for (const { L, dx, dy } of parts) {
    const ox = b + dx, oy = b + dy;
    // drawSvgPath: origin at given x,y (top-left of svg space), y axis flipped automatically.
    const svgOpts = { x: ox * MM, y: PH - oy * MM, scale: MM };
    page.drawSvgPath(L.path, { ...svgOpts, borderColor: hex(st.line), borderWidth: L.strokeW, borderLineCap: 1 });
    if (st.kerb) {
      page.drawSvgPath(L.path, { ...svgOpts, borderColor: hex(st.kerb), borderWidth: L.strokeW * 0.62, borderDashArray: [1.6 * L.u, 1.6 * L.u] });
    }
    page.drawCircle({ x: (ox + L.start[0]) * MM, y: PH - (oy + L.start[1]) * MM, size: 1.5 * L.u * MM, color: hex(st.accent === '#121317' ? '#121317' : st.accent) });
    page.drawLine({ start: { x: (ox + L.rule.x1) * MM, y: PH - (oy + L.rule.y) * MM }, end: { x: (ox + L.rule.x2) * MM, y: PH - (oy + L.rule.y) * MM }, thickness: L.rule.w * MM, color: hex(L.rule.color) });
    for (const t of L.texts) {
      const font = t.weight === 'bold' ? fBold : fMed;
      const size = t.size * MM;
      const chars = [...t.t];
      const spacing = t.spacing * MM;
      const width = font.widthOfTextAtSize(t.t, size) + spacing * (chars.length - 1);
      let x = (ox + t.x) * MM - width / 2;
      const y = PH - (oy + t.y) * MM;
      for (const ch of chars) {
        page.drawText(ch, { x, y, size, font, color: hex(t.color) });
        x += font.widthOfTextAtSize(ch, size) + spacing;
      }
    }
  }
  return doc.save();
}

// Product photo mockups for wrap products: the wrap file is mapped onto the bare product in a keyed photo
// (green areas made transparent), in photo pixels. mug: cylinder seen from the front (fc = file mm at the centre
// of the body, Rf = radius in file mm). bottle: near-flat front.
export const MOCKS = {
  mug: { vw: 2200, vh: 2050, photo: '/img/prints/mug-photo.webp', y: 225, h: 1695, cx: 1397, R: 667, fc: 49.5, Rf: 35.3 },
  bottle: { vw: 1200, vh: 2400, photo: '/img/prints/bottle-photo.webp', x: 313, y: 588, w: 575, h: 1697, vb: [75.1, 2.4, 61.9, 190.2] },
};

let mockN = 0;
export function mockSVG(track, opts = {}, svgOpts = {}) {
  const M = MOCKS[opts.size];
  const F = FORMATS[opts.size];
  const art = toSVG(track, opts, svgOpts).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const id = `art-${opts.size}-${++mockN}`;
  let slices = '';
  if (M.R) {
    const N = 48, f0 = Math.max(0, M.fc - M.Rf * Math.PI / 2), f1 = Math.min(F.w, M.fc + M.Rf * Math.PI / 2);
    const X = (f) => M.cx + M.R * Math.sin((f - M.fc) / M.Rf);
    for (let i = 0; i < N; i++) {
      const a = f0 + (f1 - f0) * i / N, b = f0 + (f1 - f0) * (i + 1) / N;
      const xa = X(a), xb = X(b);
      const k = (xb - xa + 3) / (xb - xa); // 3 px overlap against seams, content extended to match
      slices += `<svg x="${xa.toFixed(1)}" y="${M.y}" width="${(xb - xa + 3).toFixed(1)}" height="${M.h}" viewBox="${a.toFixed(3)} 0 ${((b - a) * k).toFixed(3)} ${F.h}" preserveAspectRatio="none"><use href="#${id}"/></svg>`;
    }
    slices = `<rect x="${M.cx - M.R}" y="${M.y}" width="${2 * M.R}" height="${M.h}" fill="${(STYLES[opts.style] || STYLES.night).bg}"/>` + slices;
  } else {
    slices = `<svg x="${M.x}" y="${M.y}" width="${M.w}" height="${M.h}" viewBox="${M.vb.join(' ')}" preserveAspectRatio="none"><use href="#${id}"/></svg>`;
  }
  const L = M.R ? M.cx - M.R : M.x, W = M.R ? 2 * M.R : M.w, T = M.y, H = M.h;
  const shade = `<linearGradient id="sh-${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity=".07"/><stop offset=".85" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${M.vw} ${M.vh}" role="img" aria-label="${esc(track.title)} circuit ${opts.size}"><defs><g id="${id}">${art}</g>${shade}</defs>` +
    slices + `<rect x="${L}" y="${T}" width="${W}" height="${H}" fill="url(#sh-${id})"/><image href="${M.photo}" width="${M.vw}" height="${M.vh}"/></svg>`;
}
