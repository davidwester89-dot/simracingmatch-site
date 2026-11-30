// Cookie wall + GA4. Loads gtag.js only after Accept. Logic: ./lib/consent.js (tested).
import { createConsent } from './lib/consent.js';

const body = document.body;
const gaId = body.dataset.ga || '';
let store;
try { store = window.localStorage; } catch { store = { getItem: () => null, setItem() {} }; }

const consent = createConsent({
  gaId, storage: store, doc: document, win: window, hostname: location.hostname,
  load(src) { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); },
});

export const track = (name, params) => consent.track(name, params);

const BASE = body.dataset.base || '';

let banner = null;
let returnFocus = null;

function htmlEl() {
  return document.documentElement || null;
}

function setBlocked(on) {
  if (on) body.classList.add('consent-open');
  else body.classList.remove('consent-open');
  const page = document.getElementById('page');
  if (!page) return;
  if (on) page.setAttribute('inert', '');
  else page.removeAttribute('inert');
}

function close() {
  if (!banner) return;
  banner.hidden = true;
  setBlocked(false);
  const html = htmlEl();
  if (html && html.classList) html.classList.add('consent-set');
  const wasInside = banner.contains(document.activeElement) || document.activeElement === body;
  if (returnFocus && document.contains(returnFocus)) returnFocus.focus();
  else if (wasInside) { const m = document.getElementById('content'); if (m) { if (!m.hasAttribute('tabindex')) m.setAttribute('tabindex', '-1'); m.focus({ preventScroll: true }); } }
  returnFocus = null;
}

function choose(ok) {
  if (ok) consent.accept(); else consent.reject();
  const msg = document.querySelector('.consent-status');
  if (msg) msg.textContent = ok ? 'Thanks — analytics are on.' : 'Analytics are off.';
  close();
}

function focusables(root) {
  return [...root.querySelectorAll('a, button')].filter((n) => !n.hidden && n.getAttribute('disabled') == null);
}

function onKey(e) {
  if (!banner || banner.hidden) return;
  if (e.key === 'Escape') {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
    // First visit: a choice is required. After a choice, Escape may close the reopened wall.
    if (consent.choice()) close();
    return;
  }
  if (e.key !== 'Tab') return;
  const items = focusables(banner);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  if (e.shiftKey && (active === first || !banner.contains(active))) {
    if (e.preventDefault) e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && active === last) {
    if (e.preventDefault) e.preventDefault();
    first.focus();
  }
}

function onClick(e) {
  const b = e.target && e.target.closest && e.target.closest('button[data-c]');
  if (b) choose(b.dataset.c === 'yes');
}

function ensure() {
  let el = document.getElementById('consent');
  if (!el && document.querySelector) el = document.querySelector('.consent');
  if (!el) {
    el = document.createElement('div');
    el.id = 'consent';
    el.className = 'consent';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'consent-brand');
    el.hidden = true;
    el.innerHTML = '<div class="consent-in"><div class="consent-brand" id="consent-brand"><span class="logo"><span>Simracing<span class="wm-match">match</span>.com</span></span><span class="consent-kicker">Cookies</span></div>'
      + '<p id="consent-text">We use cookies to measure visits and improve the site. See our <a href="' + BASE + '/privacy/#cookies">cookie policy</a>.</p>'
      + '<div class="consent-btns"><button type="button" class="consent-btn" data-c="yes">Accept</button>'
      + '<button type="button" class="consent-btn" data-c="no">Essential only</button></div></div>';
    body.append(el);
  }
  if (!el.dataset.bound) {
    el.dataset.bound = '1';
    el.addEventListener('click', onClick);
    el.addEventListener('keydown', onKey);
  }
  if (!document.querySelector('.consent-status')) {
    const status = document.createElement('p');
    status.className = 'consent-status sr';
    status.setAttribute('role', 'status');
    body.append(status);
  }
  return el;
}

function open(focus) {
  banner = ensure();
  banner.hidden = false;
  const html = htmlEl();
  if (html && html.classList) html.classList.remove('consent-set');
  setBlocked(true);
  const c = consent.choice();
  banner.querySelectorAll('button[data-c]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.c === 'yes' && c === 'granted') || (b.dataset.c === 'no' && c === 'denied'))));
  if (focus) { returnFocus = document.activeElement; const b = banner.querySelector('button'); if (b) b.focus(); }
}

function hideQuiet() {
  banner = ensure();
  banner.hidden = true;
  setBlocked(false);
  const html = htmlEl();
  if (html && html.classList) html.classList.add('consent-set');
}

const MATCH_HASH = '#setup-match';

if (consent.enabled) {
  banner = ensure();
  if (consent.init()) open(false);
  else hideQuiet();
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-consent-open], a[data-vendor], a[data-cta], a[data-quiz], [data-quiz]');
    if (!t) return;
    if (t.matches('[data-consent-open]')) { e.preventDefault(); open(true); return; }
    if (t.dataset.vendor) track('vendor_click', { vendor: t.dataset.vendor, page: location.pathname, position: t.dataset.pos || '', cta_type: t.dataset.cta || 'outbound' });
    if (t.dataset.quiz === 'start' || t.dataset.cta === 'home_hero' || t.dataset.cta === 'match_teaser' || t.dataset.cta === 'nav_match') {
      if (track('quiz_start', { page: location.pathname, cta_type: t.dataset.cta || 'quiz_start' })) {
        document.dispatchEvent(new CustomEvent('sm:quiz-started'));
      }
    } else if (t.dataset.cta && (t.getAttribute('href') || '').includes(MATCH_HASH)) {
      track('match_cta', { page: location.pathname, cta_type: t.dataset.cta });
    }
  });
  // Stub: match results will dispatch sm:quiz with detail; sends quiz_complete after consent.
  document.addEventListener('sm:quiz', (e) => track('quiz_complete', {
    platform: e.detail && e.detail.platform,
    budget: e.detail && e.detail.budget,
  }));
  document.addEventListener('sm:quiz-start', (e) => track('quiz_start', { page: location.pathname, cta_type: (e.detail && e.detail.cta_type) || 'match_form' }));
}
