#!/usr/bin/env node
// Merklogo's bij CTA-knoppen (regel Dave 4-12-2026): noemt een knop een merk of fabrikant, dan staat het logo van dat merk in de knop.
// Draait na de build over alle HTML (node scripts/merklogos.mjs <map>), voegt het logo in en kopieert de gebruikte logo's naar <map>/img/merken/.
// Idempotent: knoppen met al een logo blijven ongemoeid. Nieuwe pagina's en blogs krijgen het logo dus vanzelf.
// Nieuw merk: logo (merkicoon van de eigen site) als transparante 64x64 PNG (of svg) in scripts/merken/ zetten en een regel aan MERKEN toevoegen.
// Regel Dave 6-12-2026: geen witte vlakken achter logo's; de achtergrond van de knop loopt door. Witte achtergrond eerst weghalen (transparant).
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HIER = dirname(fileURLToPath(import.meta.url));
const LOGODIR = join(HIER, 'merken');

// id -> [naam, ...namen zoals ze in knopteksten staan (hoofdlettergevoelig)]
export const MERKEN = {
  slimster: ['Slimster'], huisassist: ['Huisassist'], energiedirect: ['energiedirect', 'Energiedirect'],
  frankenergie: ['Frank Energie'], essent: ['Essent'], remeha: ['Remeha'], groenpand: ['Groenpand'], quatt: ['Quatt'],
  daikin: ['Daikin'], nefitbosch: ['Nefit Bosch', 'Nefit', 'Bosch'], vaillant: ['Vaillant'],
  mitsubishielectric: ['Mitsubishi Electric', 'Mitsubishi'], ithodaalderop: ['Itho Daalderop', 'Itho'], panasonic: ['Panasonic'],
  dewarmte: ['DeWarmte'], jortt: ['Jortt'], rompslomp: ['Rompslomp'], tellow: ['Tellow'], eboekhouden: ['e-Boekhouden'],
  moneybird: ['Moneybird'], moneymonk: ['MoneyMonk'], silvasoft: ['Silvasoft'], informer: ['Informer'], exact: ['Exact'],
  wix: ['Wix'], shopify: ['Shopify'], hostinger: ['Hostinger'], jouwweb: ['JouwWeb'], lightspeed: ['Lightspeed'],
  woocommerce: ['WooCommerce'], mijndomein: ['Mijndomein'], trengo: ['Trengo'], mypos: ['myPOS'], sumup: ['SumUp'],
  zettle: ['Zettle'], ccv: ['CCV'], mollie: ['Mollie'], untill: ['unTill'], mpluskassa: ['MplusKASSA', 'Mplus'],
  gka: ['Goedkoopste-Kantoorartikelen', 'Goedkoopste Kantoorartikelen'], anker: ['Anker SOLIX', 'Anker'],
  homewizard: ['HomeWizard'], sessy: ['Sessy'], zonneplan: ['Zonneplan'], solaredge: ['SolarEdge'], byd: ['BYD'],
  huawei: ['Huawei'], pxn: ['PXN'], simlab: ['Sim-Lab'], asetek: ['Asetek'], fanatec: ['Fanatec'],
  logitechg: ['Logitech G', 'Logitech'], moza: ['Moza', 'MOZA'], simucube: ['Simucube'], thrustmaster: ['Thrustmaster'],
  razer: ['Razer'], apex: ['Apex Sim Racing', 'Apex'], google: ['Google'], calcom: ['Cal.com'],
  simplybook: ['SimplyBook.me', 'SimplyBook'], metricool: ['Metricool'], make: ['Make'], gemini: ['Gemini'],
  leadinfo: ['Leadinfo'], nordvpn: ['NordVPN'], discord: ['Discord'], tradingpaints: ['Trading Paints'],
  driffle: ['Driffle'], amazon: ['Amazon'], teufel: ['Teufel'], simsonn: ['Simsonn', 'SIMSONN'], snelstart: ['SnelStart'],
};
// Losse woorden die ook gewone (Engelse) woorden zijn: alleen als merk na deze werkwoorden/voorzetsels.
const ALLEEN_NA = { make: /(?:Bekijk|Naar|van|bij|met|Probeer|Visit|View|on) $/ };

// Eenkleurige (zwarte) logo's: getekend in de tekstkleur van de knop, zodat ze op donkere en lichte knoppen leesbaar blijven.
export const MONO = new Set(['groenpand', 'fanatec', 'moza', 'simucube', 'tellow', 'thrustmaster', 'untill', 'wix', 'panasonic', 'ccv', 'nefitbosch', 'mypos']);

const CSS = '<style id="mlogo-css">a .mlogo{display:inline-block;width:20px;height:20px;object-fit:contain;background:none;border-radius:0;padding:0;box-shadow:none;margin:0 .5em 0 0;vertical-align:middle;flex:none}a .mlogo-mono{background:currentColor;-webkit-mask:var(--logo) center/contain no-repeat;mask:var(--logo) center/contain no-repeat}</style>';
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const tekst = (h) => h.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const LETTER = '[\\p{L}\\p{N}]';
const PATRONEN = Object.entries(MERKEN).flatMap(([id, namen]) =>
  namen.map((n) => ({ id, re: new RegExp(`(?<!${LETTER}|-)${esc(n)}(?!${LETTER})`, 'gu') })));

