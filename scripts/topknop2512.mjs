#!/usr/bin/env node
// Partner button at the top, second round (Dave 25-12-2026: improvements on all sites). Pages where the first partner button sat below the
// first screen now get the same button as src/topknop.mjs, above the first h2. href = the first existing link of that vendor on the page,
// so tracking and deeplinks stay identical. Only a button is added and the article does not change, so there is no date lift.
// Not on moza-vs-fanatec, sim-racing-setup-cost and the expo post: those stay without a partner button on top on purpose.
// Runs after the build, before merklogos: node scripts/topknop2512.mjs dist. Idempotent.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOPKNOP } from '../src/topknop.mjs';
import { NOOT_KORT } from '../src/lib/partnerlinks.js';

export const TOPKNOP2 = {
  '/blog/sim-lab-cockpit-comparison/': ['simlab', 'View Sim-Lab GT1 Evo'],
  '/blog/sim-racing-button-box/': ['apex', 'View Apex Race Deck XL'],
  '/blog/razer-headset-sim-racing/': ['razer', 'View Razer BlackShark V3 X'],
  '/blog/simsonn-hs-pro-vs-sq-pro/': ['simsonn', 'View Simsonn HS Pro'],
  '/blog/teufel-speakers-sim-racing/': ['teufel', 'View Teufel Consono 25'],
  '/blog/best-sim-racing-handbrake/': ['simsonn', 'View Simsonn HB Pro'],
  '/blog/best-triple-monitor-stand-sim-racing/': ['simlab', 'View Sim-Lab Vario stand'],
  '/blog/best-sim-racing-gloves/': ['apex', 'View Sabelt G32 gloves at Apex'],
};
// No partner on this page: the next step is our own configurator (same block as on /wheel-bases/how-much-torque/).
export const CONFIG = { '/wheel-bases/direct-drive-vs-belt/': 'Build your rig in the configurator' };

const posVan = (pad) => `top-${pad.replace(/^\/|\/$/g, '').split('/').pop()}`;

export function plaatsKnop(html, pad) {
  const start = html.indexOf('</h1>');
  const h2 = html.indexOf('<h2', start);
  if (start < 0 || h2 < 0) throw new Error(`topknop2512: no place on ${pad}`);
  let knop;
  if (CONFIG[pad]) {
    if (html.slice(start, h2).includes('data-cta="next_step"')) return html;
    knop = `<p class="post-cta"><a href="/rig-configurator/" class="btn" data-cta="next_step">${CONFIG[pad]}</a></p>\n`;
  } else {
    const pos = posVan(pad);
    if (html.includes(`data-pos="${pos}"`)) return html;
    const [vendor, tekst] = TOPKNOP2[pad];
    const a = html.match(new RegExp(`<a [^>]*data-vendor="${vendor}"[^>]*>`));
    const href = a && a[0].match(/href="([^"]+)"/);
    if (!href) throw new Error(`topknop2512: no ${vendor} link on ${pad}`);
    knop = `<p class="out top-cta"><a class="btn" href="${href[1]}" rel="sponsored nofollow noopener" target="_blank" data-vendor="${vendor}" data-cta="outbound" data-pos="${pos}">${tekst}</a></p>${NOOT_KORT}\n`;
  }
  return html.slice(0, h2) + knop + html.slice(h2);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = process.argv[2] || 'dist';
  const paden = [...Object.keys(TOPKNOP2), ...Object.keys(CONFIG)];
  for (const pad of paden) {
    if (TOPKNOP[pad]) throw new Error(`topknop2512: ${pad} already has a top button`);
    const f = join(dist, pad, 'index.html');
    if (!existsSync(f)) throw new Error(`topknop2512: ${f} missing`);
    writeFileSync(f, plaatsKnop(readFileSync(f, 'utf8'), pad));
  }
  console.log(`Top button on ${paden.length} more pages`);
}
