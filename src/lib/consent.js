// Toestemming voor statistieken (Google Analytics 4). Pure logica, getest in test/consent-key.test.js.
// - Zonder Accept wordt gtag.js nooit geladen (geen verzoek naar Google).
// - De keuze staat 12 maanden in localStorage (sleutel srm-consent) én een first-party cookie, vorm {v, choice, date}.
// - Lees uit de ander als er één ontbreekt. Versie 2: een opgeslagen v1 telt niet, dan vragen we opnieuw.
// - Consent Mode v2: default denied. analytics_storage wordt granted pas na Accept, daarna pas gtag.js.
// - Essential only: status 'denied', _ga-cookies wissen en Analytics stoppen.

export const CONSENT_KEY = 'srm-consent';
export const CONSENT_COOKIE = CONSENT_KEY;
export const CONSENT_VERSION = 2;
export const MAX_AGE_DAYS = 365;
export const GA_ID_RE = /^G-[A-Z0-9]{4,20}$/;

function safeGet(storage) {
  try { return storage.getItem(CONSENT_KEY); } catch { return null; }
}

function safeSet(storage, raw) {
  try { storage.setItem(CONSENT_KEY, raw); } catch { /* opslag geblokkeerd */ }
}

/** Geldige keuze of null (ontbreekt, verkeerde versie, of ouder dan 12 maanden). */
export function parseConsent(raw, now = new Date()) {
  if (!raw) return null;
  let c;
  try { c = JSON.parse(raw); } catch { return null; }
  if (!c || c.v !== CONSENT_VERSION || (c.choice !== 'granted' && c.choice !== 'denied')) return null;
  const t = Date.parse(c.date);
  if (!Number.isFinite(t) || now.getTime() - t > MAX_AGE_DAYS * 864e5 || t - now.getTime() > 864e5) return null;
  return c;
}

export function readConsentCookie(cookieStr) {
  for (const part of String(cookieStr || '').split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    if (part.slice(0, i).trim() !== CONSENT_COOKIE) continue;
    try { return decodeURIComponent(part.slice(i + 1).trim()); } catch { return null; }
  }
  return null;
}

/** First-party cookie: SameSite=Lax, Secure, Path=/, Max-Age=365 dagen. */
export function writeConsentCookie(doc, raw) {
  if (!doc) return;
  const value = `${CONSENT_COOKIE}=${encodeURIComponent(raw)}; Max-Age=${MAX_AGE_DAYS * 86400}; Path=/; SameSite=Lax; Secure`;
  try { doc.cookie = value; } catch { /* cookie geblokkeerd */ }
}

function newer(a, b) {
  if (!a) return b || null;
  if (!b) return a;
  return Date.parse(a.date) >= Date.parse(b.date) ? a : b;
}

function sameChoice(a, b) {
  return !!a && !!b && a.v === b.v && a.choice === b.choice && a.date === b.date;
}

/**
 * Lees de keuze uit localStorage of, als die ontbreekt, uit de cookie (en omgekeerd).
 * Een geldige keuze wordt naar de lege opslag gekopieerd.
 */
export function readConsent(storage, now = new Date(), doc = null) {
  const fromLs = parseConsent(safeGet(storage), now);
  const fromCk = doc ? parseConsent(readConsentCookie(doc.cookie), now) : null;
  const chosen = newer(fromLs, fromCk);
  if (!chosen) return null;
  const raw = JSON.stringify(chosen);
  if (doc && !sameChoice(fromLs, chosen)) safeSet(storage, raw);
  if (doc && !sameChoice(fromCk, chosen)) writeConsentCookie(doc, raw);
  return chosen;
}

export function saveConsent(storage, choice, now = new Date(), doc = null) {
  const c = { v: CONSENT_VERSION, choice, date: now.toISOString() };
  const raw = JSON.stringify(c);
  safeSet(storage, raw);
  if (doc) writeConsentCookie(doc, raw);
  return c;
}

/** Wis alle Google Analytics-cookies (_ga, _ga_<id>, _gid, _gat*) op dit domein en het hoofddomein. */
export function clearGaCookies(doc, hostname) {
  const names = String(doc.cookie || '').split(';').map((s) => s.split('=')[0].trim()).filter((n) => /^_g(a|id|at)/.test(n));
  const parts = hostname.split('.');
  const domains = ['', hostname];
  for (let i = 1; i < parts.length - 1; i++) domains.push(parts.slice(i).join('.'));
  for (const n of names) {
    for (const d of domains) {
      doc.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=.${d}` : ''}`;
    }
  }
  return names;
}

