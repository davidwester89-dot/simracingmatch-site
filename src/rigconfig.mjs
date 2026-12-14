// Rig configurator (/rig-configurator/), Dave's choice on the €300k card, 5-12-2026.
// Only Official Partners in the option lists. Prices copied from each store on the check date (incl. VAT; Apex in US$).
// Amazon shows no price (Associates rule: no Amazon prices without the API), so an Amazon item is left out of the total.
import { existsSync } from 'node:fs';
import { AUTEUR } from './auteurs.mjs';
import { SITE, esc, fmtDate } from './layout.mjs';
import { knop, impactDeep, PARTNERLINKS, amazonUrl } from './lib/partnerlinks.js';
import { PTAG, BASES } from './wheelbases.mjs';

export const RIG_DATE = '2026-12-06';
export const RIG_UPD = '2026-12-14'; // 14-12 taalronde: PXN V10-spec verduidelijkt (bodywijziging, L7). Prijsdatum blijft RIG_DATE.
export const RIG_PATH = '/rig-configurator/';

const pxn = (h) => impactDeep(PARTNERLINKS.pxn, `https://eu.e-pxn.com/products/${h}`);
const simlab = (h) => `https://sim-lab.eu/en-nl/products/${h}?ref=SINRACINGMATCH`;
const asetek = (s) => `https://www.asetek.com/simsports/product/${s}/?aff=SIMRACINGMATCH`;
const simsonn = (h) => `https://www.simsonn.com/products/${h}?ref=SIMRACINGMATCH`;
const apex = (h) => `https://www.apexsimracing.com/products/${h}?ref=20169&utm_source=affiliate`;
const razer = (p) => `https://lt45.net/c/?si=13299&li=1584209&wi=445229&ws=srm-rig&dl=${encodeURIComponent(p)}`;
const teufel = (p) => `https://fr135.net/c/?si=15574&li=1673006&wi=445229&ws=srm-rig&dl=${p}`;

// Shopify cart links (tested 6-12-2026 in Chrome): one click fills the shop's cart with every part of the build and keeps
// the partner tracking (GoAffPro ref cookie on Sim-Lab, Simsonn and Apex; Impact im_ref/irpid on PXN). {ids} = variant:qty,...
export const CART = {
  pxn: { name: 'PXN', tpl: `${PARTNERLINKS.pxn}?u=${encodeURIComponent('https://eu.e-pxn.com/cart/')}{ids}${encodeURIComponent('?storefront=true')}`, enc: true },
  simlab: { name: 'Sim-Lab', tpl: 'https://sim-lab.eu/en-nl/cart/{ids}?storefront=true&ref=SINRACINGMATCH' },
  simsonn: { name: 'Simsonn', tpl: 'https://www.simsonn.com/cart/{ids}?storefront=true&ref=SIMRACINGMATCH' },
  apex: { name: 'Apex', tpl: 'https://www.apexsimracing.com/cart/{ids}?storefront=true&ref=20169&utm_source=affiliate' },
};
const SHOPNAME = { pxn: 'PXN', simlab: 'Sim-Lab', asetek: 'Asetek', simsonn: 'Simsonn', apex: 'Apex Sim Racing', razer: 'Razer', teufel: 'Teufel', amazon: 'Amazon' };

// shop: [vendor key for click tracking, button label]
const SHOP = {
  pxn: ['pxn', 'View at PXN'], simlab: ['simlab', 'View at Sim-Lab'], asetek: ['asetek', 'View at Asetek'],
  simsonn: ['simsonn', 'View at Simsonn'], apex: ['apex', 'View at Apex'], razer: ['razer', 'View at Razer'],
  teufel: ['teufel', 'View at Teufel'], amazon: ['amazon', 'View on Amazon'],
};

