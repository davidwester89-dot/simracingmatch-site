// Legal texts of the shop (SimracingMatch /prints/ and the GoodFellas shop + merch): terms NL + EN, model withdrawal form,
// withdrawal function (art. 6:230oa BW), legal guarantee and product safety. One source for both sites and for the order emails.
// Change a text here = raise TERMS_VERSION, set TERMS_DATE, run scripts/shop-terms-pdf.mjs and rebuild the GoodFellas shop.
// The version is stored with every order (srm_print_order.terms), so the worker imports it from this file.
export const TERMS_VERSION = 2;
export const TERMS_DATE = '2026-12-28';
export const SHOP_MAIL = 'info@simracingmatch.com';
const DOM = 'https://simracingmatch.com', GF = 'https://www.goodfellassimracing.nl';
export const TERMS_URL = { en: `${DOM}/prints/terms/`, nl: `${DOM}/prints/terms/nl/` };
export const TERMS_PDF = { en: '/prints/terms/shop-terms-simracingmatch.pdf', nl: '/prints/terms/verkoopvoorwaarden-simracingmatch.pdf' };
// Where the withdrawal function lives, per shop and language.
export const WITHDRAW_URL = { srm: { en: `${DOM}/prints/withdraw/`, nl: `${GF}/shop/herroepen.html` }, gf: { en: `${GF}/en/shop/withdraw.html`, nl: `${GF}/shop/herroepen.html` } };
export const YOUR_EUROPE = { en: 'https://europa.eu/youreurope/guarantees', nl: 'https://europa.eu/youreurope/garantie' };
const mail = `<a href="mailto:${SHOP_MAIL}">${SHOP_MAIL}</a>`;
const SELLER = { name: 'Matchcheck', street: 'Spoorstraat 17', city: '1815 BG Alkmaar', kvk: '42213411' };

const form = {
  en: `<p><em>(Complete and return this form only if you wish to withdraw from the contract.)</em></p>
<ul>
<li>To: ${SELLER.name}, trading as SimracingMatch, ${SELLER.street}, ${SELLER.city}, the Netherlands, ${SHOP_MAIL}</li>
<li>I/We (*) hereby give notice that I/We (*) withdraw from my/our (*) contract of sale of the following goods (*):</li>
<li>Ordered on (*)/received on (*):</li>
<li>Name of consumer(s):</li>
<li>Address of consumer(s):</li>
<li>Signature of consumer(s) (only if this form is notified on paper):</li>
<li>Date:</li>
</ul>
<p>(*) Delete as appropriate.</p>`,
  nl: `<p><em>(Dit formulier alleen invullen en terugzenden als u de overeenkomst wilt herroepen.)</em></p>
<ul>
<li>Aan: ${SELLER.name}, handelend onder de naam SimracingMatch, ${SELLER.street}, ${SELLER.city}, ${SHOP_MAIL}</li>
<li>Ik/Wij (*) deel/delen (*) u hierbij mede dat ik/wij (*) onze overeenkomst betreffende de verkoop van de volgende goederen (*) herroep/herroepen (*):</li>
<li>Besteld op (*)/Ontvangen op (*):</li>
<li>Naam/Namen consument(en):</li>
<li>Adres consument(en):</li>
<li>Handtekening van consument(en) (alleen wanneer dit formulier op papier wordt ingediend):</li>
<li>Datum:</li>
</ul>
<p>(*) Doorhalen wat niet van toepassing is.</p>`,
};

