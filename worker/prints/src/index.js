// srm-prints: print-on-demand checkout for simracingmatch.com/prints/.
// Flow: shop page → POST /checkout (order in D1 + Mollie payment) → customer pays → Mollie webhook
// → Gelato order with our print-file URL → Gelato prints locally and ships to the customer. No manual step.
//
// GET  /print/<track>/<style>/<size>.pdf?d=&t=&c=   vector print file (PDF, 3 mm bleed) – Gelato downloads this
// POST /checkout                                    { track, style, size, driver, laptime, car, address{...}, email }
//                                                   or GoodFellas merch { product: 'gf-tee'|'gf-crew', size, address{...}, email } / { product: 'gf-case', model, ... }
// POST /mollie/webhook                              id=tr_xxx
// GET  /order/<id>                                  { status } for the thank-you page (no personal data)
// POST /withdraw                                    { site, lang, name, order, email }: withdrawal from a contract, stored + confirmed by email
// cron (every 15 min)                               retries paid orders that did not reach Gelato yet and emails that were not sent yet
//
// Secrets: MOLLIE_KEY, GELATO_KEY. Vars: GELATO_UIDS (JSON size or size:frame → productUid; framed = frame_and_poster_mounted_product_..., the poster already in the frame), GELATO_MODE ('order' | 'draft').
// Bindings: DB (D1 klikteller, tables srm_print_order + srm_print_withdrawal), MAIL (service binding to the worker mailsync, see mailsync-shop.js).
import * as PDFLib from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import TRACKS from '../../../src/data/tracks.json';
import { STYLES, SIZES, FRAMES, FORMATS, PRODUCTS, CASE_MODELS, priceFor, COUNTRIES, NEEDS_STATE, onSale, toPDF } from '../../../src/lib/poster.js';
import { GF, MERCH, MERCH_SIZES, MERCH_FILES, DRINK_UIDS } from './merch.js';
import { orderMail, withdrawMail, ownNotice, send, TERMS_VERSION } from './mail.js';
import BOLD from '../fonts/BarlowCondensed-Bold.ttf';
import MEDIUM from '../fonts/BarlowCondensed-Medium.ttf';

const SHOP = 'https://simracingmatch.com';
const ORIGINS = new Set([SHOP, 'https://www.simracingmatch.com', 'https://davidwester89-dot.github.io', GF, 'https://goodfellassimracing.nl']);
const BY_ID = Object.fromEntries(TRACKS.map((t) => [t.id, t]));

