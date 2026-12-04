import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { AMAZON, AMAZON_NOOT, NOOT_HTML, amazonBlok } from '../src/lib/partnerlinks.js';

// Amazon (2 Dec 2026, amazon.com + matchcheck20-20 since 4 Dec): product links, sponsored nofollow, partner note + Amazon sentence, no prices/images.
const VERWACHT = {
  '/blog/ps5-direct-drive-wheels-2026/': ['B0F94B7PTB', 'B0FKGV88JX'],
  '/blog/load-cell-pedals/': ['B0F94F27XV', 'B0FKGWRQ29', 'B07W5JKTTH', 'B0FKGDN7H6', 'B0G3PW11ZD'],
};
test('amazon: one block per chosen post, tag, rel, notes', () => {
  assert.throws(() => amazonBlok(['B000000000'], 'x'), /ASIN/);
  execSync('node build.mjs', { stdio: 'ignore', env: { ...process.env, BASE: '', PREVIEW: '', GO_LIVE: '1' } });
  for (const [pad, asins] of Object.entries(VERWACHT)) {
    const h = readFileSync('dist' + pad + 'index.html', 'utf8');
    const blokken = h.match(/<div class="amz">[\s\S]*?<\/div>/g) || [];
    assert.equal(blokken.length, 1, pad);
    for (const a of asins) assert.match(blokken[0], new RegExp(`href="https://www\\.amazon\\.com/dp/${a}\\?tag=matchcheck20-20" rel="sponsored nofollow noopener"`), pad + a);
    assert.ok(blokken[0].includes(NOOT_HTML) && blokken[0].includes(AMAZON_NOOT), pad);
    assert.doesNotMatch(blokken[0], /€|£|\$|<img/, pad);
  }
  assert.equal(Object.keys(AMAZON).length, 7);
});
