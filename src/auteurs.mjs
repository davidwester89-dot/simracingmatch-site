// Auteursnamen (pennamen) bij artikelen. Elk pad krijgt vast één naam uit deze lijst,
// zodat een artikel altijd dezelfde auteur houdt. Alleen de naam: geen functie, bio of foto.
export const AUTEURS = ['Daan Willems', 'Rick Postma', 'Jesse van Dam'];
export const AUTEUR = '{{AUTEUR}}';
export const auteurVoor = (pad) => {
  const sleutel = String(pad).replace(/^.*?dist(?=\/)/, '').replace(/index\.html$/, '');
  let h = 0;
  for (const c of sleutel) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return AUTEURS[h % AUTEURS.length];
};
export const vulAuteur = (pad, s) => (s.includes(AUTEUR) ? s.split(AUTEUR).join(auteurVoor(pad)) : s);
// Datum waarop de auteursnamen zijn ingevoerd (telt als bodywijziging, L7).
export const AUTEUR_UPD = '2026-12-06';
// Pagina's waarvan de body door de auteursnaam wijzigde en die nog geen datum van vandaag hadden.
export const AUTEUR_PADEN = new Set([
  '/contact/',
  '/blog/best-direct-drive-wheel-base-under-500/',
  '/blog/moza-ford-mustang-gtd-wheel/',
  '/blog/pxn-v10-pro-review/',
  '/blog/razer-headset-sim-racing/',
  '/blog/sim-lab-gt1-evo-vs-gt1-pro/',
  '/blog/sim-racing-button-box/',
  '/blog/simracing-expo-2026-announcements/',
  '/blog/simsonn-hs-pro-vs-sq-pro/',
  '/blog/teufel-speakers-sim-racing/',
  '/wheel-bases/direct-drive-vs-belt/',
]);
// Datumlift (L7) voor pagina's in AUTEUR_PADEN: lastmod, zichtbare bijgewerkt-datum en dateModified.
// Vloer, geen plafond (SEO-ronde 20-12): een latere eigen update van de pagina blijft staan.
export const tilAuteur = (pg) => { if (!AUTEUR_PADEN.has(pg.path)) return pg; const D = [AUTEUR_UPD, pg.lastmod].filter(Boolean).sort().at(-1); return {
  ...pg, lastmod: D,
  ...(pg.stamp ? { stamp: { ...pg.stamp, updated: D } } : {}),
  ...(pg.article ? { article: { ...pg.article, updated: D } } : {}),
  ...(pg.schema ? { schema: pg.schema.map((x) => (x && 'dateModified' in x ? { ...x, dateModified: D } : x)) } : {}),
}; };
