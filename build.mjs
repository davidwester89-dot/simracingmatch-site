import { tilTopknop, topknopHtml } from './src/topknop.mjs';
import { nuchterDatum } from './src/nuchter-datums.mjs';
import { vulAuteur, tilAuteur } from './src/auteurs.mjs';
import { mkdirSync, writeFileSync, cpSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { layout, SITE, BASE, PREVIEW } from './src/layout.mjs';
import { allPages } from './src/pages.mjs';
import { partnerNoten, NOOT_HTML, NOOT_KORT, PEERST_PADEN } from './src/lib/partnerlinks.js'; // partners first (2-12): shorter note on store-list pages

const OUT = 'dist';
const THEME = (process.env.THEME || 'A').toUpperCase(); // A = Night Race, B = Pit Wall Telemetry
if (THEME !== 'A' && THEME !== 'B') throw new Error(`THEME must be A or B, got ${THEME}`);

rmSync(OUT, { recursive: true, force: true });
const write = (p, s) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, vulAuteur(p, s)); };

const pages = allPages().map(nuchterDatum).map(tilAuteur).map(tilTopknop);
for (const p of pages) {
  let html = partnerNoten(topknopHtml(p.path, layout(p)));
  if (PEERST_PADEN.has(p.path)) html = html.replaceAll(NOOT_HTML, NOOT_KORT);
  // Theme class on <html> for CSS variants
  html = html.replace('<html lang="en">', `<html lang="en" data-theme="${THEME}">`);
  write(p.path.endsWith('.html') ? join(OUT, p.path) : join(OUT, p.path, 'index.html'), html);
}
cpSync('src/assets/js', join(OUT, 'js'), { recursive: true });
cpSync('src/lib', join(OUT, 'js/lib'), { recursive: true, filter: (p) => !/[\\/]partnerlinks\.js$/.test(p) }); // partnerlinks.js: alleen build (partnerNoten, pages), niet publiceren (SC 30-10)
cpSync('src/assets/og', join(OUT, 'og'), { recursive: true });
cpSync('src/assets/img', join(OUT, 'img'), { recursive: true });
cpSync('src/assets/brands', join(OUT, 'brands'), { recursive: true });
cpSync('src/assets/icons', OUT, { recursive: true });
cpSync('src/assets/fonts', join(OUT, 'fonts'), { recursive: true });
cpSync('src/root', OUT, { recursive: true });
if (process.env.GO_LIVE === '1') write(join(OUT, 'CNAME'), 'simracingmatch.com\n');
write(join(OUT, '.nojekyll'), '');
write(join(OUT, 'robots.txt'), PREVIEW ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\n# AI search and answer engines are welcome\nUser-agent: GPTBot\nUser-agent: OAI-SearchBot\nUser-agent: ChatGPT-User\nUser-agent: PerplexityBot\nUser-agent: Perplexity-User\nUser-agent: ClaudeBot\nUser-agent: Claude-SearchBot\nUser-agent: Google-Extended\nUser-agent: Applebot-Extended\nAllow: /\n\nSitemap: ${SITE.domain}/sitemap.xml\n`);
const indexed = pages.filter((p) => !p.noindex);
write(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexed.map((p) => `<url><loc>${SITE.domain}${p.path}</loc><lastmod>${p.lastmod || SITE.updated}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write(join(OUT, 'theme.txt'), THEME + '\n');
console.log(`Built ${pages.length} pages → ${OUT}/ theme=${THEME}${PREVIEW ? ` preview BASE=${BASE || '/'}` : ''}`);
