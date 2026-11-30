// Eigen consent-sleutel per site (srm-consent, niet meer sm-consent); keuze en GA-gating blijven werken.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONSENT_KEY, CONSENT_COOKIE, CONSENT_VERSION, createConsent, readConsent, saveConsent } from '../src/lib/consent.js';

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

test('consent-sleutel is srm-consent; geen sm-consent meer in src of dist', () => {
  assert.equal(CONSENT_KEY, 'srm-consent');
  execSync('node build.mjs', { env: { ...process.env, BASE: '', PREVIEW: '', GO_LIVE: '1', GA_ID: 'G-TEST1234', LEADS_PREVIEW: '' } });
  const files = [...walk('src'), ...walk('dist')].filter((f) => /\.(m?js|html)$/.test(f));
  assert.deepEqual(files.filter((f) => readFileSync(f, 'utf8').includes('sm-consent')), []);
  assert.match(readFileSync('dist/privacy/index.html', 'utf8'), /srm-consent/);
});

test('weigeren en accepteren: GA pas na toestemming, keuze onder de nieuwe sleutel', () => {
  const mk = () => {
    const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
    const loads = [];
    const c = createConsent({ gaId: 'G-TEST1234', storage: store, doc: { cookie: '', referrer: '' }, win: { location: { href: 'https://example.test/' } }, hostname: 'example.test', load: (s) => loads.push(s) });
    return { store, loads, c };
  };
  const a = mk();
  assert.equal(a.c.init(), true, 'zonder keuze: melding tonen');
  assert.equal(a.loads.length, 0, 'zonder keuze geen gtag.js');
  a.c.reject();
  assert.equal(a.loads.length, 0, 'na Weigeren geen gtag.js');
  assert.equal(JSON.parse(a.store.data['srm-consent']).choice, 'denied');
  assert.equal(a.c.track('x'), false);
  const b = mk();
  b.c.accept();
  assert.equal(b.loads.length, 1);
  assert.match(b.loads[0], /googletagmanager\.com\/gtag\/js\?id=G-TEST1234/);
  assert.equal(JSON.parse(b.store.data['srm-consent']).choice, 'granted');
  b.store.data['sm-consent'] = b.store.data['srm-consent']; delete b.store.data['srm-consent'];
  const c2 = createConsent({ gaId: 'G-TEST1234', storage: b.store, doc: { cookie: '' }, win: {}, hostname: 'example.test', load: () => { throw new Error('mag niet laden'); } });
  assert.equal(c2.init(), true, 'oude sm-consent-keuze telt niet: melding opnieuw (goedgekeurd)');
});

test('versie 2, cookie en localStorage, Consent Mode v2 default denied', () => {
  assert.equal(CONSENT_VERSION, 2);
  assert.equal(CONSENT_COOKIE, 'srm-consent');
  assert.equal(CONSENT_KEY, CONSENT_COOKIE);
  const now = new Date('2026-11-30T12:00:00Z');
  const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
  const doc = { cookie: '', referrer: '' };
  const saved = saveConsent(store, 'denied', now, doc);
  assert.equal(saved.v, 2);
  assert.equal(saved.choice, 'denied');
  assert.match(doc.cookie, /^srm-consent=/);
  assert.match(doc.cookie, /Max-Age=31536000/);
  assert.match(doc.cookie, /Path=\//);
  assert.match(doc.cookie, /SameSite=Lax/);
  assert.match(doc.cookie, /Secure/);
  const onlyCookie = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
  const docCookie = { cookie: doc.cookie };
  assert.equal(readConsent(onlyCookie, now, docCookie).choice, 'denied');
  assert.equal(JSON.parse(onlyCookie.data['srm-consent']).choice, 'denied');
  const onlyLs = { data: { 'srm-consent': store.data['srm-consent'] }, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
  const docLs = { cookie: '' };
  assert.equal(readConsent(onlyLs, now, docLs).choice, 'denied');
  assert.match(docLs.cookie, /^srm-consent=/);
  onlyLs.data['srm-consent'] = JSON.stringify({ v: 1, choice: 'granted', date: now.toISOString() });
  assert.equal(readConsent(onlyLs, now, { cookie: '' }), null, 'versie 1 telt niet');
  const loads = [];
  const win = { location: { href: 'https://simracingmatch.com/' } };
  const jar = { cookie: '', referrer: '' };
  const mem = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
  const c = createConsent({ gaId: 'G-TEST1234', storage: mem, doc: jar, win, hostname: 'simracingmatch.com', load: (s) => loads.push(s), now: () => now });
  assert.equal(c.init(), true);
  assert.equal(loads.length, 0);
  assert.equal(win.dataLayer, undefined);
  c.accept();
  assert.equal(loads.length, 1);
  assert.match(loads[0], /googletagmanager\.com\/gtag\/js\?id=G-TEST1234/);
  const dl = [...win.dataLayer].map((a) => [...a]);
  const def = dl.find((a) => a[0] === 'consent' && a[1] === 'default');
  assert.deepEqual(def[2], { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  const upd = dl.find((a) => a[0] === 'consent' && a[1] === 'update');
  assert.equal(upd[2].analytics_storage, 'granted');
  assert.ok(dl.findIndex((a) => a[0] === 'consent' && a[1] === 'default') < dl.findIndex((a) => a[0] === 'consent' && a[1] === 'update'));
  assert.ok(dl.findIndex((a) => a[0] === 'consent' && a[1] === 'update') < dl.findIndex((a) => a[0] === 'config'));
  assert.equal(JSON.parse(mem.data['srm-consent']).choice, 'granted');
  const cookieRaw = decodeURIComponent(jar.cookie.split(';')[0].slice('srm-consent='.length));
  assert.equal(JSON.parse(cookieRaw).choice, 'granted');
  const src = readFileSync('src/lib/consent.js', 'utf8');
  assert.doesNotMatch(src, /'default',\s*\{[^}]*analytics_storage:\s*'granted'/);
});
