// Track print configurator: live SVG preview, price, then shipping address and checkout via the srm-prints worker.
import { toSVG, mockSVG, MOCKS, FRAMES, PRODUCTS, SIZES, STYLES, CASE_MODELS, priceFor, NEEDS_STATE } from './lib/poster.js';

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
  const eur = (n) => '€' + n.toFixed(2);
  const h1 = form.querySelector('h1');
  // Order summary right above the order button: product, options, personalisation and total price (art. 6:230v BW).
  const summary = (o) => [`${track.title} ${PRODUCTS[o.product].label.toLowerCase()}`, o.product === 'poster' && SIZES[o.size].label, o.product !== 'tote' && STYLES[o.style].label, o.product === 'poster' && FRAMES[o.frame].label.toLowerCase(), CASE_MODELS[o.model],
    [o.driver, o.laptime, o.car].filter(Boolean).length && `with "${[o.driver, o.laptime, o.car].filter(Boolean).join(', ')}" (cannot be returned)`].filter(Boolean).join(', ');
  // Category pages link here with ?product=mug or ?frame=black, Google Shopping with ?size=70x100&style=paper&frame=none: preselect that choice.
  const qs = new URLSearchParams(location.search);
  const pick = (name, v) => { const el = v && form.querySelector(`input[name="${name}"][value="${CSS.escape(v)}"]`); if (el) el.checked = true; };
  pick('product', qs.get('product'));
  pick('frame', qs.get('frame'));
  pick('size', qs.get('size'));
  pick('style', qs.get('style'));

  let raf = 0;
  const render = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const o = opts();
      prev.innerHTML = MOCKS[o.size] ? mockSVG(track, o) : toSVG(track, o);
      if (h1) h1.textContent = `${track.title} circuit ${o.product === 'poster' ? 'poster' : PRODUCTS[o.product].label.toLowerCase()}`;
      if (o.product === 'case') prev.firstElementChild.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      prev.dataset.frame = FRAMES[o.frame] ? o.frame : 'none';
      prev.dataset.product = o.product;
      box('pr-size').hidden = box('pr-frame').hidden = o.product !== 'poster';
      box('pr-style').hidden = o.product === 'tote';
      box('pr-model').hidden = o.product !== 'case';
      price.textContent = eur(cost());
      form.querySelectorAll('.pr-sz[data-size]').forEach((l) => { l.querySelector('.pr-sz-p').textContent = eur(priceFor(l.dataset.size, o.frame)); });
      if (box('pr-sum')) box('pr-sum').textContent = `Your order: ${summary(o)}. Total ${eur(cost())} including VAT and shipping.`;
      if (go && !ship.hidden) go.textContent = `Order and pay ${eur(cost())}`;
    });
  };
  form.addEventListener('input', render);
  form.addEventListener('change', (e) => {
    if (e.target.name === 'country') stateBox.hidden = !NEEDS_STATE.has(e.target.value);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);

  const showErr = (msg) => { err.textContent = msg; err.hidden = !msg; };
  const LABELS = { firstName: 'first name', lastName: 'last name', email: 'email', addressLine1: 'street and number', postCode: 'postcode', city: 'city', country: 'country', state: 'state / province' };

  form.addEventListener('submit', async (e) => {
    if (!go) { e.preventDefault(); return; }
    e.preventDefault();
    showErr('');
    if (ship.hidden) {
      ship.hidden = false;
      go.textContent = `Order and pay ${eur(cost())}`;
      go.dataset.cta = 'prints_pay';
      form.elements.firstName.focus();
      return;
    }
    if (prod() === 'case' && !val('model')) { showErr('Please choose your phone model.'); form.elements.model.focus(); return; }
    const need = ['firstName', 'lastName', 'email', 'addressLine1', 'postCode', 'city', 'country'];
    if (NEEDS_STATE.has(val('country'))) need.push('state');
    const missing = need.filter((n) => !val(n) || (n === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val(n))));
    if (missing.length) {
      showErr('Please fill in your ' + missing.map((m) => LABELS[m]).join(', ') + '.');
      form.elements[missing[0]].focus();
      return;
    }
    go.disabled = true;
    go.textContent = 'One moment…';
    try {
      const o = opts();
      const r = await fetch(api + '/checkout', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ track: track.id, ...o, email: val('email'), address: Object.fromEntries(['firstName', 'lastName', 'addressLine1', 'addressLine2', 'postCode', 'city', 'state', 'country'].map((n) => [n, val(n)])) }),
      });
      const data = await r.json();
      if (!r.ok || !data.url) throw new Error(data.fields ? 'Please check: ' + data.fields.map((f) => LABELS[f] || f).join(', ') + '.' : 'Checkout is not available right now. Please try again in a minute.');
      location.href = data.url;
    } catch (ex) {
      showErr(ex.message || 'Something went wrong. Please try again.');
      go.disabled = false;
      go.textContent = `Order and pay ${eur(cost())}`;
    }
  });
}