export function logoBestand(id) {
  for (const ext of ['svg', 'png']) if (existsSync(join(LOGODIR, `${id}.${ext}`))) return `${id}.${ext}`;
  return null;
}

/** Merk van een knop: het laatst genoemde merk in de knoptekst ("Remeha-offerte bij Groenpand" -> Groenpand), anders data-vendor. */
export function merkVanKnop(openTag, inhoud) {
  const t = tekst(inhoud);
  let best = null;
  for (const { id, re } of PATRONEN) {
    re.lastIndex = 0;
    for (let m; (m = re.exec(t));) {
      if (ALLEEN_NA[id] && !ALLEEN_NA[id].test(t.slice(0, m.index))) continue;
      if (!best || m.index > best.pos || (m.index === best.pos && m[0].length > best.len)) best = { id, pos: m.index, len: m[0].length };
    }
  }
  if (best) return { id: best.id, inTekst: true };
  const v = norm((openTag.match(/data-vendor="([^"]*)"/) || [])[1] || '');
  if (v && v !== 'amazon') {
    for (const [id, namen] of Object.entries(MERKEN)) {
      if (v.startsWith(id) || namen.some((n) => v.startsWith(norm(n)))) return { id, inTekst: false };
    }
  }
  return null;
}

/** Voegt logo's in alle CTA-knoppen (class btn of nav-cta) van een HTML-pagina in. Geeft [html, gebruikte ids]. */
export function merkLogos(html) {
  const gebruikt = new Set();
  // oude versie (wit vakje) weghalen, zodat opnieuw draaien alles bijwerkt
  html = html.replace(/<style id="mlogo-css">[\s\S]*?<\/style>/g, '')
    .replace(/<img class="mlogo"[^>]*>/g, '').replace(/<span class="mlogo[^"]*"[^>]*><\/span>/g, '');
  // scripts, styles en templates overslaan
  const delen = html.split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<template\b[\s\S]*?<\/template>)/i);
  for (let i = 0; i < delen.length; i += 2) {
    delen[i] = delen[i].replace(/(<a\b[^>]*>)([\s\S]*?)(<\/a>)/g, (heel, open, inhoud, sluit) => {
      const cls = (open.match(/\bclass="([^"]*)"/) || [])[1] || '';
      if (!/(^|\s)(btn|nav-cta)(\s|$)/.test(cls)) return heel;
      if (/<img\b|\bmlogo\b/.test(inhoud) || inhoud.includes('${')) return heel;
      const merk = merkVanKnop(open, inhoud);
      if (!merk) return heel;
      const bestand = logoBestand(merk.id);
      if (!bestand) return heel;
      gebruikt.add(bestand);
      const alt = merk.inTekst ? '' : MERKEN[merk.id][0];
      const logo = MONO.has(merk.id)
        ? `<span class="mlogo mlogo-mono" style="--logo:url(/img/merken/${bestand})" ${alt ? `role="img" aria-label="${alt}"` : 'aria-hidden="true"'}></span>`
        : `<img class="mlogo" src="/img/merken/${bestand}" alt="${alt}" width="20" height="20" decoding="async">`;
      return `${open}${logo}${inhoud}${sluit}`;
    });
  }
  let uit = delen.join('');
  if (gebruikt.size && !uit.includes('id="mlogo-css"')) uit = uit.replace(/<\/head>/i, `${CSS}</head>`);
  return [uit, gebruikt];
}

function* htmlBestanden(map) {
  for (const naam of readdirSync(map)) {
    if (naam.startsWith('.') || naam === 'node_modules') continue;
    const p = join(map, naam);
    const s = statSync(p);
    if (s.isDirectory()) yield* htmlBestanden(p);
    else if (naam.endsWith('.html')) yield p;
  }
}

export function verwerkMap(map) {
  const alle = new Set();
  let paginas = 0;
  for (const p of htmlBestanden(map)) {
    const oud = readFileSync(p, 'utf8');
    const [nieuw, gebruikt] = merkLogos(oud);
    gebruikt.forEach((b) => alle.add(b));
    if (nieuw !== oud) { writeFileSync(p, nieuw); paginas++; }
  }
  if (alle.size) {
    mkdirSync(join(map, 'img', 'merken'), { recursive: true });
    for (const b of alle) copyFileSync(join(LOGODIR, b), join(map, 'img', 'merken', b));
  }
  return { paginas, logos: [...alle].sort() };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const map = process.argv[2] || 'dist';
  const r = verwerkMap(map);
  console.log(`merklogos: ${r.paginas} pagina's bijgewerkt, ${r.logos.length} logo's (${r.logos.join(', ')})`);
}