export const TERMS = {
  en: {
    title: 'Shop terms', version: 'Version', updated: 'updated', download: 'Download as PDF',
    body: `<h2>1. Who you buy from</h2>
<p>You buy from ${SELLER.name} (sole proprietorship), trading as SimracingMatch.<br>${SELLER.street}, ${SELLER.city}, the Netherlands<br>Chamber of Commerce (KvK) ${SELLER.kvk}<br>Email ${mail}</p>
<p>We also sell everything in the GoodFellas shop and the GoodFellas team merch on goodfellassimracing.nl. These terms apply to both shops.</p>
<h2>2. Your order</h2>
<p>Choose a product, fill in your address and check your order. You can change everything until you press "Order and pay". The contract is made when your payment succeeds. You then receive an email with your order and these terms. If the payment fails, there is no order and you owe nothing.</p>
<p>We keep your order on file. You can order in English or in Dutch.</p>
<h2>3. Prices and payment</h2>
<p>All prices are in euros and include VAT and shipping. You pay in the checkout of Mollie, with the payment method you choose there.</p>
<h2>4. Printing and delivery</h2>
<p>Every item is printed to order by our print partner Gelato, close to your address, and sent straight to you. Printing usually takes 2 to 4 working days. Most orders arrive within 1 to 2 weeks and at the latest 30 days after your order. You get a tracking link by email when your order ships.</p>
<p>Is it late? Email us. If your order still does not arrive within a reasonable extra period, you can cancel it and we refund the full amount. If we cannot make or deliver an item, we tell you and refund you within 14 days. Loss or damage on the way is our risk until you have received the parcel.</p>
<h2>5. Right of withdrawal</h2>
<p>You can withdraw from your order within 14 days without giving a reason. The 14 days start on the day after you, or someone you choose, received the last item of your order.</p>
<p>Tell us before the 14 days are over. The quickest way is the button <a href="${WITHDRAW_URL.srm.en}">Withdraw from contract here</a>. You get a confirmation by email straight away. You can also email us or use the form at the bottom of these terms.</p>
<h3>Sending it back</h3>
<p>Send the item to the address in section 1 within 14 days after you told us. You pay the return shipping. You may unpack and try the item as you would in a shop. If you use it more than that and it loses value, we may deduct that loss from the refund.</p>
<h3>Your money back</h3>
<p>We refund the full price, including the shipping that was part of it, within 14 days after you told us. We use the payment method you paid with and charge no costs. We may wait until we have received the item or until you show us that you have sent it, whichever comes first.</p>
<h3>Personalised items</h3>
<p>Items with a driver name, lap time or car number are made to your specification. You have no right of withdrawal for those (article 6:230p(f) of the Dutch Civil Code, article 16(c) of EU Directive 2011/83). Choosing a circuit, style, size, frame or phone model does not make an item personalised.</p>
<h2>6. Damaged, misprinted or defective</h2>
<p>Your order must be what you could expect from it. If it is damaged, misprinted or breaks too soon, email us, preferably with a photo. We send a new one at no cost, or refund you if you prefer. This also applies to personalised items.</p>
<p>This is your legal guarantee. In the EU it lasts at least 2 years after delivery, and in the Netherlands as long as you can reasonably expect the item to last. Tell us within a reasonable time after you notice the problem. Within 2 months is always in time.</p>
<h2>7. Your text on the product</h2>
<p>We print your name, lap time and number exactly as you enter them, so check them before you pay. We may refuse a text that is offensive or breaks the rights of someone else. You then get your money back.</p>
<h2>8. Product safety</h2>
<p>Under the EU product safety rules (Regulation (EU) 2023/988) we are the manufacturer of these products. You can reach us at the address and email address in section 1. Do you think a product is unsafe? Stop using it and email us.</p>
<h2>9. Track data</h2>
<p>Track outlines are drawn from open geodata (© OpenStreetMap contributors, ODbL) and simplified for print. Circuit and place names are used only to describe the location shown. SimracingMatch is not affiliated with any circuit, series or team.</p>
<h2>10. Privacy</h2>
<p>We use your name, address and email to make and deliver your order. We share them with Mollie (payment) and Gelato (printing and shipping). Our <a href="${DOM}/privacy/#shop">privacy policy</a> tells you more.</p>
<h2>11. Complaints and applicable law</h2>
<p>Something wrong? Email ${mail}. We reply within 3 working days. Dutch law applies. As a consumer you keep the protection of the law of the country where you live, and you can also go to court there.</p>
<h2>Model withdrawal form</h2>
${form.en}`,
  },
  nl: {
    title: 'Verkoopvoorwaarden', version: 'Versie', updated: 'bijgewerkt op', download: 'Downloaden als pdf',
    body: `<h2>1. Van wie je koopt</h2>
<p>Je koopt van ${SELLER.name} (eenmanszaak), handelend onder de naam SimracingMatch.<br>${SELLER.street}, ${SELLER.city}<br>KvK ${SELLER.kvk}<br>E-mail ${mail}</p>
<p>Wij verkopen ook alles in de GoodFellas shop en de GoodFellas-teamkleding op goodfellassimracing.nl. Deze voorwaarden gelden voor beide shops.</p>
<h2>2. Je bestelling</h2>
<p>Kies een product, vul je adres in en controleer je bestelling. Tot je op "Bestellen en betalen" klikt, kun je alles nog aanpassen. De overeenkomst is gesloten zodra je betaling is gelukt. Je krijgt dan een mail met je bestelling en deze voorwaarden. Mislukt de betaling, dan is er geen bestelling en betaal je niets.</p>
<p>We bewaren je bestelling. Je kunt in het Nederlands en in het Engels bestellen.</p>
<h2>3. Prijzen en betalen</h2>
<p>Alle prijzen zijn in euro's en inclusief btw en verzending. Je betaalt in de betaalomgeving van Mollie, met de betaalmethode die je daar kiest.</p>
<h2>4. Drukken en bezorgen</h2>
<p>Onze drukpartner Gelato drukt elk product op bestelling, dicht bij jouw adres, en stuurt het direct naar je toe. Drukken duurt meestal 2 tot 4 werkdagen. De meeste bestellingen zijn binnen 1 tot 2 weken bij je, en uiterlijk 30 dagen na je bestelling. Zodra je pakket onderweg is, krijg je een mail met track-and-trace.</p>
<p>Duurt het te lang? Mail ons. Komt je bestelling ook binnen een redelijke extra termijn niet aan, dan kun je hem annuleren en krijg je het hele bedrag terug. Kunnen wij een product niet maken of bezorgen, dan laten we dat weten en krijg je je geld binnen 14 dagen terug. Raakt je pakket onderweg kwijt of beschadigd, dan is dat ons risico tot je het hebt ontvangen.</p>
<h2>5. Herroepingsrecht</h2>
<p>Je mag je bestelling binnen 14 dagen herroepen, zonder reden. De 14 dagen beginnen op de dag nadat jij, of iemand die jij aanwijst, het laatste product van je bestelling hebt ontvangen.</p>
<p>Laat het ons weten voordat de 14 dagen om zijn. Het snelst gaat dat met de knop <a href="${WITHDRAW_URL.srm.nl}">Hier de overeenkomst herroepen</a>. Je krijgt dan meteen een bevestiging per mail. Je kunt ons ook mailen of het formulier onderaan deze voorwaarden gebruiken.</p>
<h3>Terugsturen</h3>
<p>Stuur het product binnen 14 dagen na je melding naar het adres bij punt 1. De kosten van het terugsturen betaal je zelf. Je mag het product uitpakken en proberen zoals je dat in een winkel zou doen. Gebruik je het meer dan dat en wordt het daardoor minder waard, dan mogen we die waardevermindering van het bedrag aftrekken.</p>
<h3>Je geld terug</h3>
<p>Je krijgt de hele prijs terug, ook de verzendkosten die erin zaten, binnen 14 dagen na je melding. We betalen terug via de betaalmethode waarmee je hebt betaald en rekenen daar niets voor. We mogen wachten tot we het product terug hebben of tot je laat zien dat je het hebt verstuurd.</p>
<h3>Gepersonaliseerde producten</h3>
<p>Een product met jouw naam, rondetijd of startnummer maken we speciaal voor jou. Daarvoor geldt het herroepingsrecht niet (artikel 6:230p, onder f, BW). Een circuit, stijl, maat, lijst of telefoonmodel kiezen maakt een product niet gepersonaliseerd.</p>
<h2>6. Beschadigd, verkeerd gedrukt of kapot</h2>
<p>Je bestelling moet zijn wat je ervan mocht verwachten. Is het product beschadigd, verkeerd gedrukt of te snel kapot, mail ons dan, het liefst met een foto. We sturen kosteloos een nieuw exemplaar, of je krijgt je geld terug als je dat liever hebt. Dat geldt ook voor gepersonaliseerde producten.</p>
<p>Dit is je wettelijke garantie. In de EU duurt die minstens 2 jaar na de levering, en in Nederland zo lang als je redelijkerwijs van het product mag verwachten. Meld het binnen een redelijke tijd nadat je het merkt. Binnen 2 maanden ben je altijd op tijd.</p>
<h2>7. Jouw tekst op het product</h2>
<p>We drukken je naam, rondetijd en nummer precies zoals je ze invult. Controleer ze dus voordat je betaalt. Een tekst die beledigend is of de rechten van een ander schendt, mogen we weigeren. Je krijgt dan je geld terug.</p>
<h2>8. Productveiligheid</h2>
<p>Volgens de Europese regels voor productveiligheid (Verordening (EU) 2023/988) zijn wij de fabrikant van deze producten. Je bereikt ons op het adres en e-mailadres bij punt 1. Denk je dat een product niet veilig is? Gebruik het dan niet meer en mail ons.</p>
<h2>9. Baangegevens</h2>
<p>De lijnen van de circuits komen uit open geodata (© OpenStreetMap-bijdragers, ODbL) en zijn vereenvoudigd voor druk. Namen van circuits en plaatsen gebruiken we alleen om de locatie te beschrijven. SimracingMatch is niet verbonden aan een circuit, raceklasse of team.</p>
<h2>10. Privacy</h2>
<p>We gebruiken je naam, adres en e-mailadres om je bestelling te maken en te bezorgen. We delen ze met Mollie (betaling) en Gelato (drukken en verzenden). Meer lees je in onze <a href="${GF}/privacy.html#shop">privacyverklaring</a>.</p>
<h2>11. Klachten en toepasselijk recht</h2>
<p>Gaat er iets mis? Mail ${mail}. We reageren binnen 3 werkdagen. Op deze voorwaarden is Nederlands recht van toepassing. Woon je in een ander land, dan houd je als consument de bescherming van de wet daar en kun je ook daar naar de rechter.</p>
<h2>Modelformulier voor herroeping</h2>
${form.nl}`,
  },
};

