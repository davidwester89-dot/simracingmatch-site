// Techronde 19-11 (SC): inlink naar /blog/sim-lab-p1x-pro-vs-ultimate/ vanaf /blog/load-cell-pedals/, push 25-11 (na Asetek B 5bd0fa0).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
execSync('node build.mjs', { stdio: 'ignore', env: { ...process.env, BASE: '', PREVIEW: '' } });
const h = readFileSync('dist/blog/load-cell-pedals/index.html', 'utf8');
const sm = readFileSync('dist/sitemap.xml', 'utf8');
test('techronde 19-11: één inlink naar de P1X-vergelijking in een bestaande zin', () => {
  assert.match(h, /Plan <a href="\/blog\/sim-racing-cockpit-guide\/">a sim racing cockpit<\/a> \(such as the <a href="\/blog\/sim-lab-p1x-pro-vs-ultimate\/">Sim-Lab P1X Pro or Ultimate<\/a>\), a wheel stand or at least a wall brace\./ /* nachtrun 6-12: + cockpitgids */);
  assert.equal((h.match(/href="\/blog\/sim-lab-p1x-pro-vs-ultimate\/"/g) || []).length, 1);
});
// /blog/ volgt alleen de nieuwste publicatiedatum: vanaf wk48 (setup-cost, 26-11) 2026-11-26, nooit door deze update.
// Wk48 (26-11): eigen bodywijziging (Forte-prijs + inlink setup-cost) tilt load-cell-pedals terecht naar 2026-11-26.
test('techronde 19-11: load-cell-pedals draagt 2026-12-02 (wk49-lift 2-12; partnerlink XP1 3-12; amazon.com 4-12); /blog/ tilt niet mee (volgt nieuwste post)', () => {
  assert.match(h, /"datePublished":"2026-11-05","dateModified":"2026-12-20"/);
  assert.match(h, /Updated <time datetime="2026-12-20">20 December 2026<\/time>/);
  assert.ok(sm.includes('<loc>https://simracingmatch.com/blog/load-cell-pedals/</loc><lastmod>2026-12-20</lastmod>'));
  assert.ok(sm.includes('<loc>https://simracingmatch.com/blog/</loc><lastmod>2026-12-20</lastmod>')); // SEO-ronde 20-12: eigen hubbody (kaarten) (Sim-Lab-cockpitvergelijking)
  assert.match(readFileSync('dist/blog/index.html', 'utf8'), /Updated <time datetime="2026-12-20">/ /* SEO-ronde 20-12 (Sim-Lab-cockpitvergelijking) */);
});
// Wk49 (SEO-doel 1, push 2-12): direct antwoord bovenaan + tabel met fabrikantcijfers (th scope, scrollbare wrapper) + link naar de basevergelijking.
test('wk49: load-cell-pedals heeft een direct antwoord, een spec-tabel en een link naar /wheel-bases/compare/', () => {
  assert.match(h, /<p><strong>In short:<\/strong> load cell pedals measure how hard you press the brake/);
  assert.match(h, /<div class="table-wrap" tabindex="0" role="region" aria-label="Table: Set"><table><thead><tr><th scope="col">Set<\/th>/);
  assert.equal((h.match(/<th scope="row">/g) || []).length, 12);
  assert.equal((h.match(/href="\/wheel-bases\/compare\/"/g) || []).length, 3); // 2 in nav/footer + 1 nieuw in de tekst
});
