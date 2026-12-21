// Product thumbnails for the shop category pages (run locally, output is committed; needs Playwright):
//   src/assets/img/prints/shop/<product>-<id>.webp  480×480 (mug, bottle, tote, case) on white
// Usage: node scripts/shop-images.mjs [trackId ...]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
import { readFileSync, mkdirSync } from 'node:fs';
import { toSVG, mockSVG } from '../src/lib/poster.js';

const TRACKS = JSON.parse(readFileSync('src/data/tracks.json', 'utf8'));
const only = process.argv.slice(2);
const font = (w) => `data:font/woff2;base64,${readFileSync(`src/assets/fonts/barlow-condensed-${w}.woff2`).toString('base64')}`;
const img = (f) => `data:image/webp;base64,${readFileSync(`src/assets/img/prints/${f}`).toString('base64')}`;
const CSS = `@font-face{font-family:'Barlow Condensed';font-weight:700;src:url(${font('bold')})}@font-face{font-family:'Barlow Condensed';font-weight:500;src:url(${font('medium')})}
body{margin:0}.c{width:480px;height:480px;background:#fff;display:flex;align-items:center;justify-content:center}.p{position:relative}svg{display:block}`;
const PH = { tote: img('tote-photo.webp'), case: img('case-photo.webp'), mug: img('mug-photo.webp'), bottle: img('bottle-photo.webp') };
const html = {
  mug: (t) => `<div class="c"><div style="width:440px">${mockSVG(t, { size: 'mug', style: 'night' }).replace('/img/prints/mug-photo.webp', PH.mug)}</div></div>`,
  bottle: (t) => `<div class="c"><div style="width:230px">${mockSVG(t, { size: 'bottle', style: 'paper' }).replace('/img/prints/bottle-photo.webp', PH.bottle)}</div></div>`,
  tote: (t) => `<div class="c"><div class="p" style="width:320px;aspect-ratio:1547/2280;background:url(${PH.tote}) center/100% 100%">${toSVG(t, { size: 'tote', style: 'night' }).replace('<svg ', '<svg style="position:absolute;left:32.97%;top:41.8%;width:37.88%;height:34.25%" ')}</div></div>`,
  case: (t) => `<div class="c"><div class="p" style="width:330px;aspect-ratio:740/1000;overflow:hidden">${toSVG(t, { size: 'case', style: 'racing' }).replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" style="position:absolute;left:21%;top:6.8%;width:57.6%;height:86.3%" ')}<div style="position:absolute;inset:0;background:url(${PH.case}) center/100% 100%"></div></div></div>`,
};
mkdirSync('src/assets/img/prints/shop', { recursive: true });
const b = await chromium.launch();
const page = await b.newPage({ deviceScaleFactor: 1, viewport: { width: 480, height: 480 } });
for (const t of TRACKS) {
  if (only.length && !only.includes(t.id)) continue;
  for (const [k, f] of Object.entries(html)) {
    await page.setContent(`<style>${CSS}</style>${f(t)}`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `src/assets/img/prints/shop/${k}-${t.id}.png`, clip: { x: 0, y: 0, width: 480, height: 480 } });
  }
  console.log(t.id);
}
await b.close();
// After a run: convert src/assets/img/prints/shop/*.png to .webp (quality 85) and delete the PNGs.
