// GoodFellas shop (goodfellassimracing.nl/shop/ and /en/shop/): the SimracingMatch circuit configurator in Dutch and English.
// Bundled by scripts/gf-shop/build.mjs into the GoodFellas repo as /shop/shop.js. Checkout runs through the srm-prints worker.
import { toSVG, mockSVG, MOCKS, FRAMES, PRODUCTS, SIZES, STYLES, CASE_MODELS, priceFor, NEEDS_STATE } from '../../src/lib/poster.js';
import { startWithdraw } from '../../src/lib/withdraw.js';

MOCKS.mug.photo = '/img/shop/mug-photo.webp';
MOCKS.bottle.photo = '/img/shop/bottle-photo.webp';

const EN = document.documentElement.lang === 'en';
const T = EN ? {
  names: { poster: 'poster', mug: 'mug', bottle: 'water bottle', tote: 'tote bag', case: 'phone case' },
  h1: (t, p) => `${t} circuit ${p}`, pay: (p) => `Order and pay ${p}`,
  frames: { none: 'no frame', black: 'black frame', white: 'white frame', oak: 'natural wood frame' }, own: (x) => `with "${x}" (cannot be returned)`, sum: (s, p) => `Your order: ${s}. Total ${p} including VAT and shipping.`, wait: 'One moment…', model: 'Please choose your phone model.',
  fill: (m) => 'Please fill in your ' + m.join(', ') + '.', check: (m) => 'Please check: ' + m.join(', ') + '.',
  down: 'Checkout is not available right now. Please try again in a minute.', oops: 'Something went wrong. Please try again.',
  labels: { firstName: 'first name', lastName: 'last name', email: 'email', addressLine1: 'street and number', postCode: 'postcode', city: 'city', country: 'country', state: 'state / province' },
} : {
  names: { poster: 'poster', mug: 'mok', bottle: 'drinkfles', tote: 'tas', case: 'telefoonhoesje' },
  h1: (t, p) => `${t} circuit ${p}`, pay: (p) => `Bestellen en betalen: ${p}`,
  frames: { none: 'geen lijst', black: 'zwarte lijst', white: 'witte lijst', oak: 'blank houten lijst' }, own: (x) => `met "${x}" (kan niet retour)`, sum: (s, p) => `Je bestelling: ${s}. Totaal ${p}, inclusief btw en verzending.`, wait: 'Even geduld…', model: 'Kies je telefoon.',
  fill: (m) => 'Vul nog in: ' + m.join(', ') + '.', check: (m) => 'Controleer: ' + m.join(', ') + '.',
  down: 'Afrekenen lukt nu even niet. Probeer het over een minuut nog eens.', oops: 'Er ging iets mis. Probeer het nog eens.',
  labels: { firstName: 'voornaam', lastName: 'achternaam', email: 'e-mail', addressLine1: 'straat en huisnummer', postCode: 'postcode', city: 'plaats', country: 'land', state: 'staat / provincie' },
};

