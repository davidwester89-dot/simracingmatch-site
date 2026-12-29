// Golf 3 AEO/CRO (push 2-12-2026): directe antwoorden van 40-60 woorden onder de H1, 3 FAQ's met FAQPage-schema dat
// letterlijk op de pagina staat, en een CTA naar vergelijking en setup match. Alleen deze twee pagina's liften.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { next0612Datum } from './nuchter-datums-helper.mjs';
execSync('node build.mjs', { stdio: 'ignore', env: { ...process.env, BASE: '', PREVIEW: '' } });
const tekst = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '’').replace(/\s+/g, ' ').trim();
const PAGINAS = ['/wheel-bases/how-much-torque/', '/wheel-bases/moza-vs-fanatec/'];
test('Golf 3: direct antwoord, FAQPage = zichtbare tekst, CTA, datum 2-12', () => {
  const sm = readFileSync('dist/sitemap.xml', 'utf8');
  for (const p of PAGINAS) {
    const s = readFileSync(`dist${p}index.html`, 'utf8');
    const na = s.split('</h1>')[1];
    const ps = [...na.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => tekst(m[1]));
    const w = ps[1].split(' ').length;
    assert.ok(w >= 40 && w <= 60, `${p}: direct antwoord ${w} woorden`);
    const ld = [...s.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const faq = ld.flatMap((x) => x['@graph'] || [x]).find((x) => x['@type'] === 'FAQPage');
    assert.ok(faq, `${p}: FAQPage`);
    assert.ok(faq.mainEntity.length >= 3 && faq.mainEntity.length <= 5, `${p}: aantal FAQ`);
    const zichtbaar = tekst(s.replace(/<script[\s\S]*?<\/script>/g, ''));
    for (const q of faq.mainEntity) {
      assert.ok(zichtbaar.includes(tekst(q.name)), `${p}: vraag ${q.name}`);
      assert.ok(zichtbaar.includes(tekst(q.acceptedAnswer.text)), `${p}: antwoord ${q.name}`);
    }
    assert.match(s, /data-cta="wb_match"/, `${p}: CTA`);
    const d = next0612Datum(p, '2026-12-02'); // next-step-box 6-12
    assert.ok(s.includes(`<time datetime="${d}">`), `${p}: zichtbare datum`);
    assert.ok(sm.includes(`<loc>https://simracingmatch.com${p}</loc><lastmod>${d}</lastmod>`), `${p}: sitemap`);
    assert.doesNotMatch(s, /aggregateRating|ratingValue/);
  }
  assert.ok(sm.includes('<loc>https://simracingmatch.com/blog/</loc><lastmod>2026-12-29</lastmod>'), 'blog-hub: laatst gewijzigd: Xbox-gids 29-12 (daarvoor foto per kaart 27-12)');
});