// ---------- blocks for the shop pages ----------
const T = {
  en: {
    withdraw: 'Withdraw from contract here', guarantee: 'Your legal guarantee', guaranteeAlt: 'EU notice on the legal guarantee: at least 2 years on every product you buy in the EU',
    guaranteeText: 'If an item is damaged, misprinted or defective, you have a legal guarantee of at least 2 years in the EU. We repair or replace it at no cost, or refund you.', more: 'More about the legal guarantee on Your Europe',
    safety: 'Product safety', maker: 'Manufacturer', makerText: `${SELLER.name}, trading as SimracingMatch. Postal address: see <a href="URL#s1">section 1 of the shop terms</a>.`, mail: 'Email', id: 'Product', use: 'Safe use', useText: { tracks: 'Wash the mug and bottle before you use them for the first time. Wash the bottle by hand and never put it in a microwave. Hot drinks stay hot in it for hours. Wash the tote bag by hand in lukewarm water. Hang a frame on a screw or hook that suits your wall and carries the weight: 3.2 kg for 70 × 100 cm.', merch: 'Wash clothing before you wear it for the first time. Wash the mug and bottle before you use them for the first time. Wash the bottle by hand and never put it in a microwave. Hot drinks stay hot in it for hours.' },
    terms: 'Shop terms', legal: 'Terms and returns',
    h1: 'Withdraw from your contract', title: 'Withdraw from your contract', lead: 'Changed your mind? You can withdraw from your order within 14 days after you received it. You do not have to give a reason.',
    name: 'Your name', order: 'Order number', orderHint: 'It is in your order email and in the payment description. No order number? Fill in the product and the date of your order.', email: 'Email address for the confirmation', confirm: 'Confirm withdrawal',
    after: 'You get an email straight away with your notice and the date and time we received it. After that, send the item back within 14 days. You pay the return shipping; we refund the full price.',
    pers: 'Items with your name, lap time or car number are made just for you and are excluded from the right of withdrawal. Is your order damaged or wrong? Then you do not need this form: email', js: 'This form needs JavaScript. You can also email us at',
  },
  nl: {
    withdraw: 'Hier de overeenkomst herroepen', guarantee: 'Je wettelijke garantie', guaranteeAlt: 'Europese kennisgeving over de wettelijke garantie: minstens 2 jaar op elk product dat je in de EU koopt',
    guaranteeText: 'Is een product beschadigd, verkeerd gedrukt of kapot, dan heb je in de EU minstens 2 jaar wettelijke garantie. We herstellen of vervangen het kosteloos, of je krijgt je geld terug.', more: 'Meer over de wettelijke garantie op Your Europe',
    safety: 'Productveiligheid', maker: 'Fabrikant', makerText: `${SELLER.name}, handelend onder de naam SimracingMatch. Postadres: zie <a href="URL#s1">punt 1 van de verkoopvoorwaarden</a>.`, mail: 'E-mail', id: 'Product', use: 'Veilig gebruik', useText: { tracks: 'Was de mok en de fles af voordat je ze voor het eerst gebruikt. Was de fles met de hand en zet hem nooit in de magnetron. Hete drank blijft er urenlang heet in. Was de tas met de hand in lauw water. Hang een lijst aan een schroef of haak die bij je muur past en het gewicht draagt: 3,2 kg bij 70 × 100 cm.', merch: 'Was kleding voordat je die voor het eerst draagt. Was de mok en de fles af voordat je ze voor het eerst gebruikt. Was de fles met de hand en zet hem nooit in de magnetron. Hete drank blijft er urenlang heet in.' },
    terms: 'Verkoopvoorwaarden', legal: 'Voorwaarden en retour',
    h1: 'Je overeenkomst herroepen', title: 'Overeenkomst herroepen', lead: 'Toch niet blij met je bestelling? Je kunt hem herroepen tot 14 dagen nadat je hem hebt ontvangen. Een reden hoef je niet te geven.',
    name: 'Je naam', order: 'Bestelnummer', orderHint: 'Het staat in je bestelmail en in de omschrijving van je betaling. Geen bestelnummer? Vul dan het product en de besteldatum in.', email: 'E-mailadres voor de bevestiging', confirm: 'Herroeping bevestigen',
    after: 'Je krijgt meteen een mail met je melding en de datum en tijd waarop we die ontvingen. Stuur het product daarna binnen 14 dagen terug. De kosten van het terugsturen betaal je zelf, de hele prijs krijg je terug.',
    pers: 'Een product met jouw naam, rondetijd of startnummer maken we speciaal voor jou. Daarvoor geldt het herroepingsrecht niet. Is je bestelling beschadigd of verkeerd? Dan heb je dit formulier niet nodig: mail naar', js: 'Dit formulier werkt met JavaScript. Je kunt ons ook mailen op',
  },
};
// Files: src/assets/img/prints/legal-guarantee-<lang>.svg (scripts/gf-shop/build.mjs copies them to GoodFellas).
export const NOTICE = { srm: { en: '/img/prints/legal-guarantee-en.svg' }, gf: { en: '/img/shop/legal-guarantee-en.svg', nl: '/img/shop/legal-guarantee-nl.svg' } };
// img: path of the official EU notice (Annex I of Regulation (EU) 2025/1960). Never edit, crop or recolour that file.
export const guaranteeBlock = (lang, img) => `<details class="sl-d"><summary>${T[lang].guarantee}</summary><p>${T[lang].guaranteeText}</p>${img ? `<a href="${img}"><img src="${img}" alt="${T[lang].guaranteeAlt}" width="595" height="842" loading="lazy" decoding="async"></a>` : ''}<p><a href="${YOUR_EUROPE[lang]}" rel="noopener">${T[lang].more}</a></p></details>`;
// use: 'tracks' = circuit products, 'merch' = GoodFellas team merch (merch.html + en/merch.html carry the same text by hand).
export const safetyBlock = (lang, product, use = 'tracks') => `<details class="sl-d"><summary>${T[lang].safety}</summary><p><strong>${T[lang].maker}:</strong> ${T[lang].makerText.replace('URL', TERMS_URL[lang])}<br><strong>${T[lang].mail}:</strong> ${mail}<br><strong>${T[lang].id}:</strong> ${product}<br><strong>${T[lang].use}:</strong> ${T[lang].useText[use]}</p></details>`;
// Row under every shop page: the withdrawal function has to be easy to find at any moment.
export const legalRow = (lang, site) => `<nav class="sl-row" aria-label="${T[lang].legal}"><a class="sl-w" href="${WITHDRAW_URL[site][lang].replace(site === 'gf' ? GF : DOM, '')}">${T[lang].withdraw}</a><a href="${site === 'gf' ? TERMS_URL[lang] : TERMS_URL[lang].replace(DOM, '')}">${T[lang].terms}</a></nav>`;
export const LEGAL_CSS = `.sl-d{border-top:1px solid var(--line,#d2d2d7);padding:4px 0;margin:0}.sl-d:last-of-type{border-bottom:1px solid var(--line,#d2d2d7)}.sl-d summary{cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center;list-style:none}.sl-d summary::-webkit-details-marker{display:none}.sl-d summary::after{content:"+";margin-left:auto;font-weight:400;font-size:1.3em;line-height:1}.sl-d[open] summary::after{content:"\\2212"}.sl-d p{margin:.2em 0 .9em}.sl-d img{display:block;border-radius:0!important;width:100%;max-width:560px;height:auto;margin:0 0 .9em}.sl-row{display:flex;flex-wrap:wrap;gap:8px 28px;border-top:1px solid var(--line,#d2d2d7);margin:40px 0 0;padding:18px 0 8px}.sl-row a{display:inline-flex;align-items:center;min-height:44px}.sl-row .sl-w{font-weight:600}.sl-form{display:grid;gap:18px;max-width:520px;margin:24px 0}.sl-form label{display:grid;gap:6px;font-weight:600}.sl-form small{font-weight:400;font-size:.94em;color:var(--muted,#6e6e73)}.sl-form input{min-height:52px;padding:10px 14px;border:1px solid #86868b;border-radius:12px;font:inherit;width:100%;background:#fff;color:inherit}.sl-form .sl-hp{position:absolute;left:-9999px}.sl-msg{margin:0}.sl-ok{background:#eef7f0;border-radius:12px;padding:18px 20px}`;
// btn = button class of the site.
export const withdrawForm = (lang, site, api, btn) => `<h1>${T[lang].h1}</h1>
<p class="lead lede">${T[lang].lead}</p>
<form class="sl-form" id="sl-form" novalidate data-api="${api}" data-site="${site}" data-lang="${lang}">
<label>${T[lang].name}<input name="name" autocomplete="name" maxlength="80" required></label>
<label>${T[lang].order}<input name="order" autocomplete="off" maxlength="100" required aria-describedby="sl-oh"><small id="sl-oh">${T[lang].orderHint}</small></label>
<label>${T[lang].email}<input name="email" type="email" autocomplete="email" maxlength="120" required></label>
<input class="sl-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<button class="${btn}" type="submit">${T[lang].confirm}</button>
<p class="sl-msg" id="sl-msg" role="alert"></p>
</form>
<noscript><p>${T[lang].js} ${mail}.</p></noscript>
<div id="sl-info"><p>${T[lang].after}</p>
<p>${T[lang].pers} ${mail}.</p></div>`;
export const withdrawMeta = (lang) => ({ title: T[lang].title, h1: T[lang].h1, description: T[lang].lead });
const day = { en: (d) => new Date(d + 'T12:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), nl: (d) => new Date(d + 'T12:00Z').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }) };
export const termsStamp = (lang) => `${TERMS[lang].version} ${TERMS_VERSION}, ${TERMS[lang].updated} <time datetime="${TERMS_DATE}">${day[lang](TERMS_DATE)}</time>`;
export const termsArticle = (lang) => `<h1>${TERMS[lang].title}</h1>
<p class="muted">${termsStamp(lang)}. <a href="${TERMS_PDF[lang]}">${TERMS[lang].download}</a></p>
${TERMS[lang].body.replace('<h2>1.', '<h2 id="s1">1.')}`;
