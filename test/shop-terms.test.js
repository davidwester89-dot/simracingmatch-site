// Shop: terms, withdrawal function and order emails (Dutch Civil Code 6:230m, 6:230oa, 6:230v).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { TERMS, TERMS_PDF, TERMS_VERSION, WITHDRAW_URL, termsArticle } from '../src/shop-terms.mjs';
import { printsPages, CATS } from '../src/prints.mjs';
import { PAUSED, onSale } from '../src/lib/poster.js';
import { orderMail, withdrawMail, ownNotice, productLine } from '../worker/prints/src/mail.js';

const order = { id: 'abcd2345', created: '2026-12-28T10:00:00Z', paid: '2026-12-28T10:01:00Z', track: 'zandvoort', style: 'night', size: '50x70', frame: 'black', product: 'poster', model: '', driver: '', laptime: '', car: '', eur: 129,
  address: JSON.stringify({ firstName: 'Kim <b>', lastName: 'Test', addressLine1: 'Straat 1', addressLine2: '', postCode: '1000 AA', city: 'Utrecht', state: '', country: 'NL' }), email: 'kim@example.com', site: 'gf', lang: 'nl' };
const pages = Object.fromEntries(printsPages().map((p) => [p.path, p]));

test('terms: Dutch and English have the same sections and both name seller, withdrawal and model form', () => {
  const n = (l) => (TERMS[l].body.match(/<h2>\d+\./g) || []).length;
  assert.equal(n('nl'), n('en'));
  assert.equal((TERMS.nl.body.match(/<h3>/g) || []).length, (TERMS.en.body.match(/<h3>/g) || []).length);
  for (const l of ['nl', 'en']) {
    assert.match(termsArticle(l), new RegExp(`(Versie|Version) ${TERMS_VERSION}, `));
    assert.match(TERMS[l].body, /KvK\)? ?42213411/);
    assert.ok(existsSync('src/root' + TERMS_PDF[l]), 'pdf missing: run scripts/shop-terms-pdf.mjs');
  }
});

test('every shop page shows the withdrawal button and the terms', () => {
  for (const p of Object.values(pages)) {
    if (p.path === '/prints/withdraw/') continue;
    assert.match(p.body, /Withdraw from contract here|Hier de overeenkomst herroepen/, p.path);
    assert.match(p.body, /\/prints\/terms\//, p.path);
  }
  const w = pages['/prints/withdraw/'].body;
  for (const x of ['name="name"', 'name="order"', 'name="email"', 'Confirm withdrawal']) assert.ok(w.includes(x), x);
});

test('product pages carry the legal guarantee, the manufacturer and no 14-day limit for damage', () => {
  const b = pages['/prints/zandvoort/'].body;
  assert.match(b, /Your legal guarantee/); assert.match(b, /Manufacturer/); assert.match(b, /id="pr-sum"/);
  for (const p of Object.values(pages)) assert.doesNotMatch(p.body, /photo within 14 days/, p.path);
});

test('order email: order, price, terms attached, withdrawal link only without personal text', () => {
  const m = orderMail(order, 'Zandvoort');
  assert.equal(m.van, 'gf'); assert.equal(m.voorwaarden, true); assert.equal(m.aan, 'kim@example.com');
  for (const x of ['abcd2345', 'Zandvoort poster, 50 × 70 cm, Night, zwarte lijst', '€ 129,00', 'Kim &lt;b&gt;', `${WITHDRAW_URL.gf.nl}?order=abcd2345`, 'KvK 42213411']) assert.ok(m.html.includes(x), x);
  const own = orderMail({ ...order, driver: 'Max', lang: 'en', site: 'srm' }, 'Zandvoort');
  assert.equal(own.van, 'srm'); assert.ok(own.html.includes('made just for you')); assert.ok(!own.html.includes('/withdraw/'));
});

test('withdrawal email repeats the notice with date and time', () => {
  const m = withdrawMail({ id: 'x', created: '2026-12-28T10:05:00Z', site: 'srm', lang: 'en', name: 'Kim', order_ref: 'abcd2345', email: 'kim@example.com' });
  assert.match(m.html, /28 December 2026 at 11:05/); assert.match(m.html, /I withdraw from the contract/); assert.match(m.html, /abcd2345/);
});

test('own notice has no recipient and merch gets a readable name', () => {
  assert.equal(ownNotice('sale', order, 'Zandvoort').aan, undefined);
  assert.equal(productLine({ product: 'gf-tee', size: 'L', lang: 'nl' }), 'GoodFellas oversized T-shirt, maat L');
});

test('a paused product is nowhere for sale: no option, no category card, no page in the search index', () => {
  const words = { mug: /\bmugs?\b/i, bottle: /\bbottles?\b/i };
  for (const k of PAUSED) {
    for (const p of Object.values(pages)) {
      assert.ok(!p.body.includes(`name="product" value="${k}"`), `${p.path} sells ${k}`);
      if (!p.noindex && !p.path.startsWith('/prints/terms')) assert.doesNotMatch(`${p.title} ${p.description} ${p.body.replace(/<style>[\s\S]*?<\/style>/g, '')}`, words[k], p.path);
    }
  }
  for (const c of CATS) assert.equal(!!pages[`/prints/${c.slug}/`].noindex, PAUSED.includes(c.tile), c.slug);
  assert.equal(onSale('gf-mug'), onSale('mug'));
  assert.ok(onSale('poster') && onSale('gf-tee') && onSale(undefined));
});
