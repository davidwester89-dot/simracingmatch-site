// Aankleding van alle pagina's behalve de homepage (28-12-2026): een kop met beeld, beeld op de kaarten en een
// slotblok met beeld. Draait als laatste stap van de build over de html; de tekst en de volgorde van de tekst blijven gelijk.
// Alles wat erbij komt staat tussen <!--a--> en <!--/a-->, zodat de L7-check het als vormgeving herkent (geen nieuwe datum).
// Welk beeld waar hoort, staat in aankleding.config.mjs. Een nieuwe pagina krijgt vanzelf een beeld op basis van haar adres.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { REGELS, MIDDEN, SLOT, KAART_OVERSLAAN, EIGEN } from './aankleding.config.mjs';

const MAP = 'src/assets/img/kop';
const A = '<!--a-->', Z = '<!--/a-->';
const LEEG = new Set(['img', 'input', 'br', 'hr', 'source', 'meta', 'link', 'path', 'rect', 'circle', 'line', 'polyline', 'polygon', 'ellipse', 'col', 'wbr', 'use']);

// Breedte en hoogte uit de webp zelf, zodat de pagina niet verspringt tijdens het laden.
const maten = new Map();
function maat(bestand) {
  if (!maten.has(bestand)) {
    const d = readFileSync(join(MAP, bestand)), soort = d.toString('latin1', 12, 16);
    const n = soort === 'VP8X' ? [1 + d.readUIntLE(24, 3), 1 + d.readUIntLE(27, 3)] : soort === 'VP8L' ? [(d.readUInt32LE(21) & 0x3fff) + 1, ((d.readUInt32LE(21) >> 14) & 0x3fff) + 1] : [d.readUInt16LE(26) & 0x3fff, d.readUInt16LE(28) & 0x3fff];
    maten.set(bestand, n);
  }
  return maten.get(bestand);
}
const beeld = (base, naam, { klas = '', eerst = false, klein = false } = {}) => {
  const f = `${naam}${klein ? '-k' : ''}.webp`, [w, h] = maat(f);
  return `<img${klas ? ` class="${klas}"` : ''} src="${base}/img/kop/${f}" width="${w}" height="${h}" alt="" ${eerst ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};

export const beeldVoor = (pad) => { const r = REGELS.find(([re]) => re.test(pad)); return r && r[1]; };
const klas = (attr) => (attr.match(/class="([^"]*)"/) || [, ''])[1].split(/\s+/);

/** Elementen van het bovenste niveau in een stuk html: { tag, attr, van, tot }. */
export function stukken(b) {
  const uit = []; let diep = 0, kop;
  for (const m of b.matchAll(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>|<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g)) {
    if (!m[3]) continue;
    const tag = m[3].toLowerCase();
    if (m[2]) { diep--; if (diep === 0) uit.push({ ...kop, tot: m.index + m[0].length }); if (diep < 0) break; continue; }
    if (diep === 0) kop = { tag, attr: m[4], van: m.index };
    if (LEEG.has(tag) || m[4].endsWith('/')) { if (diep === 0) uit.push({ ...kop, tot: m.index + m[0].length }); continue; }
    diep++;
  }
  return uit;
}

const IN_KOP = new Set(['phead', 'cel-logo', 'src', 'stamp', 'post-meta', 'lead', 'topofferte', 'actions', 'matchcta', 'pnoot']);

/** html = de hele pagina, pad = '/gidsen/' enzovoort. */
export function kleedAan(html, pad, base = '') {
  if (pad === '/' || !/<main\b/.test(html)) return html;
  const naam = beeldVoor(pad);
  if (!naam) return html;
  if (EIGEN.voor) html = EIGEN.voor(html, pad);
  // Kop: kruimelpad, titel, auteur, datum, korte inleiding en de knop eronder.
  html = html.replace(/(<main\b[^>]*>\s*(?:<!--[\s\S]*?-->\s*)*<div class="wrap">\s*)(<nav class="crumbs"[\s\S]*?<\/nav>)(\s*)(<(?:article|section)\b[^>]*>\s*)?/, (_, voor, nav, wit, art = '') => `${voor}${art}\u0001${nav}${wit}\u0002`);
  const i = html.indexOf('\u0001'), j = html.indexOf('\u0002');
  if (i < 0) return html;
  if (/<figure[^>]*post-hero/.test(html)) html = html.replace(/[\u0001\u0002]/g, ''); // artikel met een eigen grote foto onder de titel: geen tweede beeld in de kop
  else {
    const rest = html.slice(j + 1); let tot = 0, titel = false;
    for (const e of stukken(rest)) {
      const k = klas(e.attr);
      if (e.tag === 'h1' || k.includes('article-head')) titel = true;
      else if (!k.some((x) => IN_KOP.has(x)) || (titel === false && !/phead|cel-logo/.test(k.join(' ')))) break;
      tot = e.tot;
      if (k.includes('pnoot') || k.includes('actions') && !/^\s*<p class="pnoot/.test(rest.slice(tot)) || k.includes('lead') && !/^\s*<(div class="(actions|matchcta)|p class="(src|stamp|post-meta|topofferte)|figure)/.test(rest.slice(tot))) break;
    }
    if (!titel) return html.replace(/[\u0001\u0002]/g, '');
    html = `${html.slice(0, i)}${A}<div class="kopb${naam.startsWith('foto') ? ' foto' : ''}"><div class="kopb-in"><div class="kopb-t">${Z}${html.slice(i + 1, j)}${rest.slice(0, tot)}${A}</div><div class="kopb-b">${beeld(base, naam, { eerst: true })}</div></div></div>${Z}${rest.slice(tot)}`;
  }
  // Kaarten: het beeld van de pagina waar de kaart heen gaat.
  if (!KAART_OVERSLAAN.test(pad)) html = html.replace(/<a class="card[^"]*" href="([^"#?]+)"[^>]*>(?!\s*<(?:img|span class="vsl))/g, (t, h) => {
    const n = beeldVoor(h.startsWith(base) ? h.slice(base.length) : h);
    return n && h.startsWith('/') ? `${t}${A}<span class="kaartb">${beeld(base, n, { klein: true })}</span>${Z}` : t;
  });
  // Halverwege een artikel: een groot beeld bij het onderwerp, vóór het derde kopje.
  const m = MIDDEN.find(([re]) => re.test(pad));
  if (m && m[1] && m[1] !== naam) {
    let n = 0; const kopjes = [...html.matchAll(/<h2\b/g)].map((x) => x.index), art = html.indexOf('<article'), einde = html.indexOf('</article>');
    const eigen = kopjes.filter((x) => art >= 0 && x > art && x < einde);
    if (eigen.length >= 5) { n = eigen.slice(2, -1).find((x) => opTopniveau(html, art, x)); if (n) html = `${html.slice(0, n)}${A}<div class="middenb">${beeld(base, m[1])}</div>${Z}${html.slice(n)}`; }
  }
  // Slotblok: staat er onderaan al een blok met een knop, dan krijgt dat een beeld. Anders komt er een blok bij.
  const s = SLOT.beeld && !(SLOT.overslaan && SLOT.overslaan.test(pad)) && SLOT.beeld(pad);
  if (s) {
    const l = [...html.matchAll(new RegExp(`<(div|aside|section) class="(?:${SLOT.klassen || 'cta'})(?: [^"]*)?"[^>]*>`, 'g'))].filter((m) => { const b = stukken(html.slice(m.index))[0]; return b && /class="btn/.test(html.slice(m.index, m.index + b.tot)); }).at(-1), plaatje = `<span class="slotb-b">${beeld(base, s)}</span>`;
    const blok = SLOT.blok(pad, base), voet = html.search(SLOT.voor || /<p class="report">/), eind = html.indexOf('</main>');
    if (l && l.index > eind - (eind - html.indexOf('<main')) * 0.45) html = `${html.slice(0, l.index)}${l[0]}${A}${plaatje}${Z}${html.slice(l.index + l[0].length)}`;
    else if (voet > 0) html = `${html.slice(0, voet)}${A}<div class="slotb slotb-los">${plaatje}<p class="slotb-kop">${blok.kop}</p><p>${blok.zin}</p>${blok.knop}</div>${Z}${html.slice(voet)}`;
  }
  return EIGEN.na ? EIGEN.na(html, pad, (n, o) => beeld(base, n, o), beeldVoor) : html;
}

/** Staat positie p direct in het artikel (niet in een uitklapdeel of kaart)? */
function opTopniveau(html, art, p) {
  let d = 0;
  for (const m of html.slice(art, p).matchAll(/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g)) {
    if (!m[2] || LEEG.has(m[2].toLowerCase()) || m[3].endsWith('/')) continue;
    d += m[1] ? -1 : 1;
  }
  return d === 1;
}
export const bestaat = (naam) => existsSync(join(MAP, `${naam}.webp`)) && existsSync(join(MAP, `${naam}-k.webp`));
