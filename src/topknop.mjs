import { fmtDate } from './layout.mjs';
// Partnerknop bovenaan de 10 SRM-pagina's met de meeste Google-vertoningen (GSC 90d, Dave 7-12).
// Eén knop (logo via merklogos + "View X"), href = de eerste bestaande partnerlink van die vendor op de pagina (deeplink blijft gelijk).
// Meting: data-vendor + data-pos top-<pagina>. Niet: moza-vs-fanatec (bewust zonder partners), sim-racing-setup-cost (bewust geen CTA-blok), simracing-expo (bronnen zonder partnernoot), wheel-bases/compare + how-much-torque (hebben al een CTA bovenaan naar de rig-configurator; één winkelzin per pagina).
export const TOPKNOP_UPD = '2026-12-08';
export const TOPKNOP = {
  '/blog/ps5-direct-drive-wheels-2026/': ['amazon', 'View Fanatec Gran Turismo DD Pro'],
  '/blog/load-cell-pedals/': ['simlab', 'View Sim-Lab XP1'],
  '/blog/sim-lab-p1x-pro-vs-ultimate/': ['simlab', 'View Sim-Lab P1X Pro'],
  '/blog/sim-racing-cockpit-guide/': ['simlab', 'View Sim-Lab GT1 Evo'],
  '/blog/sim-lab-gt1-evo-vs-gt1-pro/': ['simlab', 'View Sim-Lab GT1 Evo'],
  '/blog/moza-ford-mustang-gtd-wheel/': ['apex', 'View the Mustang GTD wheel'],
};
const posVan = (pad) => `top-${pad.replace(/^\/|\/$/g, '').split('/').pop()}`;

const zichtbaar = (body, oud) => {
  if (!oud || typeof body !== 'string') return body;
  const t = (d) => `<time datetime="${d}">${fmtDate(d)}</time>`;
  return body
    .replaceAll(`Updated ${t(oud)}`, `Updated ${t(TOPKNOP_UPD)}`)
    .replace(`<span class="kicker">Wheel bases</span>${t(oud)}`, `<span class="kicker">Wheel bases</span>${t(TOPKNOP_UPD)}`)
    .replace(`Updated ${fmtDate(oud)}`, `Updated ${fmtDate(TOPKNOP_UPD)}`);
};
// Vloer, geen plafond (SEO-ronde 20-12): is de pagina later zelf bijgewerkt, dan blijft die datum staan.
export const tilTopknop = (pg) => { if (!TOPKNOP[pg.path]) return pg; if (pg.lastmod && pg.lastmod >= TOPKNOP_UPD) return pg; return {
  ...pg, lastmod: TOPKNOP_UPD, body: zichtbaar(pg.body, pg.lastmod),
  ...(pg.stamp ? { stamp: { ...pg.stamp, updated: TOPKNOP_UPD } } : {}),
  ...(pg.article ? { article: { ...pg.article, updated: TOPKNOP_UPD } } : {}),
  ...(pg.schema ? { schema: pg.schema.map((x) => (x && 'dateModified' in x ? { ...x, dateModified: TOPKNOP_UPD } : x)) } : {}),
}; };

export function topknopHtml(path, html) {
  const t = TOPKNOP[path];
  if (!t) return html;
  const [vendor, tekst] = t;
  const a = html.match(new RegExp(`<a [^>]*data-vendor="${vendor}"[^>]*>`));
  const href = a && a[0].match(/href="([^"]+)"/);
  if (!href) throw new Error(`topknop: geen ${vendor}-link op ${path}`);
  const knop = `<p class="out top-cta"><a class="btn" href="${href[1]}" rel="sponsored nofollow noopener" target="_blank" data-vendor="${vendor}" data-cta="outbound" data-pos="${posVan(path)}">${tekst}</a></p>\n`;
  const i = html.indexOf('</h1>');
  const j = html.indexOf('<h2', i);
  return html.slice(0, j) + knop + html.slice(j);
}