// plat: pc / ps (PlayStation 5) / xbox. qr: quick release family of a base; fits: the bases a wheel fits.
// incl: parts a bundle already contains. eur / usd: price on the check date. amazon: no price shown.
export const STEPS = [
  { id: 'base', n: 'Wheel base', req: true, hint: 'The motor that drives the wheel. A bundle also brings the wheel and pedals.', items: [
    { id: 'pxn-v10', v: 45245674193103, name: 'PXN V10 Pro Bundle', shop: 'pxn', url: pxn('pxn-v10-pro-bundle'), eur: 249.00, plat: ['pc', 'xbox'], incl: ['wheel', 'pedals'], spec: '3.2 Nm direct drive base, 270 mm wheel and magnetic pedals in one box. PC, Xbox and PS4, not PS5.' },
    { id: 'pxn-vd6', v: 44434374033615, name: 'PXN VD6', shop: 'pxn', url: pxn('pxn-vd6-wheel-base'), eur: 339.00, plat: ['pc'], qr: 'pxn', spec: '6 Nm direct drive base for PC. Wheel and pedals sold separately.' },
    { id: 'asetek-initium', name: 'Asetek Initium DD5.5', shop: 'asetek', url: asetek('initium-direct-drive-wheelbase-eu'), eur: 354.87, plat: ['pc'], qr: 'asetek', spec: '5.5 Nm direct drive base for PC, 8 Nm with the Boost Kit.' },
    { id: 'pxn-vd10', v: 44434329206991, name: 'PXN VD10', shop: 'pxn', url: pxn('pxn-vd10-wheel-base'), eur: 399.00, plat: ['pc'], qr: 'pxn', spec: '10 Nm constant, 12 Nm peak. PC.' },
    { id: 'asetek-initium-bundle', name: 'Asetek Initium Racing Bundle', shop: 'asetek', url: asetek('initium-racing-bundle-eu-pc'), eur: 503.36, plat: ['pc'], qr: 'asetek', incl: ['wheel', 'pedals'], spec: 'Initium 5.5 Nm base, 300 mm wheel with 21 inputs and Initium pedals. PC.' },
    { id: 'asetek-dd10', name: 'Asetek Racing DD10', shop: 'asetek', url: asetek('asetek-racing-dd10-eu'), eur: 507.39, plat: ['pc'], qr: 'asetek', spec: '10 Nm base, 14 Nm with the Boost Kit. Takes the full Asetek wheel range.' },
    { id: 'amz-gtddpro', name: 'Fanatec Gran Turismo DD Pro', shop: 'amazon', url: amazonUrl('B0F94B7PTB'), amazon: true, plat: ['ps', 'pc'], incl: ['wheel', 'pedals'], spec: 'Officially licensed for PlayStation 5 and PC. Check the contents of the set on Amazon.' },
  ] },
  { id: 'wheel', n: 'Steering wheel', req: true, hint: 'Only wheels that fit the base you picked are shown.', items: [
    { id: 'pxn-was', v: 44434381144271, name: 'PXN W-AS', shop: 'pxn', url: pxn('pxn-w-as-steering-wheel'), eur: 139.00, plat: ['pc'], fits: 'pxn', spec: 'Round wheel for the PXN VD bases.' },
    { id: 'asetek-initium-wheel', name: 'Asetek Initium Steering Wheel', shop: 'asetek', url: asetek('initium-steering-wheel-pc'), eur: 151.50, plat: ['pc'], fits: 'asetek', spec: '300 mm, 21 inputs, LED feedback, cable-free quick release.' },
    { id: 'pxn-wds', v: 44427832295631, name: 'PXN W-DS R2', shop: 'pxn', url: pxn('pxn-w-ds-r2-steering-wheel'), eur: 159.00, plat: ['pc'], fits: 'pxn', spec: 'D-shaped GT wheel for the PXN VD bases.' },
    { id: 'pxn-wcs', v: 44427929125071, name: 'PXN W-CS R2', shop: 'pxn', url: pxn('pxn-w-cs-r2-steering-wheel'), eur: 199.00, plat: ['pc'], fits: 'pxn', spec: 'Formula-style wheel for the PXN VD bases.' },
    { id: 'pxn-gtone', v: 44831821103311, name: 'PXN GT ONE', shop: 'pxn', url: pxn('pxn-gt-one-steering-wheel'), eur: 209.00, plat: ['pc'], fits: 'pxn', spec: 'GT wheel, sold by PXN in bundles with the VD6 and VD10.' },
    { id: 'asetek-forte-formula', name: 'Asetek Forte Formula Steering Wheel', shop: 'asetek', url: asetek('forte-formula-steering-wheel'), eur: 376.52, plat: ['pc'], fits: 'asetek', spec: 'Formula wheel from Asetek’s Forte range.' },
  ] },
  { id: 'pedals', n: 'Pedals', req: true, hint: 'Load cell pedals brake on pressure, like a real car. That is the biggest step up for lap times.', items: [
    { id: 'pxn-pdhm', v: 44686739275983, name: 'PXN PD HM', shop: 'pxn', url: pxn('pxn-pd-hm-brake-throttle-pedals'), eur: 79.99, plat: ['pc'], spec: 'Throttle and brake. Clutch sold separately.' },
    { id: 'asetek-initium-pedals', name: 'Asetek Initium Pedals', shop: 'asetek', url: asetek('initium-pedal-set'), eur: 121.00, plat: ['pc'], spec: 'Dual Spring Piston brake. Upgrade kits for load cell or hydraulic brake.' },
    { id: 'simsonn-plusx', v: 67687252295994, name: 'Simsonn Plus X V2 (2 pedals)', shop: 'simsonn', url: simsonn('simsonn-plus-x-v2-racing-simulation-pedal'), eur: 206.95, plat: ['pc'], spec: 'Dual-sensor throttle and brake, without baseplate.' },
    { id: 'simsonn-proxultra', v: 67880467235130, name: 'Simsonn Pro X Ultra V2 (2 pedals)', shop: 'simsonn', url: simsonn('simsonn-pro-x-ultra-v2-sim-racing-pedal'), eur: 234.95, plat: ['pc'], spec: 'Simsonn’s top dual-sensor pedals, without baseplate.' },
    { id: 'simlab-xp1', v: 46840693948765, name: 'Sim-Lab XP1', shop: 'simlab', url: simlab('pedal-set-xp1-loadcell-sim-racing'), eur: 399.00, plat: ['pc'], spec: 'Load cell brake, up to 100 kg brake pressure. Throttle and brake.' },
    { id: 'pxn-vectorx', v: 45072490627279, name: 'PXN Vector X', shop: 'pxn', url: pxn('pxn-vector-x-pedals'), eur: 459.00, plat: ['pc'], spec: 'Load cell brake and angle sensor throttle.' },
    { id: 'asetek-forte-pedals', name: 'Asetek Forte Pedals', shop: 'asetek', url: asetek('forte-sim-racing-pedals-brake-throttle'), eur: 487.05, plat: ['pc'], spec: 'Load cell powered cylinder brake, 180 kg max brake force.' },
    { id: 'asetek-invicta-pedals', name: 'Asetek Invicta T.H.O.R.P. II', shop: 'asetek', url: asetek('invicta-pedals-thorp-2'), eur: 863.27, plat: ['pc'], spec: 'Fully hydraulic brake. Needs a very stiff rig.' },
  ] },
  { id: 'rig', n: 'Rig or cockpit', req: false, none: 'No rig, I use my desk', hint: 'A rig stops the flex and sliding of a desk clamp. From 8 Nm up, it is close to a must.', items: [
    { id: 'asetek-2in1', name: 'Asetek Initium 2-in-1 Cockpit', shop: 'asetek', url: asetek('initium-2-in-1-cockpit'), eur: 304.02, plat: ['pc', 'ps', 'xbox'], spec: 'Asetek’s cockpit for the Initium range.' },
    { id: 'simlab-gt1evo', v: 53374495129949, name: 'Sim-Lab GT1 Evo', shop: 'simlab', url: simlab('gt1-evo-sim-racing-cockpit'), eur: 379.00, plat: ['pc', 'ps', 'xbox'], simlab: true, spec: 'Aluminium profile rig for bases up to 40 Nm. Seat not included.' },
    { id: 'simlab-gt1pro', v: 53628186165633, name: 'Sim-Lab GT1 Pro', shop: 'simlab', url: simlab('gt1-pro-sim-racing-cockpit'), eur: 649.00, plat: ['pc', 'ps', 'xbox'], simlab: true, spec: 'Stiffer GT1 frame, front mount brackets included. Seat not included.' },
    { id: 'simlab-p1xpro', v: 53593820037505, name: 'Sim-Lab P1X Pro', shop: 'simlab', url: simlab('p1x-pro-sim-racing-cockpit'), eur: 789.00, plat: ['pc', 'ps', 'xbox'], simlab: true, spec: 'Heavy profile rig, wheel deck or front mount. Seat not included.' },
  ] },
  { id: 'seat', n: 'Seat', req: false, none: 'No seat, I use my own', hint: 'Shown for a Sim-Lab rig. Sim-Lab sells the seat brackets separately.', needs: 'simlab', items: [
    { id: 'simlab-s1sport', v: 56115701580161, name: 'Sim-Lab S1 Sport GT seat', shop: 'simlab', url: simlab('s1-sport-gt-sim-racing-bucket-seat'), eur: 449.00, plat: ['pc', 'ps', 'xbox'], spec: 'Bucket seat for Sim-Lab rigs.' },
    { id: 'simlab-s1enduro', v: 55181407060353, name: 'Sim-Lab S1 Enduro GT seat', shop: 'simlab', url: simlab('s1-enduro-gt-sim-racing-bucket-seat'), eur: 449.00, plat: ['pc', 'ps', 'xbox'], spec: 'Bucket seat for Sim-Lab rigs.' },
    { id: 'simlab-brackets', v: 53640875311489, name: 'Sim-Lab bucket seat bracket set', shop: 'simlab', url: simlab('bucket-seat-bracket-set-sim-racing'), eur: 39.95, plat: ['pc', 'ps', 'xbox'], extra: true, spec: 'Brackets to fit a bucket seat to the rig.' },
  ] },
  { id: 'shifter', n: 'Shifter', req: false, none: 'No shifter', hint: 'For road cars, drifting and older race cars. Most GT and formula cars use paddles.', items: [
    { id: 'simsonn-7r', v: 50479528706362, name: 'Simsonn 7+R H shifter', shop: 'simsonn', url: simsonn('simsonn-racing-simulator-hexagonal-shifter'), eur: 74.95, plat: ['pc'], spec: 'H-pattern, 7 gears plus reverse.' },
    { id: 'simsonn-hspro', v: 52177562140986, name: 'Simsonn HS Pro', shop: 'simsonn', url: simsonn('simsonn-hs-pro-dual-mode-shifter'), eur: 130.95, plat: ['pc'], spec: 'H-pattern and sequential in one.' },
    { id: 'simsonn-sqpro', v: 51219883196730, name: 'Simsonn SQ Pro', shop: 'simsonn', url: simsonn('simsonn-sq-pro-racing-simulator-sequential-shifter'), eur: 149.95, plat: ['pc'], spec: 'Sequential shifter for rally and touring cars.' },
    { id: 'asetek-shifter', name: 'Asetek Dual-Mode Shifter', shop: 'asetek', url: asetek('dual-mode-shifter'), eur: 184.03, plat: ['pc'], spec: 'H-pattern and sequential, toolless mode switch.' },
  ] },
  { id: 'handbrake', n: 'Handbrake', req: false, none: 'No handbrake', hint: 'For rally and drift.', items: [
    { id: 'simsonn-hall', v: 50297633374522, name: 'Simsonn Hall handbrake', shop: 'simsonn', url: simsonn('simsonn-racing-simulator-hall-handbrake'), eur: 56.95, plat: ['pc'], spec: 'Hall sensor handbrake.' },
    { id: 'simsonn-hbpro', v: 53677136150842, name: 'Simsonn HB Pro', shop: 'simsonn', url: simsonn('newest-simsonn-hb-pro-racing-simulator-handbrake'), eur: 140.95, plat: ['pc'], spec: 'Simsonn’s top handbrake.' },
    { id: 'asetek-handbrake', name: 'Asetek Load Cell Handbrake', shop: 'asetek', url: asetek('load-cell-handbrake'), eur: 150.42, plat: ['pc'], spec: '200 kg load cell with progressive spring.' },
  ] },
  { id: 'audio', n: 'Headset or speakers', req: false, none: 'No audio', hint: 'A headset for team races, speakers for solo racing in a room of your own.', items: [
    { id: 'razer-bsv3x', name: 'Razer BlackShark V3 X HyperSpeed', shop: 'razer', url: razer('eu-en/gaming-headsets/razer-blackshark-v3-x-hyperspeed'), eur: 95.99, plat: ['pc', 'ps', 'xbox'], spec: '2.4 GHz wireless, 270 g. Separate versions for PlayStation and Xbox.' },
    { id: 'razer-bsv3', name: 'Razer BlackShark V3', shop: 'razer', url: razer('eu-en/gaming-headsets/razer-blackshark-v3'), eur: 135.99, plat: ['pc', 'ps', 'xbox'], spec: 'Wireless, Bluetooth and USB cable, THX Spatial Audio.' },
    { id: 'teufel-c25-21', name: 'Teufel Consono 25 Concept 2.1', shop: 'teufel', url: teufel('consono-25-concept-21-set-106297000'), eur: 299.99, plat: ['pc', 'ps', 'xbox'], spec: '2.1 speaker set with USB-C, sub down to 33 Hz.' },
  ] },
  { id: 'box', n: 'Button box', req: false, none: 'No button box', hint: 'Real buttons for ignition, pit limiter, lights and wipers. Apex is a US store and charges in US dollars.', items: [
    { id: 'apex-slim', v: 29695278121069, name: 'Apex Slim Racer', shop: 'apex', url: apex('slim-racer-button-boxes'), usd: 92.65, plat: ['pc'], spec: '12 push buttons.' },
    { id: 'apex-rdxl', v: 39403040505965, name: 'Apex Race Deck XL', shop: 'apex', url: apex('race-deck-xl-button-box'), usd: 169.99, plat: ['pc'], spec: 'Carbon box with 4 encoders and 10 buttons around an Elgato Stream Deck XL (sold separately).' },
  ] },
];

