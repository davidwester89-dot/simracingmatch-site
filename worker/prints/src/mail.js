// Order emails of the shop: order confirmation (art. 6:230v(7) BW: order + terms on a durable medium), confirmation of a withdrawal
// (art. 6:230oa(4) BW: content, date and time) and a short notice for ourselves. The worker mailsync owns the mailboxes and sends them
// (service binding MAIL → mailsync-shop.js). Sender: GoodFellas orders info@goodfellassimracing.nl, SimracingMatch orders partners@matchcheck.nl.
import { SIZES, STYLES, FRAMES, PRODUCTS, CASE_MODELS, COUNTRIES } from '../../../src/lib/poster.js';
import { TERMS_PDF, TERMS_URL, TERMS_VERSION, WITHDRAW_URL, SHOP_MAIL, YOUR_EUROPE } from '../../../src/shop-terms.mjs';
import { MERCH } from './merch.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const langOf = (o) => (o.lang === 'nl' ? 'nl' : 'en');
export const siteOf = (o) => (o.site === 'gf' ? 'gf' : 'srm');
const SHOPS = { gf: { name: 'GoodFellas shop', color: '#c2410c' }, srm: { name: 'SimracingMatch shop', color: '#c2410c' } };
const eur = (n, nl) => (nl ? '€ ' + Number(n).toFixed(2).replace('.', ',') : '€' + Number(n).toFixed(2));
const when = (iso, nl) => new Date(iso).toLocaleString(nl ? 'nl-NL' : 'en-GB', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Amsterdam' }) + (nl ? '' : ' (Dutch time)');
const NL = {
  products: { poster: 'poster', mug: 'mok', bottle: 'drinkfles', tote: 'tas', case: 'telefoonhoesje' }, frames: { black: 'zwarte lijst', white: 'witte lijst', oak: 'blank houten lijst' },
  merch: { 'gf-tee': 'GoodFellas oversized T-shirt', 'gf-crew': 'GoodFellas crewneck sweater', 'gf-case': 'GoodFellas telefoonhoesje', 'gf-mug': 'GoodFellas mok', 'gf-bottle': 'GoodFellas drinkfles' },
};
export const isPersonal = (o) => Boolean(o.driver || o.laptime || o.car);

export function productLine(o, title) {
  const nl = langOf(o) === 'nl', m = MERCH[o.product];
  if (m) return [nl ? NL.merch[o.product] : m.label, m.phone ? CASE_MODELS[o.model] : m.one ? '' : `${nl ? 'maat' : 'size'} ${o.size}`].filter(Boolean).join(', ');
  const p = PRODUCTS[o.product] ? o.product : 'poster';
  return [`${title} ${nl ? NL.products[p] : PRODUCTS[p].label.toLowerCase()}`, p === 'poster' && SIZES[o.size] && SIZES[o.size].label, p !== 'tote' && STYLES[o.style] && STYLES[o.style].label,
    p === 'poster' && o.frame && o.frame !== 'none' && (nl ? NL.frames[o.frame] : FRAMES[o.frame].label.toLowerCase()), CASE_MODELS[o.model]].filter(Boolean).join(', ');
}

const F = 'font-family:Arial,Helvetica,sans-serif';
const p = (html) => `<p style="margin:0 0 14px 0">${html}</p>`;
const h = (t) => `<p style="margin:22px 0 6px 0;font-size:16px;font-weight:bold">${esc(t)}</p>`;
const a = (url, t) => `<a href="${esc(url)}" style="color:#1a1a1a;text-decoration:underline">${esc(t)}</a>`;
const table = (rows) => `<table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 20px 0;border:1px solid #dddddd;border-collapse:separate;border-radius:10px">${rows.map(([k, v], i) => { const l = i < rows.length - 1 ? 'border-bottom:1px solid #e8e8e8' : ''; return `<tr><td valign="top" width="150" style="${F};font-size:13px;line-height:20px;color:#666666;padding:10px 10px 10px 16px;${l}">${esc(k)}</td><td valign="top" style="${F};font-size:14px;line-height:20px;color:#1a1a1a;font-weight:bold;padding:10px 16px 10px 0;${l}">${esc(v)}</td></tr>`; }).join('')}</table>`;
const button = (site, url, t) => `<table cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px 0"><tr><td bgcolor="${SHOPS[site].color}" style="background:${SHOPS[site].color};border-radius:8px;padding:12px 20px"><a href="${esc(url)}" style="${F};font-size:14px;font-weight:bold;color:#ffffff;text-decoration:none">${esc(t)}</a></td></tr></table>`;
const frame = (site, lang, body) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;padding:0;background:#ffffff"><div style="${F};font-size:14px;line-height:22px;color:#1a1a1a;max-width:560px">${body}<p style="margin:22px 0 4px 0"><strong>${esc(SHOPS[site].name)}</strong></p><p style="margin:0 0 16px 0;font-size:13px;color:#666666">${lang === 'nl' ? 'Verkoper: Matchcheck, handelend onder de naam SimracingMatch. KvK 42213411.' : 'Seller: Matchcheck, trading as SimracingMatch. Chamber of Commerce (KvK) 42213411.'} ${a('mailto:' + SHOP_MAIL, SHOP_MAIL)}</p></div></body></html>`;

export function orderMail(o, title) {
  const lang = langOf(o), nl = lang === 'nl', site = siteOf(o), adr = JSON.parse(o.address), own = [o.driver, o.laptime, o.car].filter(Boolean).join(', ');
  const land = nl ? new Intl.DisplayNames(['nl'], { type: 'region' }).of(adr.country) : COUNTRIES[adr.country];
  const rows = [
    [nl ? 'Bestelnummer' : 'Order number', o.id], [nl ? 'Product' : 'Product', productLine(o, title)],
    ...(own ? [[nl ? 'Jouw tekst' : 'Your text', own]] : []),
    [nl ? 'Totaalprijs' : 'Total price', `${eur(o.eur, nl)} ${nl ? 'inclusief btw en verzending' : 'including VAT and shipping'}`],
    [nl ? 'Betaald op' : 'Paid on', when(o.paid || o.created, nl)],
    [nl ? 'Bezorgadres' : 'Delivery address', [`${adr.firstName} ${adr.lastName}`, adr.addressLine1, adr.addressLine2, `${adr.postCode} ${adr.city}`, adr.state, land].filter(Boolean).join(', ')],
  ];
  const w = `${WITHDRAW_URL[site][lang]}?order=${o.id}`;
  const body = nl
    ? p(`Hallo ${esc(adr.firstName)},`) + p('Bedankt voor je bestelling. Je betaling is binnen en je bestelling gaat naar de drukker.') + table(rows)
      + p('Drukken duurt meestal 2 tot 4 werkdagen. De meeste bestellingen zijn binnen 1 tot 2 weken bij je, en uiterlijk 30 dagen na vandaag. Je krijgt een mail met track-and-trace zodra je pakket onderweg is.')
      + h('Terugsturen')
      + (isPersonal(o) ? p('Je bestelling is met jouw eigen tekst voor jou gemaakt. Daarom kun je hem niet herroepen (artikel 6:230p, onder f, BW). Is er iets mis mee, dan lossen we dat natuurlijk wel op.')
        : p('Je mag je bestelling tot 14 dagen na ontvangst herroepen, zonder reden. Dat doe je met de knop hieronder, met een mail aan ons of met het formulier in de bijlage. Stuur het product daarna binnen 14 dagen terug. Dat betaal je zelf, de hele prijs krijg je terug.') + button(site, w, 'Hier de overeenkomst herroepen'))
      + h('Je wettelijke garantie') + p(`Is je bestelling beschadigd, verkeerd gedrukt of te snel kapot? Mail een foto naar ${a('mailto:' + SHOP_MAIL, SHOP_MAIL)}. We sturen kosteloos een nieuw exemplaar, of je krijgt je geld terug. In de EU heb je minstens 2 jaar wettelijke garantie. ${a(YOUR_EUROPE.nl, 'Meer over de wettelijke garantie op Your Europe')}.`)
      + p('Onze verkoopvoorwaarden en het modelformulier voor herroeping zitten als pdf bij deze mail. Bewaar ze.')
    : p(`Hello ${esc(adr.firstName)},`) + p('Thank you for your order. We received your payment and your order is on its way to the printer.') + table(rows)
      + p('Printing usually takes 2 to 4 working days. Most orders arrive within 1 to 2 weeks and at the latest 30 days from today. You get a tracking link by email as soon as your parcel ships.')
      + h('Returns')
      + (isPersonal(o) ? p('Your order carries your own text and is made just for you. That is why you cannot withdraw from it (article 16(c) of EU Directive 2011/83). If something is wrong with it, we will of course put it right.')
        : p('You can withdraw from your order until 14 days after you receive it, without giving a reason. Use the button below, send us an email or use the form in the attachment. Then send the item back within 14 days. You pay the return shipping and we refund the full price.') + button(site, w, 'Withdraw from contract here'))
      + h('Your legal guarantee') + p(`Is your order damaged, misprinted or does it break too soon? Email a photo to ${a('mailto:' + SHOP_MAIL, SHOP_MAIL)}. We send a new one at no cost, or refund you. In the EU your legal guarantee lasts at least 2 years. ${a(YOUR_EUROPE.en, 'More about the legal guarantee on Your Europe')}.`)
      + p('Our shop terms and the model withdrawal form are attached to this email as a PDF. Please keep them.');
  return { van: site, lang, aan: o.email, onderwerp: nl ? `Je bestelling ${o.id} is binnen` : `Your order ${o.id} is confirmed`, html: frame(site, lang, body), voorwaarden: true };
}

export function withdrawMail(x) {
  const lang = langOf(x), nl = lang === 'nl', site = siteOf(x), at = when(x.created, nl);
  const rows = nl
    ? [['Ontvangen op', at], ['Naam', x.name], ['Bestelling', x.order_ref], ['E-mailadres', x.email], ['Je melding', 'Ik herroep de overeenkomst voor deze bestelling.']]
    : [['Received on', at], ['Name', x.name], ['Order', x.order_ref], ['Email address', x.email], ['Your notice', 'I withdraw from the contract for this order.']];
  const body = nl
    ? p(`Hallo ${esc(x.name)},`) + p('We hebben je herroeping ontvangen. Bewaar deze mail als bewijs.') + table(rows)
      + h('Zo gaat het verder') + p(`Heb je het product al? Stuur het binnen 14 dagen terug naar het adres bij punt 1 van onze ${a(TERMS_URL.nl + '#s1', 'verkoopvoorwaarden')} en doe je bestelnummer erbij. De kosten van het terugsturen betaal je zelf. Mail ons het verzendbewijs, dan kunnen we sneller terugbetalen.`)
      + p('Je krijgt de hele prijs terug via de betaalmethode waarmee je hebt betaald, binnen 14 dagen na je melding. We mogen wachten tot we het product of je verzendbewijs hebben.')
      + p('Staat er een naam, rondetijd of startnummer op je product? Dan is het speciaal voor jou gemaakt en geldt het herroepingsrecht niet. We mailen je dan binnen 3 werkdagen.')
    : p(`Hello ${esc(x.name)},`) + p('We received your withdrawal. Keep this email as proof.') + table(rows)
      + h('What happens next') + p(`Do you already have the item? Send it back within 14 days to the address in section 1 of our ${a(TERMS_URL.en + '#s1', 'shop terms')} and include your order number. You pay the return shipping. Email us your proof of postage and we can refund you sooner.`)
      + p('We refund the full price to the payment method you used, within 14 days after your notice. We may wait until we have the item or your proof of postage.')
      + p('Does the item carry a name, lap time or car number? Then it was made just for you and the right of withdrawal does not apply. In that case we email you within 3 working days.');
  return { van: site, lang, aan: x.email, onderwerp: nl ? 'We hebben je herroeping ontvangen' : 'We received your withdrawal', html: frame(site, lang, body) };
}

// Notice for our own mailbox (always Dutch). aan is left out: mailsync sends it to the sender's own mailbox.
export function ownNotice(kind, o, title) {
  const site = siteOf(o);
  if (kind === 'sale') return { van: site, lang: 'nl', onderwerp: `Verkocht in de shop: ${productLine({ ...o, lang: 'nl' }, title)}, ${eur(o.eur, true)}`, html: frame(site, 'nl', p('Nieuwe bestelling in de shop. Gelato drukt en verstuurt hem vanzelf.') + table([['Bestelnummer', o.id], ['Product', productLine({ ...o, lang: 'nl' }, title)], ['Bedrag', eur(o.eur, true)], ['Klant', o.email]])) };
  return { van: site, lang: 'nl', onderwerp: `Herroeping in de shop: ${o.order_ref}`, html: frame(site, 'nl', p('Een klant heeft een bestelling herroepen. De klant heeft al een ontvangstbevestiging.')
    + table([['Ontvangen op', when(o.created, true)], ['Naam', o.name], ['Bestelling', o.order_ref], ['E-mail', o.email]])
    + p('Controleer of er een naam, rondetijd of startnummer op het product staat. Zo ja, mail de klant dan binnen 3 werkdagen dat herroepen niet kan. Zo nee, betaal dan uiterlijk 14 dagen na de ontvangst hierboven het hele bedrag terug via Mollie. Je mag wachten op het product of het verzendbewijs.')) };
}

const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
export async function termsPdf(lang) {
  const r = await fetch('https://simracingmatch.com' + TERMS_PDF[lang]);
  const b = r.ok ? new Uint8Array(await r.arrayBuffer()) : new Uint8Array();
  if (b.length < 1000 || b.length > 3e6 || String.fromCharCode(...b.subarray(0, 4)) !== '%PDF') throw new Error('terms pdf ' + lang);
  return { pdf: b64(b), pdfNaam: TERMS_PDF[lang].split('/').pop() };
}
export async function send(env, m) {
  const { voorwaarden, ...rest } = m;
  const extra = voorwaarden ? await termsPdf(m.lang) : {}; // no terms = no order email yet: the cron tries again
  const r = await env.MAIL.fetch('https://assistent.intern/shop-mail', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...rest, antwoordAan: SHOP_MAIL, ...extra }) });
  if (!r.ok) throw new Error('mail ' + r.status + ' ' + (await r.text()).slice(0, 150));
}
export { TERMS_VERSION };
