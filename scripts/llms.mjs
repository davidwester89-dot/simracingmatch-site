// Schrijft llms.txt (AI-antwoordmachines) uit sitemap.xml + title/description van elke pagina.
// Gebruik: node scripts/llms.mjs dist   (draait na de build, blijft zo vanzelf actueel)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const OUT = process.argv[2] || 'dist';
const sm = readFileSync(join(OUT, 'sitemap.xml'), 'utf8');
const urls = [...sm.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const ent = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const meta = (h, n) => { const m = h.match(new RegExp(`<meta[^>]+(?:name|property)=["']${n}["'][^>]*content=(["'])(.*?)\\1`, 'i')) || h.match(new RegExp(`<meta[^>]+content=(["'])(.*?)\\1[^>]*(?:name|property)=["']${n}["']`, 'i')); return m ? ent(m[2]) : ''; };
function file(u) {
  const p = new URL(u).pathname;
  for (const f of [join(OUT, p, 'index.html'), join(OUT, p), join(OUT, p + '.html')]) if (existsSync(f) && !f.endsWith('/')) try { return readFileSync(f, 'utf8'); } catch {}
  return null;
}
const groups = new Map();
let home = null;
const LABEL = { '': 'Main pages', blog: 'Blog', gids: 'Gidsen', gidsen: 'Gidsen', merken: 'Merken', platformen: 'Platformen', aanbieders: 'Aanbieders', 'wheel-bases': 'Wheel bases', en: 'English', 'te-koop': 'Te koop' };
const SKIP = /^\/(privacy|disclaimer|cookies?|contact|bronnen|partnerlinks|voorwaarden|404)(\/|\.html)?$/;
const OVER = /^\/(en\/)?(over|over-ons|about|over-matchcheck)(\/|\.html)?$/;
for (const u of urls) {
  const h = file(u);
  if (!h || /<meta[^>]+name=["']robots["'][^>]+noindex/i.test(h)) continue;
  const p = new URL(u).pathname;
  const t = ent((h.match(/<title>([\s\S]*?)<\/title>/i) || [, ''])[1]);
  const d = meta(h, 'description');
  if (p === '/') { home = { u, t, d, site: meta(h, 'og:site_name') }; continue; }
  if (SKIP.test(p)) continue;
  const seg = p.split('/').filter(Boolean);
  const key = OVER.test(p) ? 'over' : seg[0] === 'en' ? 'en' : seg.length > 1 && LABEL[seg[0]] ? seg[0] : '';
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(`- [${t.replace(/\s+[|·–—]\s+[^|·–—]*$/, '') || t}](${u})${d ? ': ' + d : ''}`);
}
if (!home) { console.log('llms.txt: overgeslagen (preview of noindex-build zonder homepage)'); process.exit(0); }
const name = home.site || home.t.split(/\s[|·–—]\s/).pop();
const order = ['', ...[...groups.keys()].filter((k) => k && k !== 'over'), 'over'];
let txt = `# ${name}\n\n> ${home.d}\n\nWebsite: ${home.u}\n`;
for (const k of order) if (groups.has(k)) txt += `\n## ${k === 'over' ? 'About this site' : LABEL[k] || k}\n${groups.get(k).join('\n')}\n`;
writeFileSync(join(OUT, 'llms.txt'), txt);
console.log(`llms.txt: ${urls.length} URL's in sitemap, ${[...groups.values()].flat().length + 1} opgenomen`);
