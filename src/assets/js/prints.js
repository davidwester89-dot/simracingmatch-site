// Track print configurator: live SVG preview, price, then shipping address and checkout via the srm-prints worker.
import { toSVG, FRAMES, priceFor, NEEDS_STATE } from './lib/poster.js';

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
  const opts = () => ({ style: val('style'), size: val('size'), frame: val('frame') || 'none', driver: val('driver'), laptime: val('laptime'), car: val('car') });
  const cost = () => priceFor(val('size'), val('frame') || 'none');
  const eur = (n) => '€' + n.toFixed(2);

  let raf = 0;
  const render = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const o = opts();
      prev.innerHTML = toSVG(track, o);
      prev.dataset.frame = FRAMES[o.frame] ? o.frame : 'none';
      price.textContent = eur(cost());
      form.querySelectorAll('.pr-sz[data-size]').forEach((l) => { l.querySelector('.pr-sz-p').textContent = eur(priceFor(l.dataset.size, o.frame)); });
      if (go && !ship.hidden) go.textContent = `Pay ${eur(cost())}`;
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
      go.textContent = `Pay ${eur(cost())}`;
      go.dataset.cta = 'prints_pay';
      form.elements.firstName.focus();
      return;
    }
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
      go.textContent = `Pay ${eur(cost())}`;
    }
  });
}
