// Own images for the blog post /blog/race-track-posters/ (run locally, output is committed; needs Playwright + Pillow):
//   src/assets/img/blog/posters-*.webp at 1200, 900 and 600 px wide (3:2), rendered from our own poster renderer.
// Usage: node scripts/blog-prints-images.mjs
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
import { readFileSync, mkdirSync } from 'node:fs';
import { toSVG } from '../src/lib/poster.js';

const TRACKS = JSON.parse(readFileSync('src/data/tracks.json', 'utf8'));
const pick = (id) => TRACKS.find((t) => t.id === id);
const font = (w) => `data:font/woff2;base64,${readFileSync(`src/assets/fonts/barlow-condensed-${w}.woff2`).toString('base64')}`;
const CSS = `@font-face{font-family:'Barlow Condensed';font-weight:700;src:url(${font('bold')})}@font-face{font-family:'Barlow Condensed';font-weight:500;src:url(${font('medium')})}body{margin:0}svg{display:block}`;
const W = 1200, H = 800;
const wall = (inner, bg = 'linear-gradient(180deg,#d8d2c6,#cbc4b6)') => `<div style="width:${W}px;height:${H}px;background:${bg};position:relative;overflow:hidden"><div style="position:absolute;left:0;right:0;bottom:0;height:110px;background:#3b2f25"></div>${inner}</div>`;
const framed = (svg, x, y, w, frame = '#15161a') => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;padding:${Math.round(w * 0.035)}px;background:${frame};box-shadow:0 18px 40px rgba(0,0,0,.35)">${svg.replace('<svg ', '<svg style="width:100%;height:auto" ')}</div>`;

const shots = {
  'posters-hero-three-circuits-on-wall': wall(
    framed(toSVG(pick('spa-francorchamps'), { style: 'night' }), 150, 110, 270) +
    framed(toSVG(pick('suzuka'), { style: 'kerb' }), 465, 70, 290, '#f4f4f2') +
    framed(toSVG(pick('zandvoort'), { style: 'racing' }), 800, 110, 270, '#c69c6d')),
  'posters-four-styles-monza': wall(['night', 'paper', 'kerb', 'racing'].map((s, i) => framed(toSVG(pick('monza'), { style: s }), 70 + i * 275, 150, 235)).join('')),
  'posters-personalised-nurburgring': wall(
    framed(toSVG(pick('nurburgring'), { style: 'paper', driver: 'A. Jansen', laptime: '1:54.812', car: '27' }), 430, 40, 340)),
};
mkdirSync('/tmp/blogimg', { recursive: true });
const b = await chromium.launch();
const page = await b.newPage({ deviceScaleFactor: 1, viewport: { width: W, height: H } });
for (const [name, html] of Object.entries(shots)) {
  await page.setContent(`<style>${CSS}</style>${html}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `/tmp/blogimg/${name}.png`, clip: { x: 0, y: 0, width: W, height: H } });
}
await b.close();
execSync(`python3 -c "
from PIL import Image
import sys
for n in sys.argv[1:]:
    im = Image.open('/tmp/blogimg/' + n + '.png').convert('RGB')
    for w in (1200, 900, 600):
        out = 'src/assets/img/blog/' + n + ('' if w == 1200 else '-' + str(w)) + '.webp'
        im.resize((w, w * 2 // 3), Image.LANCZOS).save(out, 'WEBP', quality=84, method=6)
" ${Object.keys(shots).join(' ')}`);
console.log('ok', Object.keys(shots));
