// Sim-Lab-reflinks 2-12-2026 (analyse meer affiliate-kliks, Dave 2-12): de bestaande Sim-Lab-links op de posts met verkeer
// krijgen de goedgekeurde GoAffPro-ref (sim-lab.eu, ref=SINRACINGMATCH, goedgekeurd 28-10). Geen nieuwe merken, geen CTA-blok,
// ranking en prijzen ongewijzigd; één partnerzin per blok (partnerNoten).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { NOOT_HTML } from '../src/lib/partnerlinks.js';
execSync('node build.mjs', { stdio: 'ignore', env: { ...process.env, BASE: '', PREVIEW: '' } });
// 3-12 (optimalisatieronde): productnamen in de tekst linken naar de productpagina; bronnen blijven. Cockpit +4, load cell +1, setup cost +5.
const VERWACHT = { 'sim-lab-p1x-pro-vs-ultimate': 12 /* +2 tabelknoppen 26-12 */, 'sim-racing-cockpit-guide': 9, 'load-cell-pedals': 4, /* +1 partnerknop bovenaan 8-12 */ 'sim-racing-setup-cost': 10 };
const main = (slug) => (readFileSync(`dist/blog/${slug}/index.html`, 'utf8').match(/<main[\s\S]*<\/main>/) || [''])[0];

test('Sim-Lab-reflinks: exact aantal, exacte ref, rel sponsored, data-vendor simlab, geen kale sim-lab-link meer', () => {
  for (const [slug, n] of Object.entries(VERWACHT)) {
    const m = main(slug);
    const sl = [...m.matchAll(/<a\s[^>]*href="https:\/\/sim-lab\.eu\/[^"]*"[^>]*>/g)].map((x) => x[0]);
    assert.equal(sl.length, n, slug);
    for (const a of sl) {
      assert.match(a, /\?ref=SINRACINGMATCH"/, `${slug}: ${a}`);
      assert.match(a, /rel="sponsored nofollow noopener"/, `${slug}: ${a}`);
      assert.match(a, /data-vendor="simlab"(?: data-pos="blog_table")? data-cta="outbound"/, `${slug}: ${a}`);
    }
    assert.ok(m.includes(NOOT_HTML), `${slug}: partnerzin`);
  }
});

test('P1X: prijslink direct na de vergelijkingslijst en bij de prijzen; prijzen ongewijzigd', () => {
  const m = main('sim-lab-p1x-pro-vs-ultimate');
  assert.match(m, /Prices change\. See today['’]s price for the <a [^>]*>P1X Pro<\/a> and the <a [^>]*>P1X Ultimate<\/a> on Sim-Lab['’]s EU store\./);
  assert.match(m, /Check the current price and delivery time before you order: <a [^>]*>P1X Pro on sim-lab\.eu<\/a>/);
  for (const p of ['€789.00', '€899.00', '€1,088.00', '€1,198.00']) assert.ok(m.includes(p), p);
  assert.doesNotMatch(m.replace(/<table>[\s\S]*?<\/table>/g, ''), /data-partner-slot/); // tabelknoppen per partner mogen (26-12)
});