export const ALL_ITEMS = STEPS.flatMap((s) => s.items.map((i) => ({ ...i, step: s.id })));
const byId = Object.fromEntries(ALL_ITEMS.map((i) => [i.id, i]));

export const PRESETS = [
  { id: 'starter', n: 'Starter', d: 'Wheel and pedals in one box, on your desk', plat: ['pc'], items: ['pxn-v10'] },
  { id: 'dd', n: 'First direct drive rig', d: 'Direct drive base, wheel, pedals and a rig', plat: ['pc'], items: ['pxn-vd6', 'pxn-was', 'pxn-pdhm', 'simlab-gt1evo'] },
  { id: 'lc', n: 'Load cell rig', d: 'Stronger base and load cell pedals', plat: ['pc'], items: ['pxn-vd10', 'pxn-wds', 'simlab-xp1', 'simlab-gt1evo'] },
  { id: 'pro', n: 'Pro rig', d: 'Asetek base, wheel and pedals on a stiffer rig', plat: ['pc'], items: ['asetek-dd10', 'asetek-forte-formula', 'asetek-forte-pedals', 'simlab-gt1pro'] },
  { id: 'ps-desk', n: 'Starter', d: 'Fanatec GT DD Pro bundle on your desk', plat: ['ps'], items: ['amz-gtddpro'] },
  { id: 'ps-rig', n: 'Full rig', d: 'Fanatec GT DD Pro bundle on a Sim-Lab rig', plat: ['ps'], items: ['amz-gtddpro', 'simlab-gt1evo'] },
  { id: 'xb-desk', n: 'Starter', d: 'Wheel and pedals in one box, on your desk', plat: ['xbox'], items: ['pxn-v10'] },
  { id: 'xb-rig', n: 'Full rig', d: 'The same bundle on a Sim-Lab rig', plat: ['xbox'], items: ['pxn-v10', 'simlab-gt1evo'] },
];
export const presetTotal = (p) => Math.round(p.items.reduce((t, id) => t + (byId[id].eur || 0), 0) * 100) / 100;

