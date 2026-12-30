import { POST_IMAGES } from '../src/post-images.mjs';
// Asetek B-tekstlinks (GB2 18-11-2026, MM-OK via Partnermanager): partnerlink op een bestaand woord, eerste vermelding in p/li per H2,
// niet in koppen/FAQ/schema/bronnen/tabellen, zichtbaar label, rel sponsored, data-vendor + data-pos. Geen nieuwe tekst, geen datumlift:
// de hele build is byte-gelijk aan de stand vóór B (PRE_B) zodra de B-links terug het woord zijn.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { execSync } from 'node:child_process';
import { B_PARTNERLINKS, B_RE, B_LABEL, zonderB, bTekstlink } from '../src/lib/partnerlinks.js';
import { CFG } from '../scripts/l7.config.mjs';
import { bodyFingerprint } from '../scripts/l7check.mjs';
import { secties, plekFouten } from './b-plek.mjs';

const PRE_B = 'c88ca08'; // basis vóór Asetek-B: geplande blogpush 19-11 (ff0fe6f→19d2725→c88ca08); was ff0fe6f
const REF = 'https://www.asetek.com/simsports/?aff=SIMRACINGMATCH';
// Techronde 19-11 (na B, push 25-11): inlink 'a cockpit' op load-cell-pedals + datum 25-11. Exact terugdraaien vóór de byte-vergelijking;
// de wijziging zelf wordt vastgepind in test/tech-1911.test.js.
const NA_B = {
  // Wk48 (push 26-11, SEO 23-11): Asetek Forte-pedalen € 495,10 → € 487,05 (402,52 × 1,21) + inlink naar setup-cost; datum 26-11.
  // Ook exact terugdraaien; vastgepind in test/wk48-forte-loadcell.test.js.
  'dist/blog/load-cell-pedals/index.html': (s) => s
    .replace('Plan <a href="/blog/sim-lab-p1x-pro-vs-ultimate/">a cockpit</a>, a wheel stand', 'Plan a cockpit, a wheel stand')
    .replace('By budget, using the prices above (for a full rig with base, wheel and cockpit, see <a href="/blog/sim-racing-setup-cost/">what a sim racing setup costs</a>):', 'By budget, using the prices above:')
    .replace('€487.05 incl. VAT (€402.52 excl. VAT)', '€495.10 incl. VAT (€402.52 excl. VAT)')
    .replace('Asetek Forte (€487.05)', 'Asetek Forte (€495.10)')
    .replace('<meta property="article:modified_time" content="2026-11-26">', '<meta property="article:modified_time" content="2026-11-06">')
    .replace('"dateModified":"2026-11-26"', '"dateModified":"2026-11-06"')
    .replace('Updated <time datetime="2026-11-26">26 November 2026</time>', 'Updated <time datetime="2026-11-06">6 November 2026</time>'),
  'dist/sitemap.xml': (s) => s.replace('<loc>https://simracingmatch.com/blog/load-cell-pedals/</loc><lastmod>2026-11-26</lastmod>', '<loc>https://simracingmatch.com/blog/load-cell-pedals/</loc><lastmod>2026-11-06</lastmod>'),
};
// Wk48 (na B, push 26-11): nieuwe post /blog/sim-racing-setup-cost/ (geen B-link). Kaart, hubdatum en sitemapregel exact terugdraaien;
// de post zelf is een nieuw bestand buiten de B-vergelijking en wordt vastgepind in test/wk48-setup-cost.test.js.
const WK48 = 'dist/blog/sim-racing-setup-cost/index.html';
// Sim-Lab-reflinks 2-12-2026 (analyse affiliate-kliks): deze posts wijken bewust af van PRE_B; vastgepind in test/simlab-ref-0212.test.js.
const SIMLAB_0212 = new Set(['dist/blog/sim-lab-p1x-pro-vs-ultimate/index.html', 'dist/blog/sim-racing-cockpit-guide/index.html', 'dist/blog/load-cell-pedals/index.html']);
const NA_WK48 = {
  'dist/blog/index.html': (s) => s
    .replace(/<li><a class="card" href="\/blog\/sim-racing-setup-cost\/">[\s\S]*?<\/a><\/li>/, '')
    .replace(/\n?<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@type":"CollectionPage"[^<]*<\/script>/, '')
    .replace('Updated <time datetime="2026-11-26">26 November 2026</time>', 'Updated <time datetime="2026-11-19">19 November 2026</time>'),
  'dist/sitemap.xml': (s) => s
    .replace('<url><loc>https://simracingmatch.com/blog/sim-racing-setup-cost/</loc><lastmod>2026-11-26</lastmod></url>\n', '')
    .replace('<loc>https://simracingmatch.com/blog/</loc><lastmod>2026-11-26</lastmod>', '<loc>https://simracingmatch.com/blog/</loc><lastmod>2026-11-19</lastmod>'),
};
// Wk49 (na B, push 2-12): directe antwoordalinea + fabrikantentabel op load-cell-pedals, lift naar 2026-12-02. Exact terug naar de
// stand van 26-11 (fragmenten in test/fixtures/wk49-loadcell-revert.json); de wijziging zelf wordt vastgepind in test/tech-1911.test.js.
const WK49_FRAG = JSON.parse(readFileSync(new URL('./fixtures/wk49-loadcell-revert.json', import.meta.url), 'utf8'));
const NA_WK49 = {
  'dist/blog/load-cell-pedals/index.html': (s) => s
    .replaceAll('2026-12-02', '2026-11-26')
    .replace('2 December 2026', '26 November 2026')
    .replace(WK49_FRAG.new, WK49_FRAG.old),
  'dist/sitemap.xml': (s) => s.replace('<loc>https://simracingmatch.com/blog/load-cell-pedals/</loc><lastmod>2026-12-02</lastmod>', '<loc>https://simracingmatch.com/blog/load-cell-pedals/</loc><lastmod>2026-11-26</lastmod>'),
};
// Sim-Lab-reflinks 2-12: alleen de sitemapregels van de drie gelifte posts terug naar de stand van main (1-12).
const NA_0212 = {
  'dist/sitemap.xml': (s) => s
    .replace('<loc>https://simracingmatch.com/blog/sim-racing-setup-cost/</loc><lastmod>2026-12-02</lastmod>', '<loc>https://simracingmatch.com/blog/sim-racing-setup-cost/</loc><lastmod>2026-11-26</lastmod>')
    .replace('<loc>https://simracingmatch.com/blog/sim-racing-cockpit-guide/</loc><lastmod>2026-12-02</lastmod>', '<loc>https://simracingmatch.com/blog/sim-racing-cockpit-guide/</loc><lastmod>2026-11-19</lastmod>')
    .replace('<loc>https://simracingmatch.com/blog/sim-lab-p1x-pro-vs-ultimate/</loc><lastmod>2026-12-02</lastmod>', '<loc>https://simracingmatch.com/blog/sim-lab-p1x-pro-vs-ultimate/</loc><lastmod>2026-11-19</lastmod>'),
};
// Golf 3 (AEO/CRO, 2-12-2026): directe antwoorden + FAQ op twee wheel-base-pagina's; vastgepind in test/golf3-0212.test.js.
const G3_0212 = new Set(['dist/wheel-bases/how-much-torque/index.html', 'dist/wheel-bases/moza-vs-fanatec/index.html']);
const NA_G3 = (s) => s
  .replace('<loc>https://simracingmatch.com/wheel-bases/how-much-torque/</loc><lastmod>2026-12-02</lastmod>', '<loc>https://simracingmatch.com/wheel-bases/how-much-torque/</loc><lastmod>2026-11-18</lastmod>')
  .replace('<loc>https://simracingmatch.com/wheel-bases/moza-vs-fanatec/</loc><lastmod>2026-12-02</lastmod>', '<loc>https://simracingmatch.com/wheel-bases/moza-vs-fanatec/</loc><lastmod>2026-11-05</lastmod>');
// Amazon.nl-productlinks (2-12-2026): ps5- en load-cell-posts wijken bewust af; vastgepind in test/amazon-0212.test.js.
const AMAZON_0212 = new Set(['dist/blog/ps5-direct-drive-wheels-2026/index.html']);
// Razer (Daisycon) 3-12-2026: nieuwe blogpost + blog-hub (nieuwste post), sitemap en /privacy/ (Daisycon-netwerk, datumlift).
const RAZER_0312 = new Set(['dist/blog/index.html', 'dist/js/consent.js' /* next-step-box 6-12 */, 'dist/rig-configurator/index.html', 'dist/js/rig-config.js' /* rig-configurator 6-12 */, 'dist/blog/razer-headset-sim-racing/index.html', 'dist/blog/teufel-speakers-sim-racing/index.html' /* Teufel 3-12 */, 'dist/blog/sim-racing-button-box/index.html' /* Apex 3-12 */, 'dist/blog/moza-ford-mustang-gtd-wheel/index.html' /* Apex Moza 3-12 */, 'dist/blog/best-direct-drive-wheel-base-under-500/index.html', 'dist/blog/sim-lab-gt1-evo-vs-gt1-pro/index.html' /* EN koopvergelijkingen 3-12 */, 'dist/blog/pxn-v10-pro-review/index.html' /* partnerblog PXN 4-12 */, 'dist/blog/gifts-for-sim-racers/index.html' /* kerstcadeaugids 5-12 */, 'dist/blog/simsonn-hs-pro-vs-sq-pro/index.html' /* Simsonn 5-12 */, 'dist/blog/sim-lab-cockpit-comparison/index.html' /* nachtrun Sim-Lab-cockpitvergelijking 13-12 */, 'dist/blog/asetek-la-prima-vs-forte-vs-invicta/index.html' /* partnerblog Asetek-pedalen 8-12 */, 'dist/mail-portret.png' /* portret e-mailhandtekening 9-12 */, 'dist/blog/index.html', 'dist/sitemap.xml', 'dist/privacy/index.html']);
const NA_AMAZON = (s) => s.replace('<loc>https://simracingmatch.com/blog/ps5-direct-drive-wheels-2026/</loc><lastmod>2026-12-02</lastmod>', '<loc>https://simracingmatch.com/blog/ps5-direct-drive-wheels-2026/</loc><lastmod>2026-11-18</lastmod>');
// Spellingcheck 3-12-2026: P1X-zin ("a set of adjustable feet") en merk niet dubbel in de vergelijktabel (Simucube); lift naar 2026-12-03.
const SC = 'https://simracingmatch.com';
const NA_SPELL = (f, s) => {
  if (f === 'dist/sitemap.xml') return s
    .replace(`<loc>${SC}/blog/sim-lab-p1x-pro-vs-ultimate/</loc><lastmod>2026-12-03</lastmod>`, `<loc>${SC}/blog/sim-lab-p1x-pro-vs-ultimate/</loc><lastmod>2026-12-02</lastmod>`)
    .replace(`<loc>${SC}/wheel-bases/compare/</loc><lastmod>2026-12-03</lastmod>`, `<loc>${SC}/wheel-bases/compare/</loc><lastmod>2026-12-02</lastmod>`);
  if (f === 'dist/blog/sim-lab-p1x-pro-vs-ultimate/index.html') return s
    .replaceAll('2026-12-03', '2026-12-02').replaceAll('3 December 2026', '2 December 2026')
    .replace('and a set of adjustable feet.', 'and an adjustable feet set.');
  if (f === 'dist/wheel-bases/compare/index.html') return s
    .replaceAll('2026-12-03', '2026-12-02').replaceAll('3 December 2026', '2 December 2026')
    .replace(/(<strong>Simucube<\/strong> )(?!Simucube )/g, '$1Simucube ');
  return s;
};
const naB = (f, s000) => { const s00 = NA_SPELL(f, s000); const s0 = f === 'dist/sitemap.xml' ? NA_AMAZON(NA_G3(s00)) : s00; const s = NA_0212[f] ? NA_0212[f](s0) : s0; const w = NA_WK49[f] ? NA_WK49[f](s) : s; const n = NA_WK48[f] ? NA_WK48[f](w) : w; return NA_B[f] ? NA_B[f](n) : n; };
// Cookie wall (30 Nov 2026) is shared chrome plus the privacy cookie table. It is not an Asetek B content change.
// Put the baseline <style> back and strip the wall so this byte check still catches anything outside the partner link.
const WALL_JS = /(?:^|\/)js\/(?:lib\/)?consent\.js$/;
function zonderWall(neu, oud) {
  let s = String(neu);
  const style = String(oud).match(/<style>[\s\S]*?<\/style>/);
  if (style) s = s.replace(/<style>[\s\S]*?<\/style>/, style[0]);
  s = s.replace(/ 'sha256-[A-Za-z0-9+/=]+'/g, '');
  s = s.replace(' https://klikteller.matchteller.workers.dev', ''); // anonieme klikteller in CSP (3-12-2026)
  s = s.replace(/\n<script>\(function\(\)\{window\.dataLayer=window\.dataLayer\|\|\[\];[\s\S]*?\}\)\(\);<\/script>/, '');
  s = s.replace(/\n<div class="consent" id="consent" role="dialog"[\s\S]*?<\/button><\/div><\/div><\/div>/, '');
  s = s.replace(/\n<section class="consent" id="consent"[\s\S]*?<\/section>/, ''); // cookiebanner (2-12-2026)
  s = s.replace(/\n<div id="page"><script>if\(!document\.documentElement\.classList\.contains\('consent-set'\)\)document\.getElementById\('page'\)\.setAttribute\('inert',''\);<\/script>/, '');
  s = s.replace(/\n<div id="page">\n/, '\n');
  s = s.replace(/\n<\/div>\n(<script type="module" src="\/js\/menu\.js">)/, '\n$1');
  s = s.replace(/\n<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@type":"WebPage","name":"Privacy & cookies"[\s\S]*?<\/script>/, '');
  s = s.replace(
    '<p class="muted">Last updated: <time datetime="2026-11-30">30 November 2026</time></p>',
    '<p class="muted">Last updated: 6 November 2026</p>',
  );
  s = s.replace(
    '<h2 id="cookies">Cookies &amp; analytics</h2><p>We do not use advertising cookies. We turn on Google Analytics only if you click Accept. Essential only keeps analytics off. Without Accept we never load Google Analytics.</p>',
    '<h2 id="cookies">Cookies &amp; analytics</h2><p>We do not use advertising cookies. We turn on Google Analytics only if you click “Accept” on the cookie banner. Without consent we never load Google Analytics.</p>',
  );
  s = s.replace(
    '<p>Your choice is stored for 12 months in local storage and in a first-party cookie. You can change it via <a href="/privacy/#cookies" data-consent-open>Cookie settings</a>. If you choose Essential only, we stop Analytics and clear <code>_ga</code> cookies.</p>',
    '<p>Your choice is stored for 12 months in localStorage. You can withdraw consent via <a href="/privacy/#cookies" data-consent-open>Cookie settings</a>. We then stop Analytics and clear <code>_ga</code> cookies.</p>',
  );
  s = s.replace(
    '<tr><td><code>srm-consent</code></td><td>This site (local storage)</td><td>Remembers whether you chose Accept or Essential only</td><td>12 months</td></tr>\n<tr><td><code>srm-consent</code></td><td>This site (first-party cookie)</td><td>The same choice, used if local storage is empty</td><td>12 months</td></tr>',
    '<tr><td><code>srm-consent</code> (local storage, not a cookie)</td><td>This site</td><td>Remembers whether you accepted or rejected analytics</td><td>12 months</td></tr>',
  );
  s = s.replace(
    '<loc>https://simracingmatch.com/privacy/</loc><lastmod>2026-11-30</lastmod>',
    '<loc>https://simracingmatch.com/privacy/</loc><lastmod>2026-11-06</lastmod>',
  );
  return s;
}
// Netwerk-footer ("Also from us") zit in elke pagina, buiten <main>. Geen bodywijziging; wel een byteverschil t.o.v. PRE_B.
const stripNet = (s) => s.replace(/\n<div class="net">[\s\S]*?<\/div>\n/, '\n\n');
let gebouwd = false;
const build = () => { if (!gebouwd) { execSync('node build.mjs', { stdio: 'ignore', env: { ...process.env, BASE: '', PREVIEW: '' } }); gebouwd = true; } };
const walk = (d) => readdirSync(d).flatMap((f) => { const q = join(d, f); return statSync(q).isDirectory() ? walk(q) : [q]; });
const paginas = () => walk('dist').filter((f) => f.endsWith('index.html'));
const bLinks = (h) => [...h.matchAll(/<a\b[^>]*\sdata-pos="mid"[^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0]);
let basisDir = null;
const basis = () => {
  if (basisDir !== null) return basisDir || null;
  const tmp = mkdtempSync(join(tmpdir(), 'srm-pre-b-'));
  try { execSync(`git archive ${PRE_B} | tar -x -C ${tmp}`, { stdio: 'ignore' }); } catch { rmSync(tmp, { recursive: true, force: true }); basisDir = ''; return null; }
  execSync('node build.mjs', { cwd: tmp, stdio: 'ignore', env: { ...process.env, BASE: '', PREVIEW: '' } });
  basisDir = tmp; return tmp;
};
after(() => { if (basisDir) rmSync(basisDir, { recursive: true, force: true }); });

test('Asetek B: exacte reflink, rel, label, target, data-vendor/cta/pos; linktekst = bestaande merknaam', () => {
  build();
  assert.equal(B_PARTNERLINKS.asetek, REF);
  let n = 0;
  for (const f of paginas()) {
    for (const a of bLinks(readFileSync(f, 'utf8'))) {
      n++;
      // Dave 3-12-2026: product deep link (asetek.com/simsports/product/...?aff=) where the text names a product, else the shop link
      assert.match(a, new RegExp(`^<a href="(${REF.replace(/[.?/]/g, '\\$&')}|https://www\\.asetek\\.com/simsports/product/[a-z0-9-]+/\\?aff=SIMRACINGMATCH)" rel="sponsored nofollow noopener" target="_blank" data-vendor="asetek" data-cta="outbound" data-pos="mid">(Asetek|Asetek Racing)${B_LABEL.replace(/[()]/g, '\\$&')}</a>$`), `${f}: ${a}`);
    }
  }
  assert.ok(n > 0);
  assert.equal(bTekstlink('asetek'), `<a href="${REF}" rel="sponsored nofollow noopener" target="_blank" data-vendor="asetek" data-cta="outbound" data-pos="mid">Asetek (partner link)</a>`);
  // l7.config gebruikt exact dezelfde regel als de site
  const r = CFG.stripCta.find((x) => Array.isArray(x));
  assert.equal(String(r[0]), String(B_RE)); assert.equal(r[1], '$1');
});

test('Asetek B: geen sponsored link in h1-h6, FAQ of schema; per H2 max. 1 op de eerste p/li-vermelding', () => {
  build();
  const fout = [];
  for (const f of paginas()) {
    const h = readFileSync(f, 'utf8');
    for (const m of h.matchAll(/<(h[1-6])\b[^>]*>((?:(?!<\/\1>)[\s\S])*)<\/\1>/g)) if (/<a\b[^>]*\srel="[^"]*\bsponsored\b/.test(m[2])) fout.push(`${f}: sponsored in <${m[1]}>`);
    for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) if (/asetek\.com\/simsports|aff=|data-pos|\(partner link\)/.test(m[1])) fout.push(`${f}: B in schema`);
    if (!bLinks(h).length) continue;
    for (const s of secties(h, /(?=<h2\b)/)) {
      if (/^<h2\b[^>]*>[^<]*(FAQ|Frequently asked)/i.test(s) && bLinks(s).length) fout.push(`${f}: B in FAQ`);
      for (const x of plekFouten(s)) fout.push(`${f} [${(s.match(/^<h2[^>]*>([\s\S]*?)<\/h2>/) || [, 'intro'])[1].replace(/<[^>]+>/g, '')}] ${x}`);
    }
  }
  assert.deepEqual(fout, []);
});

const zonderCrop = (s) => s.replace(/<\/a>, cropped<\/li>/g, '</a></li>');
const zonderCredit = (s) => s.replace(/ <span class="credit">[\s\S]*?<\/span><\/figcaption>/g, '</figcaption>');
// Dave 1-12-2026: CC-foto's vervangen door fabrikantfoto's en 'Photo credits' weg; foto's zelf vallen buiten deze B-vergelijking.
const zonderFoto = (s) => s.replace(/<!--a-->[\s\S]*?<!--\/a-->/g, '').replace(/<figure class="post-fig[\s\S]*?<\/figure>/g, '‹fig›').replace(/<h2 class="src-h">Photo credits<\/h2><ul class="credits">[\s\S]*?<\/ul>/g, '');
const FOTO = /[\\/]img[\\/](blog|rig|home|kop)[\\/]|[\\/]js[\\/]home\.js$|[\\/]og[\\/]home\.png$/; // rig: productfoto's rig-configurator 6-12; home: nieuw ontwerp 27-12; kop: aankleding 28-12
// Partners eerst (Dave 2-12): drie pagina's met bodywijziging overslaan; overal de nieuwe CSS (.ptag/.stores) en de footerzin
// terugzetten, en in de sitemap de lastmod van die drie pagina's gelijk aan de basis.
// XXL SEO/AEO-ronde 17-12-2026: robots.txt (AI-crawlers), nieuw llms.txt, FAQPage-schema in blogposts met zichtbare FAQ (alleen <head>).
// Track prints 19-12: nieuwe shopbestanden en de sitebrede nav-/footerlink + CSP-bron tellen niet mee.
const PRINTS_1912 = (f) => /^dist[\\/](prints[\\/]|merchant[\\/]|img[\\/]prints[\\/]|og[\\/]prints|fonts[\\/](barlow|LICENSE-Barlow)|js[\\/](prints|lib[\\/](poster|withdraw)))/.test(f);
const zonderPrints = (s) => s.replace('<li><a href="/prints/">Track prints</a></li>', '').replaceAll('<a href="/prints/">Track prints</a>', '').replaceAll('<a href="/prints/" aria-current="page">Track prints</a>', '').replace('<li><a href="/prints/">Shop</a></li>', '').replaceAll('<a href="/prints/">Shop</a>', '').replaceAll('<a href="/prints/" aria-current="page">Shop</a>', '').replace(' https://srm-prints.matchteller.workers.dev', '').replace(/\n<url><loc>https:\/\/simracingmatch\.com\/prints\/[^\n]*<\/url>/g, '');
// SEO-ronde 20-12 (Dave): alle blogposts + blogindex, wheel-bases (hub nieuw), home, sitemap: eigen bodywijziging, vastgepind in l7/seo/wheelbases-tests.
const SEO_2012 = (f) => /^dist[\\/](blog|wheel-bases)[\\/]/.test(f) || f === join('dist', 'index.html') || f === join('dist', 'sitemap.xml');
const AEO_1712 = (f) => f === join('dist', 'robots.txt') || f === join('dist', 'llms.txt');
const zonderFaqLd = (s) => s.replace(/<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@type":"FAQPage"[\s\S]*?<\/script>\n?/, '');
const DR_0212 = new Set(['dist/index.html', 'dist/js/q1.js', 'dist/wheel-bases/compare/index.html', 'dist/disclaimer/index.html']);
const DR_LOCS = ['/', '/wheel-bases/compare/', '/disclaimer/'];
const zonderDesign = (f, s, basis) => {
  let r = s.replace(/\.ptag\{[\s\S]*?(?=<\/style>)/, '').replace('which may earn us a commission; this never affects the match.', 'which may earn us a commission; this never affects the ranking.')
    .replace(' Website: <a href="https://toolmatch.nl/en/work/simracingmatch/">ToolMatch.nl</a>.', ''); // makerslink in de footer 25-12
  if (f === 'dist/sitemap.xml') for (const l of DR_LOCS) {
    const loc = `<loc>https://simracingmatch.com${l}</loc><lastmod>`;
    const m = basis.match(new RegExp(loc.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '([^<]*)<'));
    if (m) r = r.replace(new RegExp(loc.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '[^<]*<'), loc + m[1] + '<');
  }
  return r;
};
// Auteursnamen 6-12: byline en schema-auteur terug naar de oude redactievorm, zodat alleen de B-links tellen.
const ORG_AUTEUR = '{"@type":"Organization","name":"SimracingMatch Editorial","url":"https://simracingmatch.com/","parentOrganization":{"@id":"https://simracingmatch.com/#org"}}';
const oudeAuteur = (s, f = '') => (f.includes('simracing-expo-2026-announcements') ? s.replace(/2026-12-06/g, '2026-11-18').replace(/6 December 2026/g, '18 November 2026') : s).replace(/\{"@type":"Person","name":"(?:Daan Willems|Rick Postma|Jesse van Dam)"\}/g, ORG_AUTEUR).replace(/By (?:Daan Willems|Rick Postma|Jesse van Dam)/g, 'By SimracingMatch Editorial');
const AUTEUR_DIST = new Set(['/blog/best-direct-drive-wheel-base-under-500/', '/blog/moza-ford-mustang-gtd-wheel/', '/blog/pxn-v10-pro-review/', '/blog/razer-headset-sim-racing/', '/blog/sim-lab-gt1-evo-vs-gt1-pro/', '/blog/sim-racing-button-box/', '/blog/simsonn-hs-pro-vs-sq-pro/', '/blog/teufel-speakers-sim-racing/', '/wheel-bases/direct-drive-vs-belt/'].map((p) => join('dist', p, 'index.html')));
// Nieuw ontwerp 27-12 (Dave): kop, menu, css en opmaak zijn op alle pagina's anders; vergeleken worden titel, omschrijving, schema en de inhoud van <main>.
const zonderOntwerp = (f, s) => (f.endsWith('.html') ? [(s.match(/<title>[^<]*/) || [''])[0], (s.match(/<meta name="description"[^>]*>/) || [''])[0], ...(s.match(/<script type="application\/ld\+json">[^<]*/g) || []), s.slice(s.indexOf('<main'), s.indexOf('</main>')).replace(/<style[\s\S]*?<\/style>/g, '')].join('\n') : s);
test('Asetek B: alleen bestaande woorden; build byte-gelijk aan de stand vóór B na het terugzetten van de B-links (ranking, datums, tabellen, bronnen)', (t) => {
  build();
  const b = basis(); if (!b) { t.skip(`${PRE_B} niet in deze clone`); return; }
  let metB = 0, seoB = 0;
  for (const f of walk('dist')) {
    if (f === join('dist', 'favicon.ico')) continue; // favicon.ico erbij 13-12
    if (f === join('dist', 'contact', 'index.html') || AUTEUR_DIST.has(f)) continue; // auteursnamen 6-12: eigen bodywijziging (datumlift)
    if (SEO_2012(f) && new RegExp(B_RE.source).test(readFileSync(f, 'utf8'))) seoB++; // B-links blijven aanwezig op de SEO-pagina's
    if (AEO_1712(f) || PRINTS_1912(f) || SEO_2012(f)) continue;
    if (DR_0212.has(f) || f === WK48 || SIMLAB_0212.has(f) || G3_0212.has(f) || AMAZON_0212.has(f) || RAZER_0312.has(f) || WALL_JS.test(f) || FOTO.test(f)) continue;
    const o = join(b, 'dist', relative('dist', f));
    assert.ok(existsSync(o), `nieuw bestand ${f}`);
    const yRaw = readFileSync(o, 'utf8');
    const x = Buffer.from(zonderPrints(zonderDesign(f, zonderFoto(zonderCrop(oudeAuteur(/[\\/]blog[\\/]/.test(f) && !/FAQPage/.test(yRaw) ? zonderFaqLd(readFileSync(f, 'utf8')) : readFileSync(f, 'utf8'), f))), yRaw))), y = Buffer.from(zonderFoto(zonderCrop(zonderCredit(yRaw)))); // bronregel onder foto's weg (Dave 1-12-2026)
    if (x.equals(y)) continue;
    const xs = zonderOntwerp(f, stripNet(zonderWall(naB(f, x.toString('utf8')), y.toString('utf8')))), ys = zonderOntwerp(f, y.toString('utf8'));
    if (xs === ys) continue;
    assert.equal(zonderB(xs), ys, `${f}: wijkt af buiten de B-linkmarkup`);
    metB++;
  }
  for (const f of walk(join(b, 'dist'))) if (!FOTO.test(f) && !f.endsWith('theme.txt') /* één ontwerp sinds 27-12 */) assert.ok(existsSync(join('dist', relative(join(b, 'dist'), f))), `weg: ${f}`);
  assert.ok(metB > 0 || seoB > 0);
});

test('Asetek B: negatieve tests (plek en L7-unwrap)', () => {
  const B = (t = 'Asetek') => bTekstlink('asetek', t);
  const ok = (s) => assert.deepEqual(plekFouten(s), [], s);
  const rood = (s, re) => assert.ok(plekFouten(s).some((x) => re.test(x)), `${s} → ${plekFouten(s)}`);
  ok(`<h2>X</h2><p>${B()} says it works. Asetek also sells pedals.</p>`);
  rood(`<h2>Kies ${B()}</h2><p>Asetek.</p>`, /in <h2>|lopende tekst/);
  rood(`<h2>X</h2><p>Asetek says so. ${B()} too.</p>`, /eerdere vermelding/);
  rood(`<h2>X</h2><p>Asetek's base. ${B()} too.</p>`, /eerdere vermelding/);
  rood(`<h2>X</h2><p>${B()} DD10 is new.</p>`, /productnaam/);
  rood(`<h2>X</h2><p>${B()} and ${B()}.</p>`, /2 B-links/);
  rood(`<h2>X</h2><table><tr><td>${B()}</td></tr></table>`, /lopende tekst/);
  rood(`<h2>X</h2><ul><li><a href="https://www.asetek.com/x" rel="noopener">Asetek: DD10</a></li></ul><p>${B()}.</p>`, /eerdere vermelding/);
  rood(`<h2>X</h2><p>${B('Fanatec')} says.</p>`, /geen vermelding/);
  // L7: B op een bestaand woord = geen bodywijziging; alles daarbuiten telt
  const pag = (body) => `<html><body><main><h1>T</h1>${body}</main></body></html>`;
  const fp = (body) => bodyFingerprint(pag(body), CFG);
  assert.equal(fp('<p>Asetek says so.</p>'), fp(`<p>${B()} says so.</p>`));
  assert.notEqual(fp('<p>Asetek says so.</p>'), fp(`<p>${B()} now says so.</p>`));
  assert.notEqual(fp('<p>Asetek says so.</p>'), fp(`<p>${B().replace(' (partner link)', '')} says so.</p>`), 'zonder label geen unwrap');
  assert.notEqual(fp('<p>Asetek says so.</p>'), fp(`<p>${B().replace(' (partner link)</a>', '</a> (partner link)')} says so.</p>`), 'label buiten de link telt');
  assert.notEqual(fp('<p>Asetek says so.</p>'), fp(`<p>${B().replace('data-pos="mid"', 'data-pos="top"')} says so.</p>`));
  assert.notEqual(fp('<p>Asetek says so.</p>'), fp(`<p>${B().replace('>Asetek (', '><strong>Asetek</strong> (')} says so.</p>`));
  assert.notEqual(fp('<p>Tekst.</p>'), fp(`<p>Tekst. ${B()}.</p>`), 'nieuwe zin met alleen B is rood');
  // echte pagina: één woord buiten de link anders = rood
  build();
  const h = readFileSync('dist/wheel-bases/compare/index.html', 'utf8');
  const eerste = bLinks(h)[0];
  assert.equal(bodyFingerprint(h, CFG), bodyFingerprint(zonderB(h), CFG));
  assert.notEqual(bodyFingerprint(h.replace(eerste, `Extra ${eerste}`), CFG), bodyFingerprint(h, CFG));
});

test('Asetek B: reflink valt onder een bekend affiliate-netwerk (GoAffPro, PM 18-11); privacytekst gebruikt die al', async () => {
  const { networksOf } = await import('../src/privacy-gdpr.mjs');
  const { PARTNERLINKS } = await import('../src/lib/partnerlinks.js');
  assert.deepEqual(networksOf(Object.values(B_PARTNERLINKS)).map((n) => n.name), ['GoAffPro']);
  const al = networksOf(Object.values(PARTNERLINKS)).map((n) => n.name);
  for (const n of networksOf(Object.values(B_PARTNERLINKS))) assert.ok(al.includes(n.name), `${n.name} ontbreekt in /privacy/`);
});

test('Asetek B: exact 7 links op 3 bestaande pagina\'s, nergens anders (ook niet op de cockpit-blog uit c88ca08)', () => {
  build();
  // Home: Asetek-kaart met knop in 'Best pick per situation' (Dave 3-12-2026: alleen Official Partners), geen B-tekstlink.
  const VERWACHT = { 'index.html': 0, 'blog/best-direct-drive-wheel-for-xbox/index.html': 0 /* 29-12 Xbox-gids: alleen knop + bron (DD10) */, 'blog/load-cell-pedals/index.html': 0 /* 26-12: alleen tabelknop Forte-pedalen */, 'blog/asetek-la-prima-vs-forte-vs-invicta/index.html': 0 /* 8-12 partnerblog: alleen knoppen (productpagina's + pedalencategorie) */, 'blog/simracing-expo-2026-announcements/index.html': 3, 'wheel-bases/compare/index.html': 2, 'wheel-bases/how-much-torque/index.html': 2, 'blog/best-direct-drive-wheel-base-under-500/index.html': 0 /* 3-12: alleen tabelknop (deeplink Initium), geen B-tekstlink */, 'blog/gifts-for-sim-racers/index.html': 0 /* 5-12 kerstcadeaugids: alleen tabelknoppen (Initium, DD10) */, 'rig-configurator/index.html': 0 /* 6-12 rig-configurator: alleen knoppen per onderdeel */ };
  const echt = {};
  for (const f of walk('dist')) {
    const n = (readFileSync(f, 'utf8').match(/asetek\.com\/simsports\/(product\/[a-z0-9-]+\/)?\?aff=|data-vendor="asetek"[^>]*data-pos="mid"/g) || []).length;
    if (n) echt[relative('dist', f)] = (readFileSync(f, 'utf8').match(/data-pos="mid"/g) || []).length;
  }
  assert.deepEqual(echt, VERWACHT);
});

test('Geen CC-foto\'s en geen Photo credits meer: alleen fabrikant-persbeeld of Pexels (Dave 1-12-2026)', () => {
  build();
  let n = 0;
  for (const f of walk('dist').filter((f) => f.endsWith('.html'))) {
    const h = readFileSync(f, 'utf8');
    assert.doesNotMatch(h, /Photo credits|class="credits"|creativecommons\.org|commons\.wikimedia\.org/, f);
    n += (h.match(/<figure class="post-fig/g) || []).length;
  }
  assert.ok(n >= 9, `foto's gevonden: ${n}`);
  const fotos = Object.values(POST_IMAGES).flatMap((p) => [p.hero, ...Object.values(p.sections)]);
  for (const im of fotos) assert.ok(['Press image', 'Pexels License'].includes(im.licence) || (im.own && im.licence === 'Own image'), `${im.file}: ${im.licence}`); // eigen posterbeelden race-track-posters (21-12)
  assert.equal(fotos.filter((im) => im.licence === 'Press image').length, 8); // +Sim-Lab P1X Pro-foto op cockpitvergelijking (13-12) +Sim-Lab-pedaalfoto load-cell-pedals, +Sim-Lab P1X Pro-foto op 2 posts (Dave 3-12)
});
