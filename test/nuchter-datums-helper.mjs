// Onafhankelijke verwachting voor de stijlrelease van 18 november 2026.
export const STIJL_PADEN = new Set([
  "/blog/ps5-direct-drive-wheels-2026/",
  "/blog/simracing-expo-2026-announcements/",
  "/wheel-bases/how-much-torque/"
]);
// Auteursnamen 6-12 (Dave): Nederlandse naam i.p.v. 'Redactie', bodywijziging op deze pagina's.
export const revisieDatum = (pad, vorige) => AUTEUR_TEST.has(pad) ? '2026-12-06' : STIJL_PADEN.has(pad) ? '2026-11-18' : vorige;
// Golf 3 (AEO/CRO, push 2-12-2026): directe antwoorden + FAQ, lift naar 2026-12-02.
export const G3_PADEN_TEST = new Set(['/wheel-bases/how-much-torque/', '/wheel-bases/moza-vs-fanatec/']);
// Amazon.nl-productlinks 2-12: ps5-post krijgt eigen bodywijziging.
export const AMAZON_PADEN_TEST = new Set(['/blog/ps5-direct-drive-wheels-2026/']);
// Partnerknop bovenaan top-pagina's 8-12 (Dave 7-12): bodywijziging op deze pagina's.
export const TOPKNOP_TEST = new Set(['/blog/ps5-direct-drive-wheels-2026/', '/blog/load-cell-pedals/', '/blog/sim-lab-p1x-pro-vs-ultimate/', '/blog/sim-racing-cockpit-guide/', '/blog/sim-lab-gt1-evo-vs-gt1-pro/', '/blog/moza-ford-mustang-gtd-wheel/']);
export const g3Datum = (pad, vorige) => TOPKNOP_TEST.has(pad) ? '2026-12-08' /* partnerknop bovenaan 8-12 */ : G3_PADEN_TEST.has(pad) || AMAZON_PADEN_TEST.has(pad) ? '2026-12-02' : vorige;
// Amazon.com-links (Global Earning) 4-12: ps5-post krijgt opnieuw een bodywijziging.
const _g3 = g3Datum;
export const amazonComDatum = (pad, vorige) => AMAZON_PADEN_TEST.has(pad) ? '2026-12-04' : _g3(pad, vorige);
// Nachtrun 6-12 (title/meta striking distance + inlink cockpitgids): ps5-post krijgt een nieuwe bodywijziging (H1 = title).
const _ac = amazonComDatum;
export const nachtrun0612Datum = (pad, vorige) => pad === '/blog/ps5-direct-drive-wheels-2026/' ? '2026-12-06' : _ac(pad, vorige);
// Next-step-box 6-12 (interne links naar rig-configurator, kerstgids en koopvergelijkingen): bodywijziging op deze pagina's.
export const NEXT_PADEN = new Set(['/blog/sim-lab-p1x-pro-vs-ultimate/', '/wheel-bases/compare/', '/wheel-bases/how-much-torque/', '/wheel-bases/moza-vs-fanatec/']);
const _n6 = nachtrun0612Datum;
// Auteursnamen 6-12 (Dave): Nederlandse naam i.p.v. 'SimracingMatch Editorial', bodywijziging op deze pagina's.
export const AUTEUR_TEST = new Set(['/blog/best-direct-drive-wheel-base-under-500/', '/blog/moza-ford-mustang-gtd-wheel/', '/blog/pxn-v10-pro-review/', '/blog/razer-headset-sim-racing/', '/blog/sim-lab-gt1-evo-vs-gt1-pro/', '/blog/sim-racing-button-box/', '/blog/simracing-expo-2026-announcements/', '/blog/simsonn-hs-pro-vs-sq-pro/', '/blog/teufel-speakers-sim-racing/', '/wheel-bases/direct-drive-vs-belt/', '/contact/']);
// Taalronde 20-12: compare + Moza vs Fanatec (L7).
export const TAAL20_TEST = new Set(['/wheel-bases/compare/', '/wheel-bases/moza-vs-fanatec/']);
// SEO-ronde 20-12 (Dave): alle blogposts (gerelateerde gidsen + FAQ/titels), alle wheel-base-pagina's (hub-kruimel/FAQ), home (hublink).
export const SEO20_TEST = (pad) => pad === '/' || /^\/blog\/[^/]+\/$/.test(pad) || pad.startsWith('/wheel-bases/');
// AEO 22-12: FAQ-antwoord op een vraag uit GSC (bodywijziging).
export const AEO22_TEST = new Set(['/blog/ps5-direct-drive-wheels-2026/', '/blog/sim-racing-setup-cost/', '/blog/sim-racing-cockpit-guide/', '/blog/load-cell-pedals/']);
// SEO/AEO 26-12 (Dave): ps5, load cell, P1X en Sim-Lab-vergelijking; de rest toont hun nieuwe titel bij 'Related guides'.
export const SEO26_TEST = new Set(['ps5-direct-drive-wheels-2026', 'load-cell-pedals', 'sim-lab-p1x-pro-vs-ultimate', 'sim-lab-cockpit-comparison', 'best-sim-racing-seat', 'best-triple-monitor-stand-sim-racing', 'moza-ford-mustang-gtd-wheel', 'pxn-v10-pro-review', 'sim-lab-gt1-evo-vs-gt1-pro', 'sim-racing-setup-cost', 'simracing-expo-2026-announcements'].map((s) => `/blog/${s}/`));
export const TAAL27_TEST = new Set(['ps5-direct-drive-wheels-2026', 'load-cell-pedals', 'race-track-posters', 'best-sim-racing-seat', '/blog/ps5-direct-drive-wheels-2026/', '/blog/load-cell-pedals/', '/blog/race-track-posters/', '/blog/best-sim-racing-seat/']); // taalronde 27-12
export const next0612Datum = (pad, vorige) => ['/wheel-bases/compare/', '/wheel-bases/'].includes(pad) ? '2026-12-28' /* taalronde 28-12 */ : TAAL27_TEST.has(pad) ? '2026-12-27' : SEO26_TEST.has(pad) || ['/wheel-bases/moza-vs-fanatec/', '/wheel-bases/'].includes(pad) ? '2026-12-26' /* nachtrun 26-12: merken combineren (hub volgt) */ : ['/blog/sim-racing-setup-cost/', '/blog/best-triple-monitor-stand-sim-racing/'].includes(pad) ? '2026-12-24' /* taalronde 24-12 */ : AEO22_TEST.has(pad) ? '2026-12-22' : pad === '/wheel-bases/' ? '2026-12-21' /* taalronde 21-12 */ : SEO20_TEST(pad) ? '2026-12-20' : TAAL20_TEST.has(pad) ? '2026-12-20' : TOPKNOP_TEST.has(pad) ? '2026-12-08' /* partnerknop bovenaan 8-12 */ : NEXT_PADEN.has(pad) || AUTEUR_TEST.has(pad) ? '2026-12-06' : _n6(pad, vorige);