/** URL zonder querystring en hash: tools zetten invoer (zoals omzet) in de adresbalk; die gaat nooit naar Google. */
export function cleanUrl(href) {
  if (!href) return '';
  try { const u = new URL(href); return u.origin + u.pathname; } catch { return ''; }
}

/** Alleen korte, niet-persoonlijke waarden in events: strings (max 100 tekens), geen getallen of invoer. */
export function cleanParams(params = {}) {
  const out = {};
  for (const [k, v] of Object.entries(params)) if (typeof v === 'string' && v) out[k] = v.slice(0, 100);
  return out;
}

/** Teamverkeer markeren: ?intern=1 zet de vlag, ?intern=0 wist hem. Functionele vlag in localStorage, gaat niet naar Google. */
export const INTERN_KEY = 'bm_intern';

export function syncInternFlag(storage, href) {
  let v = null;
  try { v = new URL(href).searchParams.get('intern'); } catch { return; }
  try {
    if (v === '1') storage.setItem(INTERN_KEY, '1');
    else if (v === '0') storage.removeItem(INTERN_KEY);
  } catch { /* opslag geblokkeerd: geen markering */ }
}

export function isInternal(storage) {
  try { return storage.getItem(INTERN_KEY) === '1'; } catch { return false; }
}

/**
 * Toestemmingsbeheer. Afhankelijkheden worden meegegeven zodat het testbaar is zonder browser.
 * @param {{gaId:string, storage:Storage, doc:Document, win:object, hostname:string, load:(src:string)=>void, now?:()=>Date}} o
 */
export function createConsent({ gaId, storage, doc, win, hostname, load, now = () => new Date() }) {
  const enabled = GA_ID_RE.test(gaId || '');
  let loaded = false;
  let active = false;
  syncInternFlag(storage, win.location && win.location.href);

  function gtag() { (win.dataLayer = win.dataLayer || []).push(arguments); }

  function hasConsentDefault() {
    return (win.dataLayer || []).some((a) => a && a[0] === 'consent' && a[1] === 'default');
  }

  function start() {
    if (!enabled) return;
    win[`ga-disable-${gaId}`] = false;
    active = true;
    if (loaded) { gtag('consent', 'update', { analytics_storage: 'granted' }); return; }
    loaded = true;
    if (typeof win.gtag !== 'function') win.gtag = gtag;
    // Default stays denied. The layout head stub sets it; this is only the fallback when that stub did not run.
    if (!hasConsentDefault()) {
      gtag('consent', 'default', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      });
    }
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('set', 'ads_data_redaction', true);
    gtag('set', 'url_passthrough', false);
    gtag('js', now());
    // Schone URL voor alle hits (ook latere events), nooit de invoer uit de querystring.
    const page = { page_location: cleanUrl(win.location && win.location.href), page_referrer: cleanUrl(doc.referrer) };
    gtag('set', page);
    gtag('config', gaId, {
      ...page,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: MAX_AGE_DAYS * 86400,
      cookie_flags: 'SameSite=Lax;Secure',
      ...(isInternal(storage) ? { traffic_type: 'internal' } : {}),
    });
    load(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`);
  }

  function stop() {
    active = false;
    if (enabled) win[`ga-disable-${gaId}`] = true;
    if (loaded) gtag('consent', 'update', { analytics_storage: 'denied' });
    clearGaCookies(doc, hostname);
  }

  return {
    enabled,
    get loaded() { return loaded; },
    get active() { return active; },
    /** Keuze van de bezoeker: 'granted', 'denied' of null (nog niet gekozen / verlopen). */
    choice() { return enabled ? (readConsent(storage, now(), doc)?.choice ?? null) : null; },
    /** Bij het laden van een pagina: alleen starten als er een geldige toestemming is. True = melding tonen. */
    init() {
      if (!enabled) return false;
      const c = this.choice();
      if (c === 'granted') start();
      else clearGaCookies(doc, hostname);
      return c === null;
    },
    accept() { if (!enabled) return; saveConsent(storage, 'granted', now(), doc); start(); },
    reject() { if (!enabled) return; saveConsent(storage, 'denied', now(), doc); stop(); },
    /** Event naar GA, alleen na toestemming. */
    track(name, params) {
      if (!active) return false;
      gtag('event', name, cleanParams(params));
      return true;
    },
  };
}
