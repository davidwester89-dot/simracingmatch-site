// Top button, second round (25-12): one sponsored button above the first h2, same href as the existing link, idempotent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOPKNOP2, CONFIG, plaatsKnop } from '../scripts/topknop2512.mjs';
import { TOPKNOP } from '../src/topknop.mjs';

test('topknop 25-12: one button above the first h2, href from the page, idempotent', () => {
  for (const [pad, [vendor, tekst]] of Object.entries(TOPKNOP2)) {
    assert.ok(!TOPKNOP[pad], pad);
    const html = `<h1>X</h1><p>intro</p><h2>A</h2><a href="https://example.com/?ref=1" data-vendor="${vendor}">x</a>`;
    const uit = plaatsKnop(html, pad);
    const kop = uit.slice(0, uit.indexOf('<h2'));
    assert.ok(kop.includes(`href="https://example.com/?ref=1" rel="sponsored nofollow noopener"`), pad);
    assert.ok(kop.includes(`>${tekst}</a>`), pad);
    assert.ok(kop.includes('Some links are partner links.'), pad);
    assert.equal(plaatsKnop(uit, pad), uit);
  }
  for (const pad of Object.keys(CONFIG)) assert.doesNotMatch(plaatsKnop('<h1>X</h1><p>i</p><h2>A</h2>', pad), /sponsored/);
});

test('topknop 25-12: pages that stay without a top button', () => {
  for (const pad of ['/wheel-bases/moza-vs-fanatec/', '/blog/sim-racing-setup-cost/', '/blog/simracing-expo-2026-announcements/']) assert.ok(!TOPKNOP2[pad] && !CONFIG[pad], pad);
});