const eur = (n) => '€' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const usd = (n) => 'US$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const priceText = (i) => (i.amazon ? 'Price on Amazon' : i.usd ? usd(i.usd) : eur(i.eur));
const PLAT = { pc: 'PC', ps: 'PS5', xbox: 'Xbox' };

// Product photos: the brand's own shop image (featured product photo), 320x320 webp, fetched 6-12-2026. Amazon: no image (Associates rule).
const imgHtml = (i) => (!i.amazon && existsSync(new URL(`./assets/img/rig/${i.id}.webp`, import.meta.url))
  ? `<img class="cfg-img" src="/img/rig/${i.id}.webp" width="320" height="320" alt="${esc(i.name)}" loading="lazy" decoding="async">` : '');
const optHtml = (s, i) => {
  const [vendor, label] = SHOP[i.shop];
  const data = [`data-plat="${i.plat.join(' ')}"`, `data-shop="${i.shop}"`, i.v ? `data-v="${i.v}"` : '', i.qr ? `data-qr="${i.qr}"` : '', i.fits ? `data-fits="${i.fits}"` : '', i.incl ? `data-incl="${i.incl.join(' ')}"` : '', i.simlab ? 'data-simlab="1"' : '', i.extra ? 'data-extra="1"' : '', i.eur != null ? `data-eur="${i.eur}"` : '', i.usd != null ? `data-usd="${i.usd}"` : ''].filter(Boolean).join(' ');
  const input = i.extra
    ? `<input type="checkbox" name="${s.id}-extra" value="${i.id}">`
    : `<input type="radio" name="${s.id}" value="${i.id}">`;
  return `<div class="cfg-opt" data-id="${i.id}" ${data}><label class="cfg-pick">${input}${imgHtml(i)}<span class="cfg-txt"><span class="cfg-name">${esc(i.name)}${i.amazon ? '' : PTAG}</span><span class="cfg-spec">${esc(i.spec)}</span><span class="cfg-meta"><b class="cfg-price">${priceText(i)}</b><span class="cfg-plat">${i.plat.map((p) => PLAT[p]).join(' · ')}</span></span></span></label><div class="cfg-act">${knop(i.url, 'rig_config', { partner: true, label, vendor, cls: 'btn ghost sm' })}</div></div>`;
};

