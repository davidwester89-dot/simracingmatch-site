// Wk48 (SEO-briefing 23-11): nieuwe post /blog/sim-racing-setup-cost/, push 26-11. Geen CTA-component (golf 3), geen partnerlink in de post,
// Moza/Fanatec/Logitech/Thrustmaster niet bij naam; sinds 2-12-2026 dragen de Sim-Lab-bronlinks de goedgekeurde reflink (geen CTA-blok); prijzen alleen van PXN, Sim-Lab en Asetek (merkpagina's) en de eigen basetabel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
execSync('node build.mjs', { stdio: 'ignore', env: { ...process.env, BASE: '', PREVIEW: '' } });
const h = readFileSync('dist/blog/sim-racing-setup-cost/index.html', 'utf8');
const main = (h.match(/<main[\s\S]*<\/main>/) || [''])[0];
test('wk48 setup cost: title, meta, byline, datums (gepubliceerd 26-11, bijgewerkt 3-12)', () => {
  assert.match(h, /<title>Sim racing setup cost 2027: €359, €800 or €2,973 builds/);
  const meta = h.match(/<meta name="description" content="([^"]*)"/)[1];
  assert.ok(meta.length >= 120 && meta.length <= 155, 'meta ' + meta.length);
  assert.match(h, /By (Daan Willems|Rick Postma|Jesse van Dam)</);
  assert.match(h, /"author":\{"@type":"Person","name":"(Daan Willems|Rick Postma|Jesse van Dam)"/);
  assert.match(h, /"datePublished":"2026-11-26","dateModified":"2026-12-26"/ /* gerelateerde gids kreeg nieuwe titel 26-12; AEO 22-12 (FAQ beginner); SEO-ronde 20-12 (titel 2027, FAQ, gerelateerde gidsen); was 6-12 inlink rig-configurator 6-12 (was 4-12 PXN V10 Pro review) */);
  const sm = readFileSync('dist/sitemap.xml', 'utf8');
  assert.ok(sm.includes('<loc>https://simracingmatch.com/blog/sim-racing-setup-cost/</loc><lastmod>2026-12-26</lastmod>'));
});
test('wk48 setup cost: geen sponsored link, geen CTA-blok, geen niet-partnermerken bij naam, geen reddit', () => {
  // Sim-Lab (GoAffPro) en PXN (Impact-deeplink ?u= naar de productpagina). Sinds 3-12 ook in de tekst op de productnaam
  // (5 Sim-Lab + 5 PXN); de bronnenlijst houdt zijn 5 Sim-Lab-links. Geen CTA-blok.
  const sp = [...main.matchAll(/<a\s[^>]*rel="sponsored nofollow noopener"[^>]*>/g)].map((m) => m[0]);
  assert.equal(sp.length, 15);
  for (const a of sp) {
    if (/data-vendor="pxn"/.test(a)) assert.match(a, /href="https:\/\/pxnsimracing\.sjv\.io\/7X6qgd\?u=https%3A%2F%2Feu\.e-pxn\.com%2Fproducts%2F[^"]+"/);
    else { assert.match(a, /href="https:\/\/sim-lab\.eu\/[^"?]+\?ref=SINRACINGMATCH"/); assert.match(a, /data-vendor="simlab"/); }
  }
  const bron = main.slice(main.indexOf('class="src-h"'));
  assert.equal([...bron.matchAll(/rel="sponsored/g)].length, 5, 'bronnenlijst: 5 Sim-Lab');
  assert.doesNotMatch(main, /data-partner-slot/);
  assert.doesNotMatch(main, /\b(Moza|Fanatec|Logitech|Thrustmaster)\b/);
  assert.doesNotMatch(h, /reddit/i);
});
test('wk48 setup cost: sommen van de drie budgetniveaus kloppen', () => {
  const r2 = (x) => Math.round(x * 100) / 100;
  assert.equal(r2(259 + 99.99), 358.99);
  assert.equal(r2(419 + 379), 798);
  assert.equal(r2(964.95 + 670.07 + 549 + 789), 2973.02);
  assert.equal(r2(553.78 * 1.21), 670.07);
  assert.equal(r2(125.21 * 1.21), 151.5);
  for (const s of ['€358.99', '€798.00', '€2,973.02', '€670.07', '€151.50', '€354.87', '€964.95']) assert.ok(main.includes(s), s);
});
test('wk48 setup cost: interne links uit de briefing', () => {
  for (const p of ['/blog/sim-racing-cockpit-guide/', '/blog/load-cell-pedals/', '/wheel-bases/how-much-torque/', '/wheel-bases/direct-drive-vs-belt/', '/blog/sim-lab-p1x-pro-vs-ultimate/', '/blog/ps5-direct-drive-wheels-2026/', '/wheel-bases/compare/']) {
    assert.ok(main.includes(`href="${p}"`), p);
  }
});
