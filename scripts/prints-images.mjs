// Generates the shop images for /prints/ (run locally, output is committed; needs Playwright):
//   src/assets/img/prints/<id>-<style>.png  600×840 poster previews
//   src/assets/og/prints/<id>.png           1200×630 social image (poster on a wall)
//   src/assets/og/prints.png, src/assets/img/prints/hero.png
// Usage: node scripts/prints-images.mjs [trackId ...]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
import { readFileSync, mkdirSync } from 'node:fs';
import { toSVG, STYLES } from '../src/lib/poster.js';

const TRACKS = JSON.parse(readFileSync('src/data/tracks.json', 'utf8'));
const only = process.argv.slice(2);
const font = (w) => `data:font/woff2;base64,${readFileSync(`src/assets/fonts/barlow-condensed-${w}.woff2`).toString('base64')}`;
const CSS = `@font-face{font-family:'Barlow Condensed';font-weight:700;src:url(${font('bold')})}@font-face{font-family:'Barlow Condensed';font-weight:500;src:url(${font('medium')})}body{margin:0}svg{display:block}`;
mkdirSync('src/assets/img/prints', { recursive: true });
mkdirSync('src/assets/og/prints', { recursive: true });

const b = await chromium.launch();
const page = await b.newPage({ deviceScaleFactor: 1 });
const shot = async (html, w, h, path) => {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<style>${CSS}</style>${html}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path, clip: { x: 0, y: 0, width: w, height: h } });
};
const wall = (inner, w, h, title) => `<div style="width:${w}px;height:${h}px;background:linear-gradient(180deg,#d8d2c6,#cbc4b6);position:relative;overflow:hidden;font-family:'Barlow Condensed'">
<div style="position:absolute;left:0;right:0;bottom:0;height:${Math.round(h * 0.14)}px;background:#3b2f25"></div>${inner}
${title ? `<div style="position:absolute;left:60px;top:${h / 2 - 90}px;color:#121317"><div style="font-weight:500;letter-spacing:6px;font-size:22px;color:#6d6b66">TRACK PRINT</div><div style="font-weight:700;font-size:76px;line-height:1;letter-spacing:2px;max-width:560px">${title}</div><div style="font-weight:500;font-size:26px;margin-top:14px;color:#e63b2e">SIMRACINGMATCH.COM</div></div>` : ''}</div>`;
const framed = (svg, x, y, w) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;padding:${Math.round(w * 0.035)}px;background:#15161a;box-shadow:0 18px 40px rgba(0,0,0,.35)">${svg.replace('<svg ', '<svg style="width:100%;height:auto" ')}</div>`;

for (const t of TRACKS) {
  if (only.length && !only.includes(t.id)) continue;
  for (const s of Object.keys(STYLES)) await shot(toSVG(t, { style: s, size: '50x70' }, { pxWidth: 600 }), 600, 840, `src/assets/img/prints/${t.id}-${s}.png`);
  await shot(wall(framed(toSVG(t, { style: 'night' }), 780, 40, 300), 1200, 630, t.title.toUpperCase()), 1200, 630, `src/assets/og/prints/${t.id}.png`);
  console.log(t.id);
}
if (!only.length) {
  const pick = (id) => TRACKS.find((t) => t.id === id);

  await shot(wall(framed(toSVG(pick('silverstone'), { style: 'paper' }), 780, 40, 300), 1200, 630, 'YOUR CIRCUIT ON YOUR WALL'), 1200, 630, 'src/assets/og/prints.png');
  const hero = framed(toSVG(pick('spa-francorchamps'), { style: 'night' }), 40, 50, 180) + framed(toSVG(pick('suzuka'), { style: 'kerb' }), 230, 30, 190) + framed(toSVG(pick('zandvoort'), { style: 'racing' }), 430, 50, 180);
  await shot(wall(hero, 640, 448), 640, 448, 'src/assets/img/prints/hero.png');
}
await b.close();
// After a run: convert src/assets/img/prints/*.png to .webp (quality 88), e.g. with Pillow, and delete the PNGs.
