import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PARTNERLINKS, knop, zonderB } from '../src/lib/partnerlinks.js';
import { hreflangTags } from '../src/layout.mjs';
import { networkFor } from '../src/network.mjs';

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const unesc = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

test('hreflang: en + x-default; nl omitted when empty', () => {
  const t = hreflangTags('https://simracingmatch.com/', '');
  assert.match(t, /hreflang="en" href="https:\/\/simracingmatch\.com\/"/);
  assert.match(t, /hreflang="x-default" href="https:\/\/simracingmatch\.com\/"/);
  assert.ok(!t.includes('hreflang="nl"'));
  const withNl = hreflangTags('https://simracingmatch.com/', 'https://simracingmatch.com/nl/');
  assert.match(withNl, /hreflang="nl" href="https:\/\/simracingmatch\.com\/nl\/"/);
});

test('build (production theme A): pages, sitemap, CNAME, English, tracking hooks', () => {
  execSync('node build.mjs', { env: { ...process.env, BASE: '', PREVIEW: '', GO_LIVE: '1', THEME: 'A' } });
  assert.equal(readFileSync('dist/theme.txt', 'utf8').trim(), 'A');
  const html = walk('dist').filter((f) => f.endsWith('.html') && !/\/google[0-9a-f]+\.html$/.test(f));
  // home, privacy, disclaimer, contact, blog (noindex), 404
  assert.ok(html.length >= 5, `pages ${html.length}`);
  const sm = readFileSync('dist/sitemap.xml', 'utf8');
  assert.match(readFileSync('dist/robots.txt', 'utf8'), /Sitemap: https:\/\/simracingmatch\.com\/sitemap\.xml/);
  assert.equal(readFileSync('dist/CNAME', 'utf8').trim(), 'simracingmatch.com');
  const home = readFileSync('dist/index.html', 'utf8');
  assert.match(home, /lang="en"/);
  assert.match(home, /data-theme="A"/);
  assert.match(home, /hreflang="en"/);
  assert.match(home, /hreflang="x-default"/);
  assert.ok(!home.includes('hreflang="nl"'));
  // Match live since 5-11 (MATCH_LIVE=true): the hero CTA starts the match, no "coming soon" left.
  assert.match(home, /<a class="btn lg" href="\/#setup-match" data-cta="home_hero" data-quiz="start">Find your setup<\/a>/);
  assert.ok(!home.includes('Preview the 5 questions'));
  assert.match(home, /html\{scroll-padding-top:80px\}/);
  assert.match(home, /role="dialog"/);
  assert.match(home, /aria-modal="true"/);
  assert.match(home, /aria-labelledby="consent-brand"/);
  const dialog = home.slice(home.indexOf('<div class="consent"'), home.indexOf('<div id="page">'));
  assert.match(dialog, /id="consent-brand"/);
  assert.match(dialog, /class="logo"><span>Simracing<span class="wm-match">match<\/span>\.com<\/span><\/span>/);
  assert.match(dialog, /class="consent-kicker">Cookies</);
  assert.ok(dialog.includes(home.match(/<a class="logo" href="\/" aria-label="SimracingMatch, home">([\s\S]*?)<\/a>/)[1]), 'dialog reuses the header logo mark');
  assert.ok(home.indexOf('role="dialog"') < home.indexOf('<main'), 'cookie wall sits outside main');
  assert.match(home, />Accept<\/button>/);
  assert.match(home, />Essential only<\/button>/);
  assert.doesNotMatch(home, />Reject<\/button>|Weigeren|Accepteren|Alleen essentieel/);
  assert.match(home, /data-consent-open>Cookie settings</);
  assert.doesNotMatch(home, /body\.has-consent\{padding-bottom/);
  assert.match(home, /analytics_storage:'denied'/);
  assert.match(home, /ad_storage:'denied'/);
  assert.match(home, /ad_user_data:'denied'/);
  assert.match(home, /ad_personalization:'denied'/);
  assert.doesNotMatch(home, /consent','default',\{[^}]*analytics_storage:'granted'/);
  const css = home.match(/<style>([^<]*)<\/style>/)[1];
  assert.match(css, /\.consent \.consent-btn\{[^}]*min-height:48px/);
  assert.match(css, /\.consent \.consent-btn\{[^}]*min-width:9\.5rem/);
  const essential = css.match(/\.consent \.consent-btn\[data-c=no\]\{([^}]*)\}/);
  assert.ok(essential, 'Essential only is a full button');
  assert.match(essential[1], /border:/);
  assert.doesNotMatch(essential[1], /text-decoration|background:none|padding:0(?:;|$)/);
  assert.match(css, /position:fixed;inset:0/);
  assert.match(css, /backdrop-filter:blur\(8px\)/);
  assert.match(css, /filter:blur\(6px\);pointer-events:none/);
  for (const m of home.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    const hash = 'sha256-' + createHash('sha256').update(m[1]).digest('base64');
    assert.ok(home.includes(hash), `CSP allows inline script ${hash}`);
  }
  assert.match(home, /data-quiz="start"/);
  assert.match(home, /og:locale" content="en_US"/);
  assert.ok(!home.includes('noindex'));
  assert.ok(home.includes('Honest help choosing a sim racing setup.</p>'), 'footer tagline kort');
  assert.ok(!home.includes('never affect rankings or the match'), 'footer bottom line kort');
  assert.ok(home.includes("<meta name='impact-site-verification' value='35fa02aa-9ecb-4229-ae1e-7f5c562867eb'>"), 'Impact-meta op /');
  for (const f of html) if (!f.endsWith(join('dist', 'index.html'))) assert.ok(!readFileSync(f, 'utf8').includes('impact-site-verification'), `${f}: Impact-meta alleen op /`);
  const sisters = networkFor('simracingmatch.com');
  assert.equal(sisters.map((s) => s.naam).join(','), 'BoekhoudMatch,VerduurzaamMatch,ShopMatch,WarmtepompenMatch,ThuisaccuMatch,KassaMatch,ToolMatch');
  for (const s of sisters) assert.equal(s.wat.split(/\s+/).length >= 2 && s.wat.split(/\s+/).length <= 3, true, s.wat);
  const netOf = (html) => {
    const i = html.indexOf('<div class="net">');
    assert.ok(i >= 0, 'Also from us');
    const j = html.indexOf('</div>', i);
    return html.slice(i, j);
  };
  const net = netOf(home);
  assert.match(net, /<p class="fh">Also from us<\/p>/);
  assert.doesNotMatch(net, /rel="/);
  assert.doesNotMatch(net, /simracingmatch\.com|goodfellas|vanlangenart/i);
  for (const s of sisters) assert.ok(net.includes(`<li><a href="${s.url}">${s.logo}</a> · ${s.wat}</li>`), s.naam);
  for (const f of html) {
    if (!readFileSync(f, 'utf8').includes('<footer')) continue;
    const block = netOf(readFileSync(f, 'utf8'));
    assert.equal(block, net, f);
  }
  // Hero brand block (replaces the trackmap)
  assert.match(home, /Brands we compare/);
  assert.doesNotMatch(home, /NIGHT RACE/);
  const blk = home.match(/<div class="hero-a brands"[\s\S]*?<\/div>/);
  assert.ok(blk, 'hero brand block');
  const b = blk[0];
  assert.doesNotMatch(b.replace(/<[^>]+>/g, ' '), /partner|official/i);
  assert.doesNotMatch(b, /partner|official/i);
  const imgs = [...b.matchAll(/<img [^>]*>/g)].map((m) => m[0]);
  assert.ok(imgs.length >= 5, `brand logos ${imgs.length}`);
  for (const im of imgs) {
    assert.match(im, /width="\d+"/, im);
    assert.match(im, /height="\d+"/, im);
    assert.match(im, /alt="[^"]+"/, im);
    const src = im.match(/src="([^"]+)"/)[1];
    assert.ok(src.startsWith('/brands/') && existsSync(join('dist', src)), `logo file ${src}`);
  }
  const hrefs = [...b.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
  assert.equal(hrefs.length, imgs.length);
  for (const h of hrefs) assert.ok(h.startsWith('/') && !h.startsWith('//'), `external href ${h}`);
  assert.equal((b.match(/data-cta="hero_brand"/g) || []).length, imgs.length);
  assert.equal((b.match(/data-brand="[a-z0-9-]+"/g) || []).length, imgs.length);
  assert.doesNotMatch(b, /rel="sponsored|target="_blank"/);
  const verboden = [/Dave/i, /Wester/i, /batterijmatch/i, /reddit/i, /aggregateRating/, /reviewCount/, /ratingValue/, /★/, /content volgt/i, /Redactie /];
  for (const f of html) {
    const s = readFileSync(f, 'utf8');
    for (const r of verboden) assert.ok(!r.test(s), `${f} has ${r}`);
    if (!f.endsWith('404.html') && !f.includes('/blog/index.html')) {
      assert.match(s, /<link rel="canonical" href="https:\/\/simracingmatch\.com\//);
    }
    const title = unesc(s.match(/<title>(.*?)<\/title>/)[1]);
    assert.ok(title.length <= 60, `${f}: title ${title.length}`);
    for (const m of s.matchAll(/href="(\/[^"#?]*)/g)) {
      const path = m[1];
      const t = path.endsWith('/') ? join('dist', path, 'index.html') : join('dist', path);
      assert.ok(existsSync(t), `${f}: broken ${path}`);
    }
  }
  assert.deepEqual(Object.keys(PARTNERLINKS), ['simlab', 'pxn']);
  const k = knop('https://example.com/', 'test_pos', { partner: true, vendor: 'simlab', label: 'Sim-Lab' });
  assert.match(k, /data-vendor="simlab"/);
  assert.match(k, /data-pos="test_pos"/);
  assert.match(k, /rel="sponsored nofollow noopener"/);
  assert.doesNotMatch(k, />\s*Partner link\s*</i);
  // Expo and PS5: Moza TGS sources are ordinary manufacturer links, never partners.
  {
    const expo = readFileSync('dist/blog/simracing-expo-2026-announcements/index.html', 'utf8');
    assert.match(expo, /href="https:\/\/eu\.mozaracing\.com\/blogs\/news\/moza-tgs-2026" rel="noopener">/);
    // Moza blijft neutraal; de enige sponsored links zijn de Asetek-B-tekstlinks (18-11), die zonder blokzin.
    assert.doesNotMatch(expo, /ref=simracingmatch|<p class="pnoot">/);
    assert.doesNotMatch(zonderB(expo), /sponsored/);
    assert.doesNotMatch(expo, /<span class="partner">\s*Partner link/i);
  }
  {
    const ps5 = readFileSync('dist/blog/ps5-direct-drive-wheels-2026/index.html', 'utf8');
    assert.equal((ps5.match(/ref=simracingmatch/g) || []).length, 0, 'PS5 page: no Moza partner ref');
    // 2-12: only the Amazon.nl block may carry sponsored links on this page (no Moza or other partner refs).
    for (const a of ps5.match(/<a [^>]*rel="[^"]*\bsponsored\b[^>]*>/g) || []) assert.match(a, /href="https:\/\/www\.amazon\.nl\/dp\/[A-Z0-9]{10}\?tag=matchcheck-21"/, 'PS5 page: only Amazon sponsored links');
    assert.match(ps5, /href="https:\/\/eu\.mozaracing\.com\/blogs\/news\/moza-tgs-2026" rel="noopener">Moza Racing: PS5 racing wheels at TGS 2026<\/a>/);
    assert.doesNotMatch(ps5, /moza-tgs-2026"[^>]*(data-vendor|data-cta)/);
    assert.doesNotMatch(ps5, /<span class="partner">\s*Partner link/i);
    assert.doesNotMatch(ps5.replace(/<div class="amz">[\s\S]*?<\/div>/, ''), /<p class="pnoot">/, 'PS5 page: partner note only in the Amazon block');
  }
});

test('build theme B + preview', () => {
  execSync('node build.mjs', { env: { ...process.env, BASE: '/simracingmatch-site', GO_LIVE: '', THEME: 'B' } });
  const s = readFileSync('dist/index.html', 'utf8');
  assert.match(s, /data-theme="B"/);
  assert.match(s, /noindex/);
  assert.match(s, /PIT WALL/);
  assert.ok(!existsSync('dist/CNAME'));
  execSync('node build.mjs', { env: { ...process.env, BASE: '', GO_LIVE: '1', THEME: 'A' } });
});

test('analytics: quiz_start + quiz_complete stub + vendor_click', () => {
  const c = readFileSync('src/assets/js/consent.js', 'utf8');
  assert.match(c, /track\('quiz_start'/);
  assert.match(c, /track\('quiz_complete'/);
  assert.match(c, /track\('vendor_click'/);
  assert.match(c, /sm:quiz/);
  assert.match(readFileSync('src/lib/consent.js', 'utf8'), /'srm-consent'/);
  execSync('node build.mjs', { env: { ...process.env, BASE: '', GO_LIVE: '1', GA_ID: 'G-TEST1234', THEME: 'A' } });
  assert.match(readFileSync('dist/index.html', 'utf8'), /data-ga="G-TEST1234"/);
  assert.match(readFileSync('dist/privacy/index.html', 'utf8'), /_ga/);
});

test('blog posts: title <=60, meta <=155, one H1, BlogPosting, sitemap, index, links', () => {
  execSync('node build.mjs', { env: { ...process.env, BASE: '', GO_LIVE: '1', THEME: 'A' } });
  const sm = readFileSync('dist/sitemap.xml', 'utf8');
  const index = readFileSync('dist/blog/index.html', 'utf8');
  assert.ok(!index.includes('noindex'), 'blog index indexable');
  assert.match(sm, /<loc>https:\/\/simracingmatch\.com\/blog\/<\/loc>/);
  const home = readFileSync('dist/index.html', 'utf8');
  assert.match(home, /id="setup-match"/);
  const PUBLISHED = { 'simracing-expo-2026-announcements': '2026-10-19', 'ps5-direct-drive-wheels-2026': '2026-10-19', 'load-cell-pedals': '2026-11-05', 'sim-lab-p1x-pro-vs-ultimate': '2026-11-11', 'sim-racing-cockpit-guide': '2026-11-19' };
  for (const [slug, published] of Object.entries(PUBLISHED)) {
    const s = readFileSync(`dist/blog/${slug}/index.html`, 'utf8');
    const title = unesc(s.match(/<title>(.*?)<\/title>/)[1]);
    assert.ok(title.length <= 60, `${slug}: title ${title.length}`);
    const desc = unesc(s.match(/<meta name="description" content="([^"]*)"/)[1]);
    assert.ok(desc.length >= 70 && desc.length <= 155, `${slug}: meta ${desc.length}`);
    assert.equal((s.match(/<h1[\s>]/g) || []).length, 1, `${slug}: H1`);
    const lds = [...s.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const bp = lds.find((x) => x['@type'] === 'BlogPosting');
    assert.ok(bp, `${slug}: BlogPosting`);
    assert.equal(bp.datePublished, published);
    assert.equal(bp.author.name, 'SimracingMatch Editorial');
    assert.equal(bp.mainEntityOfPage, `https://simracingmatch.com/blog/${slug}/`);
    assert.equal(bp.headline, title);
    assert.ok(sm.includes(`<loc>https://simracingmatch.com/blog/${slug}/</loc>`), `${slug}: sitemap`);
    assert.ok(index.includes(`href="/blog/${slug}/"`), `${slug}: blog index`);
    assert.ok(!/href="https:\/\/simracingmatch\.com/.test(s.replace(/<link[^>]+>/g, '')), `${slug}: absolute internal link`);
    assert.match(s, /<p class="post-cta"><a href="\/#setup-match" class="btn" data-cta="blog_match" data-quiz="start">Find your setup<\/a><a href="\/blog\/">[^<]+<\/a>/);
  }
  execSync('node build.mjs', { env: { ...process.env, BASE: '/simracingmatch-site', GO_LIVE: '', THEME: 'B' } });
  const pv = readFileSync('dist/blog/ps5-direct-drive-wheels-2026/index.html', 'utf8');
  assert.match(pv, /href="\/simracingmatch-site\/blog\/simracing-expo-2026-announcements\/"/);
  assert.match(pv, /href="\/simracingmatch-site\/#setup-match"/);
  assert.ok(!pv.includes('/simracingmatch-site/simracingmatch-site/'));
  execSync('node build.mjs', { env: { ...process.env, BASE: '', GO_LIVE: '1', THEME: 'A' } });
});
