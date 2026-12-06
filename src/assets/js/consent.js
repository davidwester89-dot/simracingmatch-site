// Cookie banner + GA4. Loads gtag.js only after Accept. Logic: ./lib/consent.js (tested).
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
  // Banner, not a wall: nothing is made inert. Only space at the bottom so the footer stays reachable.
  const html = htmlEl();
  if (on && banner && html && html.style) html.style.setProperty('--consent-h', `${banner.offsetHeight}px`);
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

function onKey(e) {
  // Reopened (a choice exists): Escape closes. First visit: Escape does nothing; the banner blocks nothing either.
  if (!banner || banner.hidden || e.key !== 'Escape' || !consent.choice()) return;
  if (e.preventDefault) e.preventDefault();
  close();
}

function onClick(e) {
  const b = e.target && e.target.closest && e.target.closest('button[data-c]');
  if (b) choose(b.dataset.c === 'yes');
}

function ensure() {
  let el = document.getElementById('consent');
  if (!el && document.querySelector) el = document.querySelector('.consent');
  if (!el) {
    el = document.createElement('section');
    el.id = 'consent';
    el.className = 'consent';
    el.setAttribute('aria-labelledby', 'consent-title');
    el.hidden = true;
    el.innerHTML = '<div class="consent-in"><p id="consent-text"><strong id="consent-title">Cookies</strong> May we measure visits with Google Analytics? Without your consent we set no analytics cookies. See our <a href="' + BASE + '/privacy/#cookies">cookie policy</a>.</p>'
      + '<div class="consent-btns"><button type="button" class="consent-btn" data-c="no">Essential only</button>'
      + '<button type="button" class="consent-btn" data-c="yes">Accept</button></div></div>';
    body.append(el);
  }
  if (!el.dataset.bound) {
    el.dataset.bound = '1';
    el.addEventListener('click', onClick);
    el.addEventListener('keydown', onKey);
    if (typeof window.addEventListener === 'function') window.addEventListener('resize', () => { if (banner && !banner.hidden && htmlEl() && htmlEl().style) htmlEl().style.setProperty('--consent-h', `${banner.offsetHeight}px`); });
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
  // Anonieme klikteller (geen cookies, geen IP, geen ID's; telt ook zonder toestemming).
  // Stuurt per partnerklik: site, pagina, partner, doel (host+pad van de link), bron van het bezoek, apparaattype en knoppositie.
  // De bron (bijv. "google" of "chatgpt") staat alleen tijdens dit tabblad in sessionStorage; niets wordt aan een persoon gekoppeld.
  var ktBron = (function () {
    var K = "kt_bron", eigen = location.hostname.replace(/^www\./, ""), lijst = [
      [/(^|\.)gemini\.google\./, "gemini"], [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, "chatgpt"], [/(^|\.)perplexity\.ai$/, "perplexity"],
      [/(^|\.)copilot\.microsoft\.com$/, "copilot"], [/(^|\.)claude\.ai$/, "claude"], [/(^|\.)google\./, "google"], [/(^|\.)bing\.com$/, "bing"],
      [/(^|\.)duckduckgo\.com$/, "duckduckgo"], [/(^|\.)ecosia\.org$/, "ecosia"], [/(^|\.)yahoo\./, "yahoo"], [/(^|\.)(facebook\.com|fb\.com)$/, "facebook"],
      [/(^|\.)instagram\.com$/, "instagram"], [/(^|\.)reddit\.com$/, "reddit"], [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"], [/(^|\.)tiktok\.com$/, "tiktok"],
      [/(^|\.)(linkedin\.com|lnkd\.in)$/, "linkedin"], [/(^|\.)(x\.com|twitter\.com|t\.co)$/, "x"], [/(^|\.)discord(app)?\.com$/, "discord"],
      [/(^|\.)pinterest\./, "pinterest"], [/(^|\.)whatsapp\.(com|net)$/, "whatsapp"]
    ], bron = null, opgeslagen = null;
    try { opgeslagen = sessionStorage.getItem(K); } catch (e) {}
    try {
      var utm = new URLSearchParams(location.search).get("utm_source");
      if (utm) bron = "utm-" + utm.toLowerCase().replace(/[^a-z0-9.-]/g, "").slice(0, 30);
      else if (!document.referrer) bron = opgeslagen ? null : "direct";
      else {
        var h = new URL(document.referrer).hostname.replace(/^www\./, "");
        if (h !== eigen) {
          bron = h.replace(/[^a-z0-9.-]/g, "").slice(0, 40);
          for (var i = 0; i < lijst.length; i++) if (lijst[i][0].test(h)) { bron = lijst[i][1]; break; }
        }
      }
    } catch (e) {}
    if (bron) { try { sessionStorage.setItem(K, bron); } catch (e) {} return bron; }
    return opgeslagen || "intern";
  })();
  function ktKlik(site, a, partner) {
    try {
      var doel = "";
      try {
        var u = new URL(a.href, location.href);
        // netwerk-redirects (Daisycon, Awin, TradeTracker): het echte productadres staat in een parameter
        u.searchParams.forEach(function (v) { if (/^https?:\/\//.test(v)) { try { u = new URL(v); } catch (e) {} } });
        doel = u.hostname.replace(/^www\./, "") + u.pathname;
      } catch (e) {}
      var w = window.innerWidth || 1200, grof = window.matchMedia && matchMedia("(pointer: coarse)").matches;
      var app = w < 768 ? "mobiel" : (grof && w < 1280 ? "tablet" : "desktop");
      var body = JSON.stringify({ s: site, p: location.pathname, l: partner, t: doel, b: ktBron, d: app, k: (a.dataset && (a.dataset.pos || a.dataset.cta)) || "" });
      fetch("https://klikteller.matchteller.workers.dev/", { method: "POST", body: body, keepalive: true, credentials: "omit", mode: "no-cors", headers: { "Content-Type": "text/plain" } }).catch(function () {});
    } catch (err) {}
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-consent-open], a[data-vendor], a[data-cta], a[data-quiz], [data-quiz]');
    if (!t) return;
    if (t.matches('[data-consent-open]')) { e.preventDefault(); open(true); return; }
    if (t.dataset.vendor) track('vendor_click', { vendor: t.dataset.vendor, page: location.pathname, position: t.dataset.pos || '', cta_type: t.dataset.cta || 'outbound' });
    if (t.dataset.vendor) ktKlik('srm', t, t.dataset.vendor);
    if (t.dataset.quiz === 'start' || t.dataset.cta === 'home_hero' || t.dataset.cta === 'match_teaser' || t.dataset.cta === 'nav_match') {
      if (track('quiz_start', { page: location.pathname, cta_type: t.dataset.cta || 'quiz_start' })) {
        document.dispatchEvent(new CustomEvent('sm:quiz-started'));
      }
    } else if (t.dataset.cta && (t.getAttribute('href') || '').includes(MATCH_HASH)) {
      track('match_cta', { page: location.pathname, cta_type: t.dataset.cta });
    } else if (t.dataset.cta === 'next_step') {
      track('internal_cta', { page: location.pathname, target: t.getAttribute('href') || '', cta_type: 'next_step' });
    }
  });
  // Stub: match results will dispatch sm:quiz with detail; sends quiz_complete after consent.
  document.addEventListener('sm:quiz', (e) => track('quiz_complete', {
    platform: e.detail && e.detail.platform,
    budget: e.detail && e.detail.budget,
  }));
  document.addEventListener('sm:quiz-start', (e) => track('quiz_start', { page: location.pathname, cta_type: (e.detail && e.detail.cta_type) || 'match_form' }));
}
