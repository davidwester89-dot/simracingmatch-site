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

// Optional frame (Gelato wooden frame, plexiglass). eur = full price incl. frame, VAT and shipping.
export const FRAMES = {
  none: { label: 'No frame' },
  black: { label: 'Black frame', color: '#141414' },
  white: { label: 'White frame', color: '#f4f4f2' },
  oak: { label: 'Oak frame', color: '#c69c6d' },
};
export const FRAMED_EUR = { '30x40': 69, '50x70': 129, '70x100': 189 };

// Other products with the same artwork. size = print-file format (FORMATS), style = forced style or null (free choice).
export const PRODUCTS = {
  poster: { label: 'Poster' },
  tote: { label: 'Tote bag', eur: 39, size: 'tote', style: 'night' },
  case: { label: 'Phone case', eur: 35, size: 'case', style: null },
};
// Print formats for non-poster products (mm). tote: printed on a black bag, so no background. case: wrap file, artwork kept clear of the camera.
export const FORMATS = {
  tote: { w: 300, h: 400, noBg: true, bleed: 0 },
  case: { w: 90, h: 170, top: 52, bottom: 14, bleed: 0 },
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
export function layout(track, { size = '50x70', style = 'night', driver = '', laptime = '', car = '' } = {}) {
  const S = SIZES[size] || FORMATS[size] || SIZES['50x70'];
  const st = STYLES[style] || STYLES.night;
  const W = S.w, H = S.h, u = W / 100; // u = 1% of width
  const margin = 12 * u;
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

export function toSVG(track, opts = {}, { fontFamily = "'Barlow Condensed', 'Arial Narrow', sans-serif", pxWidth } = {}) {
  const L = layout(track, opts);
  const { W, H, st, u } = L;
  const dims = pxWidth ? ` width="${pxWidth}" height="${Math.round(pxWidth * H / W)}"` : '';
  const kerb = st.kerb
    ? `<path d="${L.path}" fill="none" stroke="${st.kerb}" stroke-width="${(L.strokeW * 0.62).toFixed(2)}" stroke-dasharray="${(1.6 * u).toFixed(2)} ${(1.6 * u).toFixed(2)}" stroke-linejoin="round"/>`
    : '';
  const texts = L.texts.map((t) => `<text x="${t.x}" y="${t.y}" fill="${t.color}" font-family="${fontFamily}" font-weight="${t.weight === 'bold' ? 700 : 500}" font-size="${t.size.toFixed(2)}" letter-spacing="${t.spacing.toFixed(2)}" text-anchor="middle">${esc(t.t)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"${dims} role="img" aria-label="${esc(track.title)} circuit poster">` +
    (L.noBg ? '' : `<rect width="${W}" height="${H}" fill="${st.bg}"/>`) +
    `<path d="${L.path}" fill="none" stroke="${st.line}" stroke-width="${L.strokeW.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/>` + kerb +
    `<circle cx="${L.start[0].toFixed(2)}" cy="${L.start[1].toFixed(2)}" r="${(1.5 * u).toFixed(2)}" fill="${st.accent === '#121317' ? '#121317' : st.accent}"/>` +
    `<line x1="${L.rule.x1}" y1="${L.rule.y}" x2="${L.rule.x2}" y2="${L.rule.y}" stroke="${L.rule.color}" stroke-width="${L.rule.w}"/>` +
    texts + `</svg>`;
}

// PDF print file via pdf-lib. fonts = { bold: Uint8Array, medium: Uint8Array }
// bleedMm adds background bleed around the trim size.
export async function toPDF(track, opts, { PDFLib, fontkit, fonts, bleedMm = 3 }) {
  const { PDFDocument, rgb } = PDFLib;
  const L = layout(track, opts);
  const { W, H, st } = L;
  const MM = 72 / 25.4;
  const b = L.bleed != null ? L.bleed : bleedMm;
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const fBold = await doc.embedFont(fonts.bold, { subset: true });
  const fMed = await doc.embedFont(fonts.medium, { subset: true });
  doc.setTitle(`${track.title} circuit poster`);
  const page = doc.addPage([(W + 2 * b) * MM, (H + 2 * b) * MM]);
  const hex = (h) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
  const PH = (H + 2 * b) * MM;
  if (!L.noBg) page.drawRectangle({ x: 0, y: 0, width: (W + 2 * b) * MM, height: PH, color: hex(st.bg) });
  // drawSvgPath: origin at given x,y (top-left of svg space), y axis flipped automatically.
  const svgOpts = { x: b * MM, y: PH - b * MM, scale: MM };
  page.drawSvgPath(L.path, { ...svgOpts, borderColor: hex(st.line), borderWidth: L.strokeW, borderLineCap: 1 });
  if (st.kerb) {
    page.drawSvgPath(L.path, { ...svgOpts, borderColor: hex(st.kerb), borderWidth: L.strokeW * 0.62, borderDashArray: [1.6 * L.u, 1.6 * L.u] });
  }
  page.drawCircle({ x: (b + L.start[0]) * MM, y: PH - (b + L.start[1]) * MM, size: 1.5 * L.u * MM, color: hex(st.accent === '#121317' ? '#121317' : st.accent) });
  page.drawLine({ start: { x: (b + L.rule.x1) * MM, y: PH - (b + L.rule.y) * MM }, end: { x: (b + L.rule.x2) * MM, y: PH - (b + L.rule.y) * MM }, thickness: L.rule.w * MM, color: hex(L.rule.color) });
  for (const t of L.texts) {
    const font = t.weight === 'bold' ? fBold : fMed;
    const size = t.size * MM;
    const chars = [...t.t];
    const spacing = t.spacing * MM;
    const width = font.widthOfTextAtSize(t.t, size) + spacing * (chars.length - 1);
    let x = (b + t.x) * MM - width / 2;
    const y = PH - (b + t.y) * MM;
    for (const ch of chars) {
      page.drawText(ch, { x, y, size, font, color: hex(t.color) });
      x += font.widthOfTextAtSize(ch, size) + spacing;
    }
  }
  return doc.save();
}