const stepHtml = (s, k) => `<fieldset class="cfg-step" id="step-${s.id}" data-step="${s.id}"${s.needs ? ` data-needs="${s.needs}" hidden` : ''}><legend><span class="cfg-n">${k + 1}</span> ${esc(s.n)}${s.req ? '' : ' <span class="cfg-opt-l">optional</span>'}</legend><p class="cfg-hint">${esc(s.hint)}</p><p class="cfg-incl" hidden>Included with your bundle.</p><div class="cfg-opts">${s.none ? `<div class="cfg-opt cfg-none" data-id="" data-plat="pc ps xbox"><label class="cfg-pick"><input type="radio" name="${s.id}" value="" checked><span class="cfg-txt"><span class="cfg-name">${esc(s.none)}</span></span></label></div>` : ''}${s.items.map((i) => optHtml(s, i)).join('')}</div></fieldset>`;

const FAQ = [
  ['What does a full sim racing rig cost?', `With the parts on this page, a complete PC setup starts at ${eur(presetTotal(PRESETS[0]))} for the PXN V10 Pro Bundle on a desk. A first direct drive rig with a Sim-Lab GT1 Evo comes to ${eur(presetTotal(PRESETS[1]))}, and a load cell setup to ${eur(presetTotal(PRESETS[2]))}. Screen, PC or console not included.`],
  ['Can I mix brands in one rig?', 'On PC, yes. The base and wheel must fit each other, which is why the configurator only shows wheels for the base you pick. Pedals, shifters, handbrakes and rigs from other brands connect over USB. On PlayStation and Xbox, stay with one licensed set.'],
  ['Do these parts work on PlayStation 5 or Xbox?', 'Most direct drive gear here is PC only. For PlayStation 5, pick a licensed set such as the Fanatec Gran Turismo DD Pro. For Xbox, the PXN V10 Pro Bundle works out of the box. Rigs, seats and headsets fit any platform.'],
  ['Where do the prices come from?', `From each brand’s own store on ${fmtDate(RIG_DATE)}, in euros incl. VAT. Apex Sim Racing is a US store and charges in US dollars, so its items show apart from the euro total. Amazon prices change by the hour, so we link to Amazon instead of showing a price.`],
  ['Can I buy the whole rig in one checkout?', 'Each brand sells from its own store, so you pay per store. The configurator groups your parts by store: for PXN, Sim-Lab, Simsonn and Apex one button puts every part of your build in that store’s cart at once. A build from one or two brands means one or two checkouts.'],
  ['Do I need a rig for a direct drive wheel?', 'From around 8 Nm, a desk clamp starts to flex and the desk can move. A rig such as the Sim-Lab GT1 Evo holds bases up to 40 Nm and gives the pedals a fixed place.'],
];
const faqSchema = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) };

