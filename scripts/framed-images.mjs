// Framed poster pictures for Google Shopping (run locally, output is committed; needs Playwright and ImageMagick):
//   src/assets/img/prints/framed/<id>-<black|white|oak>.webp  1000×1300, Night poster 50×70 in a 12 mm frame on white
// Usage: node scripts/framed-images.mjs [trackId ...]
import { createRequire } from 'node:module';
import { execSync, execFileSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
import { readFileSync, mkdirSync, rmSync } from 'node:fs';
import { toSVG } from '../src/lib/poster.js';

const TRACKS = JSON.parse(readFileSync('src/data/tracks.json', 'utf8'));
const only = process.argv.slice(2);
const font = (w) => `data:font/woff2;base64,${readFileSync(`src/assets/fonts/barlow-condensed-${w}.woff2`).toString('base64')}`;
const FRAME = { black: '#1a1a1a,#0c0c0c', white: '#ffffff,#ecebe8', oak: '#d0a878,#bd8f5f' };
const CSS = `@font-face{font-family:'Barlow Condensed';font-weight:700;src:url(${font('bold')})}@font-face{font-family:'Barlow Condensed';font-weight:500;src:url(${font('medium')})}
body{margin:0;width:1000px;height:1300px;background:#fff;display:flex;align-items:center;justify-content:center}svg{display:block;width:800px;height:1120px}
.f{padding:19px;box-shadow:0 0 0 1px rgba(0,0,0,.14),0 16px 34px rgba(0,0,0,.28)}.i{position:relative;box-shadow:0 0 0 1px rgba(0,0,0,.35)}.i:after{content:"";position:absolute;inset:0;box-shadow:inset 0 5px 9px rgba(0,0,0,.35)}`;
const DIR = 'src/assets/img/prints/framed';
mkdirSync(DIR, { recursive: true });
const b = await chromium.launch();
const page = await b.newPage({ deviceScaleFactor: 1, viewport: { width: 1000, height: 1300 } });
for (const t of TRACKS) {
  if (only.length && !only.includes(t.id)) continue;
  for (const [k, g] of Object.entries(FRAME)) {
    await page.setContent(`<style>${CSS}</style><div class="f" style="background:linear-gradient(135deg,${g})"><div class="i">${toSVG(t, { size: '50x70', style: 'night' })}</div></div>`);
    await page.evaluate(() => document.fonts.ready);
    const f = `${DIR}/${t.id}-${k}`;
    await page.screenshot({ path: f + '.png' });
    execFileSync('convert', [f + '.png', '-quality', '86', f + '.webp']);
    rmSync(f + '.png');
  }
  console.log(t.id);
}
await b.close();