const form = document.getElementById('pr-form');
if (form) {
  const track = JSON.parse(document.getElementById('pr-data').textContent);
  const prev = document.getElementById('pr-prev');
  const price = document.getElementById('pr-price');
  const ship = document.getElementById('pr-ship');
  const go = document.getElementById('pr-go');
  const err = document.getElementById('pr-err');
  const stateBox = document.getElementById('pr-state');
  const api = form.dataset.api;
  const val = (n) => (form.elements[n] ? String(form.elements[n].value || '').trim() : '');
  const prod = () => (PRODUCTS[val('product')] ? val('product') : 'poster');
  const opts = () => {
    const P = PRODUCTS[prod()];
    return { product: prod(), style: P.style || val('style'), size: P.size || val('size'), frame: prod() === 'poster' ? val('frame') || 'none' : 'none', model: prod() === 'case' ? val('model') : '', driver: val('driver'), laptime: val('laptime'), car: val('car') };
  };
  const cost = () => priceFor(val('size'), prod() === 'poster' ? val('frame') || 'none' : 'none', prod());
  const box = (id) => document.getElementById(id);
  const eur = (n) => '€ ' + (EN ? n.toFixed(2) : n.toFixed(2).replace('.', ','));
  const h1 = form.querySelector('h1');
  // Order summary right above the order button: product, options, personalisation and total price (art. 6:230v BW).
  const summary = (o) => {
    const own = [o.driver, o.laptime, o.car].filter(Boolean).join(', ');
    return [`${track.title} ${T.names[o.product]}`, o.product === 'poster' && SIZES[o.size].label, o.product !== 'tote' && STYLES[o.style].label, o.product === 'poster' && T.frames[o.frame], CASE_MODELS[o.model], own && T.own(own)].filter(Boolean).join(', ');
  };
  const qs = new URLSearchParams(location.search);
  const pick = (name, v) => { const el = v && form.querySelector(`input[name="${name}"][value="${CSS.escape(v)}"]`); if (el) el.checked = true; };
  pick('product', qs.get('product'));
  pick('frame', qs.get('frame'));

  let raf = 0;
  const render = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const o = opts();
      prev.innerHTML = MOCKS[o.size] ? mockSVG(track, o) : toSVG(track, o);
      if (h1) h1.textContent = T.h1(track.title, T.names[o.product]);
      if (o.product === 'case') prev.firstElementChild.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      prev.dataset.frame = FRAMES[o.frame] ? o.frame : 'none';
      prev.dataset.product = o.product;
      box('pr-size').hidden = box('pr-frame').hidden = o.product !== 'poster';
      box('pr-style').hidden = o.product === 'tote';
      box('pr-model').hidden = o.product !== 'case';
      price.textContent = eur(cost());
      form.querySelectorAll('.pr-sz[data-size]').forEach((l) => { l.querySelector('.pr-sz-p').textContent = eur(priceFor(l.dataset.size, o.frame)); });
      if (box('pr-sum')) box('pr-sum').textContent = T.sum(summary(o), eur(cost()));
      if (go && !ship.hidden) go.textContent = T.pay(eur(cost()));
    });
  };
  form.addEventListener('input', render);
  form.addEventListener('change', (e) => {
    if (e.target.name === 'country') stateBox.hidden = !NEEDS_STATE.has(e.target.value);
  });
  render();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);

  const showErr = (msg) => { err.textContent = msg; err.hidden = !msg; };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!go) return;
    showErr('');
    if (ship.hidden) {
      ship.hidden = false;
      go.textContent = T.pay(eur(cost()));
      form.elements.firstName.focus();
      return;
    }
    if (prod() === 'case' && !val('model')) { showErr(T.model); form.elements.model.focus(); return; }
    const need = ['firstName', 'lastName', 'email', 'addressLine1', 'postCode', 'city', 'country'];
    if (NEEDS_STATE.has(val('country'))) need.push('state');
    const missing = need.filter((n) => !val(n) || (n === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val(n))));
    if (missing.length) {
      showErr(T.fill(missing.map((m) => T.labels[m])));
      form.elements[missing[0]].focus();
      return;
    }
    go.disabled = true;
    go.textContent = T.wait;
    try {
      const o = opts();
      const r = await fetch(api + '/checkout', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ site: 'gf', lang: EN ? 'en' : 'nl', track: track.id, ...o, email: val('email'), address: Object.fromEntries(['firstName', 'lastName', 'addressLine1', 'addressLine2', 'postCode', 'city', 'state', 'country'].map((n) => [n, val(n)])) }),
      });
      const data = await r.json();
      if (!r.ok || !data.url) throw new Error(data.fields ? T.check(data.fields.map((f) => T.labels[f] || f)) : T.down);
      location.href = data.url;
    } catch (ex) {
      showErr(ex.message || T.oops);
      go.disabled = false;
      go.textContent = T.pay(eur(cost()));
    }
  });
}

// Thank-you page: payment status of the order.
const out = document.getElementById('pr-status');
if (out) {
  const id = new URLSearchParams(location.search).get('order') || '';
  const api = out.dataset.api;
  const M = EN ? {
    none: 'We could not find an order number in this link.', paid: (i) => `Payment received. Your order ${i} is on its way to the printer.`,
    fail: (i) => `The payment for order ${i} did not go through. You have not been charged.`, slow: (i) => `We are still waiting for the payment confirmation for order ${i}. You will get an email when it ships.`,
  } : {
    none: 'We vinden geen bestelnummer in deze link.', paid: (i) => `Betaling ontvangen. Je bestelling ${i} gaat naar de drukker.`,
    fail: (i) => `De betaling voor bestelling ${i} is niet gelukt. Er is niets afgeschreven.`, slow: (i) => `We wachten nog op de bevestiging van de betaling voor bestelling ${i}. Je krijgt een mail zodra het pakket onderweg is.`,
  };
  if (!/^[a-z0-9]{8}$/.test(id)) out.textContent = M.none;
  else {
    let n = 0;
    const check = async () => {
      n += 1;
      try {
        const { status } = await (await fetch(`${api}/order/${id}`)).json();
        if (status === 'paid') { out.textContent = M.paid(id); return; }
        if (['canceled', 'expired', 'failed'].includes(status)) { out.textContent = M.fail(id); return; }
      } catch (e) { /* retry */ }
      if (n < 8) setTimeout(check, 2500); else out.textContent = M.slow(id);
    };
    check();
  }
}

startWithdraw();
