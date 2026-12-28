// Moving blocks on the home page (27-12-2026): torque slider, rig total and the lap on the shop poster.
// All figures come from the comparison table, the rig configurator and the track data. Without JS each block shows a fixed, correct state.
import { BASES } from './wheelbases.mjs';
import { PRESETS, presetTotal, byId } from './rigconfig.mjs';
import { PRINT_TRACKS } from './prints.mjs';
import { esc } from './layout.mjs';
import { listSale } from './lib/poster.js';

const eur = (n) => '€' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ---- torque slider: how strong is a wheel base? Bands follow the makers' advice in /wheel-bases/how-much-torque/ ----
export const TQ = { min: 5, max: 35, start: 12, near: 2 };
const SAY = [[8, 'A good place to start. Makers point new sim racers to 5 to 8 Nm.'], [15, 'The sweet spot. For most sim racers, this is enough.'], [20, 'Stronger than most sim racers need. Check what your mount can hold.'], [99, 'Serious force. This asks for a very strong cockpit.']];
const near = (nm) => BASES.filter((b) => b.price != null && Math.abs(b.nm - nm) <= TQ.near);
const have = (nm) => { const l = near(nm); return `${l.length} wheel bases around ${nm} Nm, from ${eur(Math.min(...l.map((b) => b.price)))}`; };
const pct = (nm) => ((nm - TQ.min) / (TQ.max - TQ.min)) * 100;
const dots = () => { const n = {}; return [...BASES].sort((a, b) => a.nm - b.nm).map((b) => { const k = Math.round(b.nm); n[k] = (n[k] || 0) + 1; return `<i${Math.abs(b.nm - TQ.start) <= TQ.near ? ' class="on"' : ''} data-nm="${b.nm}" style="--x:${pct(b.nm).toFixed(1)};--y:${n[k] - 1}"></i>`; }).join(''); };
export const TORQUE_HTML = `<section class="sec full" aria-labelledby="h-tq">
<div class="sec-h"><h2 id="h-tq">How strong should it pull?</h2><p>Drag the slider. The more Nm, the harder the wheel fights back.</p></div>
<div class="tq" id="tq">
<div class="tq-wheel"><img src="/img/home/wheel.webp" width="880" height="880" alt="Round sim racing wheel with buttons and a red centre marker" loading="lazy" decoding="async"></div>
<div><p class="tq-num"><span id="tq-nm">${TQ.start}</span><small>Nm</small></p>
<p class="tq-say" id="tq-say">${SAY.find(([m]) => TQ.start <= m)[1]}</p>
<p class="tq-have" id="tq-have">${have(TQ.start)}</p>
<div class="tq-dots" aria-hidden="true">${dots()}</div>
<label class="sr" for="tq-r">Torque in Nm</label><input class="tq-range" id="tq-r" type="range" min="${TQ.min}" max="${TQ.max}" step="1" value="${TQ.start}" style="--p:${pct(TQ.start).toFixed(1)}%">
<p class="tq-scale"><span>${TQ.min} Nm</span><span>${TQ.max} Nm</span></p>
<p class="actions"><a class="btn ghost" href="/wheel-bases/how-much-torque/" data-cta="home_torque">How much torque do you need?</a></p></div>
</div>
<script type="application/json" id="tq-data">${JSON.stringify({ say: SAY, near: TQ.near, bases: BASES.filter((b) => b.price != null).map((b) => [b.nm, b.price]) })}</script>
</section>`;

// ---- rig: the "First direct drive rig" build from the configurator ----
const RIG = PRESETS.find((p) => p.id === 'dd');
const KIND = ['Wheel base', 'Steering wheel', 'Pedals', 'Cockpit'];
const RIG_IMG = { 'pxn-vd6': '/img/home/base.webp', 'pxn-was': '/img/home/wheel.webp', 'pxn-pdhm': '/img/home/pedals.webp', 'simlab-gt1evo': '/img/home/gt1-evo.webp' };
const rigHash = `/rig-configurator/#b=${RIG.items.join(',')}`;
export const RIG_HTML = `<section class="sec full soft" aria-labelledby="h-rig">
<div class="sec-h"><h2 id="h-rig">The whole rig. One total.</h2><p>Pick a base, wheel, pedals and cockpit that fit each other, and see what it costs before you buy.</p></div>
<ul class="rig-row">${RIG.items.map((id, i) => `<li><img src="${RIG_IMG[id]}" width="640" height="640" alt="${esc(byId[id].name)}" loading="lazy" decoding="async"><b>${esc(byId[id].name)}</b>${KIND[i]} · ${eur(byId[id].eur)}</li>`).join('')}</ul>
<div class="rig-tot"><p class="rig-sum" id="rig-sum" data-eur="${presetTotal(RIG)}">${eur(presetTotal(RIG))}</p><p class="muted">for this first direct drive rig</p>
<p class="actions"><a class="btn lg" href="${rigHash}" data-cta="home_rig_block">Open this rig</a><a class="btn ghost" href="/rig-configurator/" data-cta="home_rig_block2">Build your own</a></p></div>
</section>`;

// ---- shop: circuits drawn lap by lap ----
const LAPS = ['spa', 'suzuka', 'zandvoort', 'monza', 'silverstone'].map((id) => PRINT_TRACKS.find((t) => t.id === id || t.id.startsWith(id))).filter(Boolean);
const fit = (t) => { const S = Math.min(520 / t.w, 400 / t.h), ox = (560 - t.w * S) / 2, oy = (440 - t.h * S) / 2; return 'M' + t.pts.map(([x, y]) => `${Math.round(ox + x * S)},${Math.round(oy + y * S)}`).join(' L') + 'Z'; };
const lapName = (t) => `${esc(t.title)} <span>${(t.length_m / 1000).toFixed(3)} km</span>`;
export const SHOP_HTML = `<section class="sec full shop" aria-labelledby="h-shop">
<div><h2 id="h-shop">Your circuit, on your wall</h2><p>${PRINT_TRACKS.length} circuits, drawn from real track data. On a ${listSale({ poster: 'poster', mug: 'mug', bottle: 'bottle', tote: 'tote bag', case: 'phone case' }, 'or')}, with your name and best lap printed for free.</p>
<p class="actions"><a class="btn lg" href="/prints/" data-cta="home_shop">Choose your circuit</a><a class="btn ghost" href="/prints/framed-posters/" data-cta="home_shop_framed">See framed posters</a></p></div>
<div class="lap" id="lap"><svg viewBox="0 0 560 440" aria-hidden="true" focusable="false"><path class="lap-bg" d="${fit(LAPS[0])}"/><path class="lap-ln" d="${fit(LAPS[0])}"/><circle r="11" cx="${fit(LAPS[0]).match(/M(\d+),(\d+)/)[1]}" cy="${fit(LAPS[0]).match(/M(\d+),(\d+)/)[2]}"/></svg><p class="lap-name" id="lap-name">${lapName(LAPS[0])}</p>
<script type="application/json" id="lap-data">${JSON.stringify(LAPS.map((t) => ({ n: t.title, k: (t.length_m / 1000).toFixed(3) + ' km', d: fit(t) })))}</script></div>
</section>`;