const EXTRAS = ['shifter', 'handbrake', 'audio', 'box'];

const CFG_CSS = `<style>
.cfg-top{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 6px}
.cfg-q{border:1.5px solid var(--brand);border-radius:16px;background:var(--bg2);padding:16px;margin:0 0 20px}
.cfg-ql{font-weight:800;margin:4px 0 10px}
.cfg-presets{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:0 0 10px}
.cfg-presets button{font:inherit;text-align:left;display:grid;align-content:start;gap:3px;color:var(--ink);background:var(--card);border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;min-height:44px;cursor:pointer}
.cfg-presets button[hidden]{display:none}
.cfg-presets button b{font-size:1.2rem}
.cfg-pn{font-weight:700}
.cfg-pd{font-size:.86rem;color:var(--muted);line-height:1.35}
.cfg-presets button:hover,.cfg-presets button[aria-pressed="true"]{border-color:var(--brand)}
.cfg-presets button[aria-pressed="true"] b{color:var(--brand)}
.cfg-extras{border:1px dashed var(--line);border-radius:16px;padding:0 16px;margin:0 0 16px}
.cfg-extras>summary{cursor:pointer;font-weight:800;padding:14px 0;min-height:44px}
.cfg-extras>summary span{font-weight:600;color:var(--muted);font-size:.9rem;margin-left:6px}
.cfg-extras[open]{padding-bottom:4px}
.cfg-plat{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 6px}
.cfg-layout{display:grid;gap:22px}
@media(min-width:960px){.cfg-layout{grid-template-columns:minmax(0,1fr) 340px;align-items:start}.cfg-sum{position:sticky;top:84px;grid-column:2;grid-row:1}.cfg-form{grid-column:1;grid-row:1}}
.cfg-step{border:1px solid var(--line);border-radius:16px;background:var(--bg2);padding:16px 16px 10px;margin:0 0 16px}
.cfg-step legend{font-weight:800;font-size:1.1rem;padding:0 6px}
.cfg-n{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--brand);color:#0b0c0f;font-size:.9rem;margin-right:4px}
.cfg-opt-l{font-size:.78rem;font-weight:600;color:var(--muted);margin-left:4px}
.cfg-hint,.cfg-incl{margin:2px 0 12px;color:var(--muted);font-size:.93rem}
.cfg-incl{color:var(--ok);font-weight:700}
.cfg-opts{display:grid;gap:10px}
.cfg{padding-bottom:8px}
@media(min-width:640px){.cfg-opts{grid-template-columns:repeat(2,minmax(0,1fr))}}
.cfg-opt{display:flex;flex-direction:column;justify-content:space-between;gap:10px;background:var(--card);border:1.5px solid var(--line);border-radius:12px;padding:12px}
.cfg-opt:has(input:checked){border-color:var(--brand)}
.cfg-opt[hidden]{display:none}
.cfg-pick{display:flex;gap:10px;align-items:flex-start;cursor:pointer}
.cfg-img{width:84px;height:84px;flex:none;object-fit:contain}
@media(min-width:1100px){.cfg-img{width:96px;height:96px}}
.cfg-lines .l-img{width:44px;height:44px;border-radius:6px;background:#fff;object-fit:contain}
.cfg-lines li.has-img{grid-template-columns:44px 1fr auto;align-items:center}
.cfg-pick input{margin-top:5px;accent-color:var(--brand);width:18px;height:18px;flex:none}
.cfg-txt{display:grid;gap:4px}
.cfg-name{font-weight:700;line-height:1.3}
.cfg-spec{font-size:.9rem;color:var(--muted);line-height:1.4}
.cfg-meta{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline}
.cfg-price{font-size:1.02rem}
.cfg-plat{font-size:.8rem;color:var(--muted)}
.cfg-act .btn{width:100%;justify-content:center}
.btn.sm{min-height:40px;padding:0 14px;font-size:.92rem}
.cfg-sum{background:var(--card);border:1.5px solid var(--brand);border-radius:16px;padding:16px}
.cfg-sum h2{margin:0 0 10px;font-size:1.2rem}
.cfg-shops{margin:0 0 12px;color:var(--muted);font-size:.93rem}
.cfg-groups{display:grid;gap:12px;margin:0 0 12px}
.cfg-group{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--bg2)}
.cfg-group h3{display:flex;justify-content:space-between;gap:8px;margin:0 0 8px;font-size:.98rem}
.cfg-group h3 span{color:var(--muted);font-weight:600}
.cfg-lines{list-style:none;padding:0;margin:0 0 10px;display:grid;gap:8px}
.cfg-lines li{display:grid;grid-template-columns:44px 1fr auto;align-items:center;gap:4px 10px;font-size:.9rem}
.cfg-lines .l-img{width:44px;height:44px;object-fit:contain}
.cfg-lines .l-noimg{width:44px;height:44px}
.cfg-lines .l-btn{grid-column:1/-1}
.cfg-group .btn{width:100%;justify-content:center}
.cfg-group .cfg-buy{font-weight:800}
.cfg-total{display:flex;justify-content:space-between;align-items:baseline;font-size:1.25rem;font-weight:800;margin:4px 0}
.cfg-usd,.cfg-amz{margin:0;color:var(--muted);font-size:.9rem}
.cfg-warn{margin:8px 0 0;color:var(--amber);font-size:.9rem}
.cfg-bar{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;justify-content:space-between;align-items:center;gap:12px;background:var(--bg2);border-top:1px solid var(--line);padding:10px 16px}
.cfg-bar[hidden]{display:none}
.cfg-bar b{font-size:1.1rem}
@media(min-width:960px){.cfg-bar{display:none}}
.cfg-ex td,.cfg-ex th{white-space:normal}
</style>`;