const json = (data, status = 200, origin) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json', ...(origin ? { 'access-control-allow-origin': origin, vary: 'origin' } : {}) },
});
const str = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, max);
const newId = () => [...crypto.getRandomValues(new Uint8Array(8))].map((b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');

function personal(q) {
  return { driver: str(q.driver ?? q.d, 28), laptime: str(q.laptime ?? q.t, 12), car: str(q.car ?? q.c, 4) };
}

export function printUrl(base, o) {
  const q = new URLSearchParams();
  if (o.driver) q.set('d', o.driver);
  if (o.laptime) q.set('t', o.laptime);
  if (o.car) q.set('c', o.car);
  const qs = q.toString();
  return `${base}/print/${o.track}/${o.style}/${o.size}.pdf${qs ? '?' + qs : ''}`;
}

async function printFile(url) {
  const m = url.pathname.match(/^\/print\/([a-z0-9-]+)\/([a-z]+)\/(\d+x\d+|tote|case|mug|bottle)\.pdf$/);
  if (!m || !BY_ID[m[1]] || !STYLES[m[2]] || !(SIZES[m[3]] || FORMATS[m[3]])) return new Response('Not found', { status: 404 });
  const opts = { style: m[2], size: m[3], ...personal(Object.fromEntries(url.searchParams)) };
  const bytes = await toPDF(BY_ID[m[1]], opts, { PDFLib, fontkit, fonts: { bold: new Uint8Array(BOLD), medium: new Uint8Array(MEDIUM) } });
  return new Response(bytes, { headers: { 'content-type': 'application/pdf', 'cache-control': 'public, max-age=86400', 'content-disposition': `inline; filename="${m[1]}-${m[2]}-${m[3]}.pdf"` } });
}

async function mollie(env, path, body, idem) {
  const r = await fetch('https://api.mollie.com/v2/' + path, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: 'Bearer ' + env.MOLLIE_KEY, ...(body ? { 'content-type': 'application/json' } : {}), ...(idem ? { 'idempotency-key': idem } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`mollie ${r.status} ${data.detail || ''}`);
  return data;
}

async function checkout(req, env, origin) {
  let b;
  try { b = await req.json(); } catch { return json({ error: 'bad_json' }, 400, origin); }
  if (!onSale(b.product)) return json({ error: 'not_for_sale' }, 410, origin);
  if (MERCH[b.product]) return merchCheckout(req, env, origin, b);
  const track = BY_ID[str(b.track, 40)];
  const product = PRODUCTS[b.product] ? b.product : 'poster';
  const P = PRODUCTS[product];
  const style = P.style || (STYLES[b.style] ? b.style : null);
  const size = P.size || (SIZES[b.size] ? b.size : null);
  const frame = product === 'poster' && FRAMES[b.frame] ? b.frame : 'none';
  const model = product === 'case' && CASE_MODELS[b.model] ? b.model : '';
  const addr = address(b);
  const missing = [];
  if (!track) missing.push('track');
  if (!style) missing.push('style');
  if (!size) missing.push('size');
  if (product === 'case' && !model) missing.push('model');
  missing.push(...addressMissing(addr));
  if (missing.length) return json({ error: 'missing', fields: missing }, 422, origin);
  const p = personal(b);
  const id = newId();
  const eur = priceFor(size, frame, product);
  await env.DB.prepare(`INSERT INTO srm_print_order (id, created, status, track, style, size, frame, driver, laptime, car, eur, address, email, product, model, site, lang, terms)
    VALUES (?1, ?2, 'open', ?3, ?4, ?5, ?12, ?6, ?7, ?8, ?9, ?10, ?11, ?13, ?14, ?15, ?16, ?17)`)
    .bind(id, new Date().toISOString(), track.id, style, size, p.driver, p.laptime, p.car, eur, JSON.stringify(addr), addr.email, frame, product, model, b.site === 'gf' ? 'gf' : 'srm', b.site === 'gf' && b.lang !== 'en' ? 'nl' : 'en', TERMS_VERSION).run();
  return pay(env, req, origin, id, eur, addr.email, `SimracingMatch ${product === 'poster' ? 'print' : P.label.toLowerCase()} ${track.title}${SIZES[size] ? ' ' + SIZES[size].label : ''}${frame !== 'none' ? ', ' + FRAMES[frame].label.toLowerCase() : ''}${model ? ', ' + CASE_MODELS[model] : ''} #${id}`,
    ...backUrls(b, id, track.id));
}

// Return and cancel URLs: the GoodFellas shop (NL + EN) sells the same circuit products as SimracingMatch.
function backUrls(b, id, track) {
  if (b.site !== 'gf') return [`${SHOP}/prints/thank-you/?order=${id}`, `${SHOP}/prints/${track}/`];
  const en = b.lang === 'en';
  return [`${GF}${en ? '/en/shop/thank-you.html' : '/shop/bedankt.html'}?order=${id}`, `${GF}${en ? '/en' : ''}/shop/${track}.html`];
}

async function merchCheckout(req, env, origin, b) {
  const product = b.product;
  const phone = MERCH[product].phone;
  const model = phone && CASE_MODELS[b.model] ? b.model : '';
  const one = MERCH[product].one;
  const size = phone ? 'case' : one || (MERCH_SIZES.includes(b.size) ? b.size : null);
  const addr = address(b);
  const missing = [...(phone ? (model ? [] : ['model']) : size ? [] : ['size']), ...addressMissing(addr)];
  if (missing.length) return json({ error: 'missing', fields: missing }, 422, origin);
  const id = newId();
  const eur = MERCH[product].eur;
  await env.DB.prepare(`INSERT INTO srm_print_order (id, created, status, track, style, size, frame, eur, address, email, product, model, site, lang, terms)
    VALUES (?1, ?2, 'open', 'goodfellas', 'black', ?3, 'none', ?4, ?5, ?6, ?7, ?8, 'gf', ?9, ?10)`)
    .bind(id, new Date().toISOString(), size, eur, JSON.stringify(addr), addr.email, product, model, b.lang === 'en' ? 'en' : 'nl', TERMS_VERSION).run();
  return pay(env, req, origin, id, eur, addr.email, `${MERCH[product].label}${phone ? ' ' + CASE_MODELS[model] : one ? '' : ' ' + size} #${id}`, b.lang === 'en' ? `${GF}/en/merch-thank-you.html?order=${id}` : `${GF}/merch-bedankt.html?order=${id}`, b.lang === 'en' ? `${GF}/en/merch.html` : `${GF}/merch.html`);
}

function address(b) {
  const a = b.address || {};
  return {
    firstName: str(a.firstName, 40), lastName: str(a.lastName, 40), addressLine1: str(a.addressLine1, 80), addressLine2: str(a.addressLine2, 80),
    postCode: str(a.postCode, 12), city: str(a.city, 50), state: str(a.state, 30).toUpperCase(), country: str(a.country, 2).toUpperCase(),
    email: str(b.email, 120).toLowerCase(),
  };
}

function addressMissing(addr) {
  const missing = [];
  for (const k of ['firstName', 'lastName', 'addressLine1', 'postCode', 'city']) if (!addr[k]) missing.push(k);
  if (!COUNTRIES[addr.country]) missing.push('country');
  if (NEEDS_STATE.has(addr.country) && !addr.state) missing.push('state');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(addr.email)) missing.push('email');
  return missing;
}

async function pay(env, req, origin, id, eur, email, description, redirectUrl, cancelUrl) {
  const self = new URL(req.url).origin;
  const p = await mollie(env, 'payments', {
    amount: { currency: 'EUR', value: eur.toFixed(2) },
    description, redirectUrl, cancelUrl,
    webhookUrl: `${self}/mollie/webhook`,
    metadata: { order: id },
    billingEmail: email,
  }, id);
  await env.DB.prepare(`UPDATE srm_print_order SET mollie_id = ?2 WHERE id = ?1`).bind(id, p.id).run();
  return json({ id, url: p._links.checkout.href }, 200, origin);
}

async function sendToGelato(env, o, self) {
  if (!env.GELATO_KEY) return { ok: false, reason: 'no_key' };
  const uids = JSON.parse(env.GELATO_UIDS || '{}');
  const merch = MERCH[o.product];
  const key = merch ? (merch.phone ? `case:${o.model}` : o.product) : o.product === 'case' ? `case:${o.model}` : o.product === 'tote' ? 'tote' : o.frame && o.frame !== 'none' ? `${o.size}:${o.frame}` : o.size;
  const productUid = merch && !merch.phone ? merch.uid(o.size) : DRINK_UIDS[o.product] || uids[key];
  if (!productUid) return { ok: false, reason: 'no_uid ' + key };
  const files = merch
    ? (merch.phone ? [{ type: 'default', url: MERCH_FILES.case }] : merch.one ? [{ type: 'default', url: MERCH_FILES[merch.one] }] : [{ type: 'default', url: MERCH_FILES.front }, { type: 'back', url: MERCH_FILES.back }])
    : [{ type: 'default', url: printUrl(self, o) }];
  const addr = JSON.parse(o.address);
  const body = {
    orderType: env.GELATO_MODE === 'order' ? 'order' : 'draft',
    orderReferenceId: o.id,
    customerReferenceId: o.email,
    currency: 'EUR',
    items: [{ itemReferenceId: o.id + '-1', productUid, quantity: 1, files }],
    shippingAddress: {
      firstName: addr.firstName, lastName: addr.lastName, addressLine1: addr.addressLine1, addressLine2: addr.addressLine2 || undefined,
      city: addr.city, postCode: addr.postCode, state: addr.state || undefined, country: addr.country, email: addr.email,
    },
  };
  const r = await fetch('https://order.gelatoapis.com/v4/orders', { method: 'POST', headers: { 'x-api-key': env.GELATO_KEY, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) return { ok: false, reason: `gelato ${r.status} ${String(data.message || '').slice(0, 200)}` };
  return { ok: true, gelatoId: data.id };
}

// Moves a paid order to Gelato exactly once (status guard 'paid' → 'sending').
async function fulfil(env, id, self) {
  const lock = await env.DB.prepare(`UPDATE srm_print_order SET status = 'sending' WHERE id = ?1 AND status = 'paid'`).bind(id).run();
  if (!lock.meta.changes) return;
  const o = await env.DB.prepare(`SELECT * FROM srm_print_order WHERE id = ?1`).bind(id).first();
  let res;
  try { res = await sendToGelato(env, o, self); } catch (e) { res = { ok: false, reason: String(e.message || e).slice(0, 200) }; }
  if (res.ok) {
    await env.DB.prepare(`UPDATE srm_print_order SET status = 'sent', gelato_id = ?2, sent = ?3, error = NULL WHERE id = ?1`).bind(id, res.gelatoId, new Date().toISOString()).run();
  } else {
    await env.DB.prepare(`UPDATE srm_print_order SET status = 'paid', error = ?2, tries = COALESCE(tries, 0) + 1 WHERE id = ?1`).bind(id, res.reason).run();
  }
}

// Emails: claim first (webhook and cron can run at the same time), give the claim back when sending fails. At most 40 tries (about 10 hours).
const titleOf = (o) => (BY_ID[o.track] ? BY_ID[o.track].title : '');
async function mailOnce(env, table, x, mails) {
  const slot = await env.DB.prepare(`UPDATE ${table} SET mailed = ?2, mail_tries = COALESCE(mail_tries, 0) + 1 WHERE id = ?1 AND mailed IS NULL`).bind(x.id, new Date().toISOString()).run();
  if (!slot.meta.changes) return;
  try { await send(env, mails[0]); } catch (e) {
    console.error(e);
    await env.DB.prepare(`UPDATE ${table} SET mailed = NULL WHERE id = ?1`).bind(x.id).run();
    return;
  }
  try { await send(env, mails[1]); } catch (e) { console.error(e); } // our own notice; the customer already has the email
}
async function mailOrder(env, id) {
  const o = await env.DB.prepare(`SELECT * FROM srm_print_order WHERE id = ?1 AND paid IS NOT NULL AND mailed IS NULL`).bind(id).first();
  if (o) await mailOnce(env, 'srm_print_order', o, [orderMail(o, titleOf(o)), ownNotice('sale', o, titleOf(o))]);
}
async function mailWithdrawal(env, id) {
  const x = await env.DB.prepare(`SELECT * FROM srm_print_withdrawal WHERE id = ?1 AND mailed IS NULL`).bind(id).first();
  if (x) await mailOnce(env, 'srm_print_withdrawal', x, [withdrawMail(x), ownNotice('withdrawal', x)]);
}

// Withdrawal function. We never check the order here: every notice counts, and the answer must not reveal whether an order exists.
async function withdraw(req, env, origin, ctx) {
  let b;
  try { b = await req.json(); } catch { return json({ error: 'bad_json' }, 400, origin); }
  const name = str(b.name, 80), order = str(b.order, 100), email = str(b.email, 120).toLowerCase(), now = new Date().toISOString();
  if (b.website) return json({ at: now }, 200, origin); // honeypot
  const fields = [!name && 'name', !order && 'order', !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) && 'email'].filter(Boolean);
  if (fields.length) return json({ error: 'missing', fields }, 422, origin);
  // The same notice again within a day: answer with the first one. That also stops the form from being used to flood an inbox.
  const day = new Date(Date.now() - 864e5).toISOString();
  const same = await env.DB.prepare(`SELECT created FROM srm_print_withdrawal WHERE email = ?1 AND order_ref = ?2 AND created > ?3`).bind(email, order, day).first();
  if (same) return json({ at: same.created }, 200, origin);
  const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM srm_print_withdrawal WHERE email = ?1 AND created > ?2`).bind(email, day).first();
  if (n && n.n >= 5) return json({ error: 'limit' }, 429, origin);
  const id = newId();
  await env.DB.prepare(`INSERT INTO srm_print_withdrawal (id, created, site, lang, name, order_ref, email) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`)
    .bind(id, now, b.site === 'gf' ? 'gf' : 'srm', b.lang === 'nl' ? 'nl' : 'en', name, order, email).run();
  ctx.waitUntil(mailWithdrawal(env, id).catch((e) => console.error(e))); // the cron tries again
  return json({ at: now }, 200, origin);
}

async function webhook(req, env, ctx) {
  const form = await req.formData().catch(() => null);
  const pid = form && String(form.get('id') || '');
  if (!/^tr_[A-Za-z0-9]+$/.test(pid)) return new Response('ok');
  const p = await mollie(env, 'payments/' + pid);
  const id = p.metadata && p.metadata.order;
  const o = id && await env.DB.prepare(`SELECT id, status, eur, mollie_id FROM srm_print_order WHERE id = ?1`).bind(id).first();
  if (!o || o.mollie_id !== pid) return new Response('ok');
  if (p.status === 'paid' && Number(p.amount.value) === Number(o.eur)) {
    await env.DB.prepare(`UPDATE srm_print_order SET status = 'paid', paid = ?2 WHERE id = ?1 AND status = 'open'`).bind(id, p.paidAt || new Date().toISOString()).run();
    await fulfil(env, id, new URL(req.url).origin);
    ctx.waitUntil(mailOrder(env, id).catch((e) => console.error(e))); // the cron tries again
  } else if (['canceled', 'expired', 'failed'].includes(p.status)) {
    await env.DB.prepare(`UPDATE srm_print_order SET status = ?2 WHERE id = ?1 AND status = 'open'`).bind(id, p.status).run();
  }
  return new Response('ok');
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const origin = ORIGINS.has(req.headers.get('origin')) ? req.headers.get('origin') : null;
    try {
      if (req.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: { 'access-control-allow-origin': origin || SHOP, 'access-control-allow-methods': 'POST, GET', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', vary: 'origin' } });
      }
      if (req.method === 'GET' && url.pathname.startsWith('/print/')) return await printFile(url);
      if (req.method === 'POST' && url.pathname === '/checkout') {
        if (!origin) return json({ error: 'origin' }, 403);
        return await checkout(req, env, origin);
      }
      if (req.method === 'POST' && url.pathname === '/withdraw') {
        if (!origin) return json({ error: 'origin' }, 403);
        return await withdraw(req, env, origin, ctx);
      }
      if (req.method === 'POST' && url.pathname === '/mollie/webhook') return await webhook(req, env, ctx);
      // Setup helper: lists Gelato poster products (portrait) so GELATO_UIDS can be filled. Catalog data only, no secrets.
      if (req.method === 'GET' && url.pathname === '/gelato/posters') {
        if (!env.GELATO_KEY) return json({ error: 'no_key' }, 503);
        const out = [];
        for (let offset = 0; offset < 1000; offset += 100) {
          const r = await fetch('https://product.gelatoapis.com/v3/catalogs/posters/products:search', {
            method: 'POST', headers: { 'x-api-key': env.GELATO_KEY, 'content-type': 'application/json' },
            body: JSON.stringify({ attributeFilters: { Orientation: ['ver'] }, limit: 100, offset }),
          });
          if (!r.ok) return json({ error: 'gelato', status: r.status }, 502);
          const d = await r.json();
          for (const p of d.products || []) out.push({ uid: p.productUid, format: p.attributes && p.attributes.PaperFormat, paper: p.attributes && p.attributes.PaperType });
          if (!d.products || d.products.length < 100) break;
        }
        return json({ count: out.length, products: out.filter((p) => /300X400|500X700|700X1000|30X40|50X70|70X100/i.test(p.format || '')) });
      }
      // Setup helpers (catalog data only, no secrets): list catalogs, search a catalog, look up a product price.
      if (req.method === 'GET' && url.pathname.startsWith('/gelato/') && url.pathname !== '/gelato/posters') {
        if (!env.GELATO_KEY) return json({ error: 'no_key' }, 503);
        const h = { 'x-api-key': env.GELATO_KEY, 'content-type': 'application/json' };
        const parts = url.pathname.split('/').filter(Boolean);
        if (parts[1] === 'catalogs') {
          const r = await fetch('https://product.gelatoapis.com/v3/catalogs' + (parts[2] && /^[a-z0-9-]+$/.test(parts[2]) ? '/' + parts[2] : ''), { headers: h });
          return json(await r.json(), r.status);
        }
        if (parts[1] === 'catalog' && /^[a-z0-9-]+$/.test(parts[2] || '')) {
          const q = new RegExp(url.searchParams.get('q') || '.', 'i');
          const out = [];
          for (let offset = 0; offset < 3000; offset += 100) {
            const r = await fetch(`https://product.gelatoapis.com/v3/catalogs/${parts[2]}/products:search`, { method: 'POST', headers: h, body: JSON.stringify({ limit: 100, offset, ...(url.searchParams.get('f') ? { attributeFilters: JSON.parse(url.searchParams.get('f')) } : {}) }) });
            if (!r.ok) return json({ error: 'gelato', status: r.status }, 502);
            const d = await r.json();
            for (const p of d.products || []) if (q.test(p.productUid)) out.push(p.productUid);
            if (!d.products || d.products.length < 100) break;
          }
          return json({ count: out.length, products: out.slice(0, 300) });
        }
        if (parts[1] === 'price' && parts[2]) {
          const country = /^[A-Z]{2}$/.test(url.searchParams.get('country') || '') ? url.searchParams.get('country') : 'NL';
          const r = await fetch(`https://product.gelatoapis.com/v3/products/${encodeURIComponent(parts[2])}/prices?country=${country}&currency=EUR`, { headers: h });
          return json(await r.json(), r.status);
        }
        if (parts[1] === 'template' && /^[0-9a-f-]{36}$/.test(parts[2] || '')) {
          const r = await fetch(`https://ecommerce.gelatoapis.com/v1/templates/${parts[2]}`, { headers: h });
          return json(await r.json(), r.status);
        }
        if (parts[1] === 'product' && parts[2]) {
          const r = await fetch(`https://product.gelatoapis.com/v3/products/${encodeURIComponent(parts[2])}`, { headers: h });
          return json(await r.json(), r.status);
        }
        if (parts[1] === 'quote' && parts[2]) {
          const country = /^[A-Z]{2}$/.test(url.searchParams.get('country') || '') ? url.searchParams.get('country') : 'NL';
          const r = await fetch('https://order.gelatoapis.com/v4/orders:quote', { method: 'POST', headers: h, body: JSON.stringify({
            orderReferenceId: 'quote', customerReferenceId: 'quote', currency: 'EUR', allowMultipleQuotes: false,
            recipient: { country, firstName: 'A', lastName: 'B', addressLine1: 'Street 1', city: 'City', postCode: '1000', email: 'quote@example.com' },
            products: [{ itemReferenceId: 'q1', productUid: parts[2], quantity: 1, files: [{ type: 'default', url: 'https://srm-prints.matchteller.workers.dev/print/zandvoort/night/50x70.pdf' }] }],
          }) });
          const d = await r.json();
          const q = (d.quotes || []).map((x) => ({ products: (x.products || []).map((p) => p.price), ship: (x.shipmentMethods || []).map((m) => [m.name, m.price, m.minDeliveryDays, m.maxDeliveryDays]) }));
          return json(r.ok ? q : d, r.status);
        }
        return json({ error: 'route' }, 404);
      }
      const m = url.pathname.match(/^\/order\/([a-z0-9]{8})$/);
      if (req.method === 'GET' && m) {
        const o = await env.DB.prepare(`SELECT status FROM srm_print_order WHERE id = ?1`).bind(m[1]).first();
        const status = !o ? 'unknown' : ['paid', 'sending', 'sent'].includes(o.status) ? 'paid' : o.status;
        return json({ status }, 200, origin || SHOP);
      }
      return new Response('Not found', { status: 404 });
    } catch (e) {
      console.error(e);
      return json({ error: 'server' }, 500, origin);
    }
  },
  async scheduled(_ev, env) {
    const { results } = await env.DB.prepare(`SELECT id FROM srm_print_order WHERE status = 'paid' AND COALESCE(tries, 0) < 20 LIMIT 10`).all();
    for (const r of results) await fulfil(env, r.id, env.SELF_URL || 'https://srm-prints.matchteller.workers.dev');
    // terms IS NOT NULL: only orders placed since the order email exists (28-12-2026).
    const orders = await env.DB.prepare(`SELECT id FROM srm_print_order WHERE terms IS NOT NULL AND paid IS NOT NULL AND mailed IS NULL AND COALESCE(mail_tries, 0) < 40 LIMIT 10`).all();
    for (const r of orders.results) await mailOrder(env, r.id);
    const back = await env.DB.prepare(`SELECT id FROM srm_print_withdrawal WHERE mailed IS NULL AND COALESCE(mail_tries, 0) < 40 LIMIT 10`).all();
    for (const r of back.results) await mailWithdrawal(env, r.id);
    // Privacy policy: orders that were never paid go within 3 months.
    await env.DB.prepare(`DELETE FROM srm_print_order WHERE status IN ('open', 'canceled', 'expired', 'failed') AND paid IS NULL AND created < ?1`).bind(new Date(Date.now() - 80 * 864e5).toISOString()).run();
  },
};
