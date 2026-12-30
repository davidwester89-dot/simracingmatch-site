// Google Shopping: product file and product data on the circuit pages come from one list and must agree with the shop prices.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { posterVariants, posterGraph, merchantFeed } from '../src/merchant.mjs';
import { priceFor } from '../src/lib/poster.js';

const TRACKS = JSON.parse(readFileSync(new URL('../src/data/tracks.json', import.meta.url), 'utf8'));
const all = TRACKS.flatMap(posterVariants);

test('merchant feed: unique ids, limits of Google, existing pictures', () => {
  assert.equal(new Set(all.map((v) => v.id)).size, all.length);
  for (const v of all) {
    assert.ok(v.id.length <= 50 && v.title.length <= 150, v.id);
    assert.ok(existsSync('src/assets' + new URL(v.image).pathname), v.image);
  }
});

test('merchant feed: price equals the price of the choice in the link', () => {
  for (const v of all) {
    const q = new URL(v.link).searchParams;
    assert.equal(v.price, priceFor(q.get('size'), q.get('frame')), v.id);
  }
  const js = readFileSync('src/assets/js/prints.js', 'utf8');
  for (const n of ['size', 'style', 'frame']) assert.ok(js.includes(`pick('${n}', qs.get('${n}'))`), `${n} not preselected`);
});

test('merchant feed: file and product data hold the same offers', () => {
  const xml = merchantFeed();
  assert.equal((xml.match(/<item>/g) || []).length, all.length);
  for (const t of TRACKS) for (const p of posterGraph(t)['@graph'][0].hasVariant) assert.ok(xml.includes(`<g:id>${p.sku}</g:id>`) && xml.includes(`<g:price>${p.offers.price} EUR</g:price>`), p.sku);
  for (const t of TRACKS) { const v = posterVariants(t); assert.equal(new Set(v.map((x) => [x.size, x.color, x.material].join())).size, v.length, t.id); }
});
