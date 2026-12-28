// Makes the PDFs of the shop terms (NL + EN), attached to every order email. Run after each change in src/shop-terms.mjs, then npm run build.
// The official EU notice on the legal guarantee goes on the last page when the file is there.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { TERMS, TERMS_PDF, termsArticle } from '../src/shop-terms.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
mkdirSync('src/root/prints/terms', { recursive: true });
const b = await chromium.launch();
for (const lang of ['nl', 'en']) {
  const p = await b.newPage();
  const f = `src/assets/img/prints/legal-guarantee-${lang}.svg`;
  const notice = existsSync(f) ? `<div class="eu"><img src="data:image/svg+xml;base64,${readFileSync(f).toString('base64')}" alt=""></div>` : '';
  const art = termsArticle(lang).replace(/ <a href="[^"]*\.pdf">[^<]*<\/a>/, '').replace(/<h2>(?=Model)/, '<h2 class="form">');
  await p.setContent(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${TERMS[lang].title} SimracingMatch</title><style>body{font:10.5pt/1.5 Arial,sans-serif;color:#1a1a1a}h1{font-size:20pt;margin:0 0 6pt}h2{font-size:12.5pt;margin:14pt 0 4pt;break-after:avoid}h3{font-size:10.5pt;margin:8pt 0 2pt;break-after:avoid}p,ul{margin:0 0 6pt}li{margin:0 0 9pt}.form{break-before:page}a{color:#1a1a1a}.muted{color:#666}.eu{break-before:page}.eu img{width:100%;max-height:255mm;object-fit:contain}</style></head><body>${art}${notice}</body></html>`, { waitUntil: 'load' });
  await p.pdf({ path: 'src/root' + TERMS_PDF[lang], format: 'A4', margin: { top: '18mm', bottom: '18mm', left: '18mm', right: '18mm' } });
  await p.close();
}
await b.close();