const exampleRows = PRESETS.filter((p) => p.plat.includes('pc')).map((p) => `<tr><th scope="row">${esc(p.n)}</th><td>${p.items.map((id) => esc(byId[id].name)).join(', ')}</td><td>${eur(presetTotal(p))}</td></tr>`).join('');

export const rigConfigurator = {
  path: RIG_PATH,
  title: 'Sim racing rig configurator: build your rig | SimracingMatch',
  ogTitle: 'Sim racing rig configurator: build your setup and see the total',
  h1: 'Sim racing rig configurator',
  crumb: 'Rig configurator',
  og: 'home',
  lastmod: RIG_UPD,
  scripts: ['/js/rig-config.js'],
  description: 'Build your sim racing rig: pick a wheel base, wheel, pedals, cockpit and extras, see the total price and go straight to each part in the official store.',
  schema: [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Sim racing rig configurator', url: SITE.domain + RIG_PATH, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, dateModified: RIG_UPD },
    faqSchema,
  ],
  hreflangNl: '',
  body: `${CFG_CSS}
<section class="cfg-hero">
<h1>Sim racing rig configurator</h1>
<p class="lead">Choose your platform and a budget: you get a complete rig with the total and one checkout button per store. Swap any part if you like. Only parts that fit each other are shown. Prices as listed in those stores on <time datetime="${RIG_DATE}">${fmtDate(RIG_DATE)}</time>.</p>
<div class="cfg-top"><a class="btn lg" href="#cfg" data-cta="rig_top">Pick your budget</a><a class="btn ghost" href="/#setup-match" data-cta="rig_match" data-quiz="start">Not sure? Take the 5-question match</a></div>
</section>

<section id="cfg" class="cfg" aria-label="Rig configurator">
<h2>Build your rig in two taps</h2>
<div class="cfg-q"><p class="cfg-ql"><span class="cfg-n">1</span> What do you play on?</p>
<div class="cfg-plat" role="radiogroup" aria-label="Platform">${[['pc', 'PC'], ['ps', 'PlayStation 5'], ['xbox', 'Xbox']].map(([v, t], k) => `<label class="mopt"><input type="radio" name="platform" value="${v}"${k === 0 ? ' checked' : ''}> <span>${t}</span></label>`).join('')}</div>
<p class="cfg-ql"><span class="cfg-n">2</span> Pick a budget</p>
<div class="cfg-presets" role="group" aria-label="Budget">${PRESETS.map((p) => `<button type="button" data-preset="${p.items.join(',')}" data-plat="${p.plat.join(' ')}" aria-pressed="false"${p.plat.includes('pc') ? '' : ' hidden'}><b>${p.items.some((id) => byId[id].amazon) ? (presetTotal(p) ? eur(presetTotal(p)) + ' + Amazon' : 'Amazon price') : eur(presetTotal(p))}</b><span class="cfg-pn">${esc(p.n)}</span><span class="cfg-pd">${esc(p.d)}</span></button>`).join('')}</div>
<p class="cfg-hint">Your rig and the checkout buttons appear right away. Swap any part below.</p></div>
<div class="out cfg-layout">
<aside class="cfg-sum" id="cfg-sum" aria-live="polite">
<h2>Your rig</h2>
<p class="cfg-shops" id="cfg-shops">Pick a budget above to start.</p>
<div class="cfg-groups" id="cfg-groups"></div>
<p class="cfg-total"><span>Total</span><span id="cfg-total">€0.00</span></p>
<p class="cfg-usd" id="cfg-usd" hidden></p>
<p class="cfg-amz" id="cfg-amz" hidden>Plus the Amazon price.</p>
<p class="cfg-warn" id="cfg-warn" hidden></p>
<script type="application/json" id="cfg-cart">${JSON.stringify({ cart: CART, names: SHOPNAME }).replace(/</g, '\\u003c')}</script>
</aside>
<div class="cfg-form" id="cfg-form">
${STEPS.map((st, k) => [st, k]).filter(([st]) => !EXTRAS.includes(st.id)).map(([st, k]) => stepHtml(st, k)).join('\n')}
<details class="cfg-extras" id="cfg-extras"><summary>Add extras <span>shifter, handbrake, audio, button box</span></summary>
${STEPS.map((st, k) => [st, k]).filter(([st]) => EXTRAS.includes(st.id)).map(([st, k]) => stepHtml(st, k)).join('\n')}
</details>
</div>
</div>
<div class="cfg-bar" id="cfg-bar" hidden><span>Total <b id="cfg-bar-total">€0.00</b></span><a class="btn sm" href="#cfg-sum">Checkout</a></div>
<noscript><p>The total needs JavaScript. Every part above still links to its store page.</p></noscript>
</section>

<h2>Example builds and what they cost</h2>
<p>Four builds from the configurator, all for PC. Screen, PC and seat not included unless listed.</p>
<div class="table-wrap cfg-ex" tabindex="0" role="region" aria-label="Table: example builds"><table><thead><tr><th scope="col">Build</th><th scope="col">Parts</th><th scope="col">Total</th></tr></thead><tbody>${exampleRows}</tbody></table></div>

<h2>How to build a sim racing rig, step by step</h2>
<p><strong>1. Start with the platform.</strong> A PC takes almost every base. On PlayStation 5 you need a licensed base, on Xbox the wheel decides. The configurator hides parts that do not work on the platform you pick.</p>
<p><strong>2. Pick the base.</strong> The base sets the force feedback and, with it, the rest of the rig. Around 5 to 6 Nm is a good start; 8 to 12 Nm is where most drivers end up. Our <a href="/wheel-bases/how-much-torque/">torque guide</a> explains why, and the <a href="/wheel-bases/compare/">wheel base comparison</a> lists ${BASES.length} bases.</p>
<p><strong>3. Match the wheel to the base.</strong> A wheel clips onto the quick release of its own brand. PXN wheels fit the PXN VD bases, Asetek wheels fit the Asetek bases. A bundle brings its own wheel.</p>
<p><strong>4. Spend on the pedals.</strong> Load cell pedals measure brake pressure instead of travel, so you brake the same way lap after lap. Read <a href="/blog/load-cell-pedals/">load cell pedals explained</a> before you choose.</p>
<p><strong>5. Fix it to a rig.</strong> A rig stops the wheel from pulling the desk and keeps the pedals in place. Our <a href="/blog/sim-racing-cockpit-guide/">cockpit guide</a> and <a href="/blog/sim-lab-gt1-evo-vs-gt1-pro/">Sim-Lab GT1 Evo vs GT1 Pro</a> help you pick one.</p>
<p><strong>6. Add the extras last.</strong> A shifter, a handbrake, a button box and good audio make the rig more fun, but none of them makes you faster than better pedals. See our <a href="/blog/simsonn-hs-pro-vs-sq-pro/">shifter comparison</a> and <a href="/blog/razer-headset-sim-racing/">headset guide</a>.</p>
<p>Want the full budget picture first? The <a href="/blog/sim-racing-setup-cost/">sim racing setup cost guide</a> breaks a rig down per tier. Buying a gift? Try our <a href="/blog/gifts-for-sim-racers/">gift guide for sim racers</a>.</p>

<h2>FAQ</h2>${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}
<section class="cta-band"><div><h2>Not sure where to start?</h2><p>Answer five questions and see which wheel bases fit your platform, budget and space.</p></div><a class="btn lg" href="/#setup-match" data-cta="rig_band" data-quiz="start">Find your setup</a></section>
<p class="muted">Updated <time datetime="${RIG_UPD}">${fmtDate(RIG_UPD)}</time> · By ${AUTEUR}</p>`,
};
