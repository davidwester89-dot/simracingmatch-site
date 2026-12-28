import { SITE, esc, ORG, GA_ID, ICONS, fmtDate, MATCH_CTA } from './layout.mjs';
import { AUTEUR } from './auteurs.mjs';
import { PRIVACY_UPDATED, PRIVACY_UPDATED_ISO, cookieTable, partnerNetwork, legalBasis, transfers, retention, rights } from './privacy-gdpr.mjs';
import { CONSENT_KEY } from './lib/consent.js';
import { PARTNERLINKS, B_PARTNERLINKS, PRODUCTLINKS, mozaEuProductExit, knop } from './lib/partnerlinks.js';
import { loadPosts, blogIndexPage, blogPostPages } from './blog.mjs';
import { rigConfigurator } from './rigconfig.mjs';
import { printsPages } from './prints.mjs';
import { TORQUE_HTML, RIG_HTML, SHOP_HTML } from './home-blocks.mjs';
import { wheelBasePages, MVF_DATE, BASES, WB_LOGOS, WB_CHECKED, MATCH_DATE, HOME_DATE, DR_DATE, PTAG, sortedBases, perNm } from './wheelbases.mjs';
export { MATCH_DATE };
/** Quiz data. `url` stays the editorial manufacturer page. `exit` is a neutral manufacturer href only; match-logic.js never reads it. */
export const matchJson = () => JSON.stringify({
  checked: fmtDate(WB_CHECKED),
  logos: WB_LOGOS,
  bases: BASES.map(({ brand, model, nm, torque, platforms, note, price, url }) => {
    const row = { brand, model, nm, torque, platforms, note, price, url };
    const exit = mozaEuProductExit(model, url);
    if (exit) row.exit = exit;
    return row;
  }),
}).replace(/</g, '\\u003c');
const opt = (name, v, t) => `<label class="mopt"><input type="radio" name="${name}" value="${v}" required> <span>${t}</span></label>`;
const q = (n, name, title, opts) => `<fieldset class="qcard"><legend><strong>${n}. ${title}</strong></legend>${opts.map(([v, t]) => opt(name, v, t)).join('')}</fieldset>`;

const faqSchema = (faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });
const faqHtml = (faq) => `<h2>FAQ</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}`;

const homeFaq = [
  ['What is SimracingMatch?', 'An English-language site that helps you choose a sim racing setup. The setup match asks five questions about budget, platform, space, experience and driving style, and shows the wheel bases that fit your answers.'],
  ['Where do the specs and prices come from?', 'Only from the manufacturer or the official shop, with the date we checked them. No invented specs, prices or stars.'],
  ['Do you earn from recommendations?', 'Sometimes, via a partner link. Those links are disclosed where they appear and never affect the match. In store lists, partner stores come first and are marked Partner.'],
  ['How does the match pick wheel bases?', 'With fixed rules: your platform and budget filter the bases in our comparison table, your mount adds the makers’ mount warnings, and your experience and driving style set the torque range to aim for. Within that, the order is price per Nm. Partner links are never an input. Email <a href="mailto:info@simracingmatch.com">info@simracingmatch.com</a> with questions.'],
];

// ---- Home in the BoekhoudMatch order (2-12-2026): question 1, best pick per situation (partners first), table, how we work ----
const eurH = (n) => '€' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const BUDGETS = [['u300', 'Under €300'], ['300-700', 'Up to €700'], ['700-1500', 'Up to €1,500'], ['o1500', 'Over €1,500']];
const BMAX = { u300: 300, '300-700': 700, '700-1500': 1500, o1500: Infinity }; // same limits as match-logic.js
const nBases = (v) => BASES.filter((b) => b.price != null && b.price <= BMAX[v]).length;
const Q1 = `<section class="sec"><div class="hero-q"><p class="hero-q-step">Question 1 of 5</p><h2 class="hero-q-title" id="hq">Budget for the wheel base</h2><div class="hero-q-opts" role="group" aria-labelledby="hq">${BUDGETS.map(([v, l]) => `<a class="choice" href="/#setup-match" data-pre="budget=${v}" data-cta="home_q1" data-quiz="start"><span class="choice-lbl">${l}</span><span class="choice-n">${nBases(v) === 1 ? '1 wheel base' : `${nBases(v)} wheel bases`}</span></a>`).join('')}</div>
<ul class="trustbar">
<li>${ICONS.source}<span>Manufacturer data only, with check dates</span></li>
<li>${ICONS.shield}<span>Match never paid for · partner links disclosed</span></li>
<li>${ICONS.free}<span>Free, no account</span></li>
</ul></div></section>`;
const PICK_PTS = (pts) => `<ul class="pick-pts">${pts.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const bestePer = sortedBases();
const pickImg = (f, alt) => `<div class="pick-img"><img src="/img/home/${f}.webp" width="900" height="702" alt="${alt}" loading="lazy" decoding="async"></div>`;
const PICKS_HTML = `<section class="picks-sec sec full soft" aria-labelledby="h-picks">
<div class="sec-h"><h2 id="h-picks">Best pick per situation</h2>
<p>Not sure which one fits? Take the 5-question match.</p></div>
<div class="picks">
<article class="pick"><p class="pick-badge">All in one box</p><h3 class="pick-name">PXN V10 Pro Bundle${PTAG}</h3><p class="pick-price"><b>€259.00</b> on PXN’s EU store</p>${PICK_PTS(['3.2 Nm dual-motor direct drive base', 'Wheel and magnetic pedals in the box', 'PC, PS4, Xbox One and Series X|S'])}<div class="pick-act">${knop(PRODUCTLINKS.pxnV10ProBundle, 'home_pick', { partner: true, label: 'Visit PXN', vendor: 'pxn' })}</div>${pickImg('pxn-v10', 'PXN V10 Pro Bundle: wheel base with round wheel and a three-pedal set')}</article>
<article class="pick"><p class="pick-badge">Direct drive cockpit</p><h3 class="pick-name">Sim-Lab P1X Pro${PTAG}</h3><p class="pick-price"><b>€789.00</b> bare cockpit</p>${PICK_PTS(['Aluminium profile frame', 'Wheel deck or front mount', 'Same footprint as the P1X Ultimate, €110 less'])}<div class="pick-act">${knop(PRODUCTLINKS.simlabP1xPro, 'home_pick', { partner: true, label: 'Visit Sim-Lab', vendor: 'simlab' })}</div>${pickImg('p1x-pro', 'Sim-Lab P1X Pro aluminium cockpit with a blue bucket seat')}</article>
<article class="pick"><p class="pick-badge">Step up to direct drive</p><h3 class="pick-name">Asetek Racing Initium DD10${PTAG}</h3><p class="pick-price"><b>€507.39</b> regular price</p>${PICK_PTS(['10 Nm, or 14 Nm with the Boost Kit', 'PC, and Xbox with an Asetek Xbox wheel', 'From the Danish maker Asetek'])}<div class="pick-act">${knop(PRODUCTLINKS.asetekDd10, 'home_pick', { partner: true, label: 'Visit Asetek', vendor: 'asetek' })}</div>${pickImg('dd10', 'Asetek Racing DD10 direct drive wheel base')}</article>
<article class="pick pick-q"><p class="pick-badge">Not sure yet?</p><h3 class="pick-name">The setup match</h3><p class="pick-price"><b>5 questions</b></p>${PICK_PTS(['Budget and platform', 'Space and mount', 'Torque to aim for'])}<div class="pick-act"><a class="btn lg" href="/#setup-match" data-cta="home_pick" data-quiz="start">Find your setup</a></div></article>
</div>
</section>`;
const OV_HTML = `<section class="ov-sec sec" aria-labelledby="h-ov">
<div class="sec-h"><h2 id="h-ov">Wheel bases at a glance</h2>
<p>The eight lowest prices per Nm from our comparison of six brands: Moza, Fanatec, Logitech G, Asetek, Simucube and Thrustmaster. Regular EU prices, checked ${fmtDate(WB_CHECKED)}.</p></div>
<div class="table-wrap ov-wrap"><table class="ov-t"><thead><tr><th scope="col">Wheel base</th><th scope="col">Torque</th><th scope="col">Platforms</th><th scope="col">Price</th><th scope="col">Per Nm</th></tr></thead><tbody>${bestePer.slice(0, 8).map((b) => `<tr><th scope="row"><strong>${esc(b.brand)}</strong> ${esc(b.model)}</th><td data-l="Torque"><span class="nm" style="--w:${Math.round(b.nm * 3)}"><i></i>${b.nm} Nm</span></td><td data-l="Platforms">${b.platforms.join(', ')}</td><td data-l="Price">${eurH(b.price)}</td><td data-l="Per Nm">${eurH(Math.round(perNm(b) * 100) / 100)}</td></tr>`).join('')}</tbody></table></div>
<p class="more-a"><a class="btn ghost" href="/wheel-bases/compare/" data-cta="home_table">All ${BASES.length} wheel bases, with platform filter</a></p>
</section>`;

// Guide cards: [url, link text, line, image (rig product photo, or a wide blog photo with 'c:')]
const GUIDES = [
  ['/wheel-bases/', 'Sim racing wheel bases', 'All six brands at a glance: torque, price range and platforms.', 'rig/asetek-initium'],
  ['/wheel-bases/compare/', 'Compare direct drive wheel bases', 'Torque, platforms, EU price and price per Nm for six brands.', 'rig/pxn-vd10'],
  ['/wheel-bases/direct-drive-vs-belt/', 'Direct drive vs belt driven wheels', 'How gear, belt and direct drive differ.', 'rig/pxn-wcs'],
  ['/wheel-bases/how-much-torque/', 'How much torque do you need?', 'What makers advise, and what your mount must hold.', 'rig/asetek-forte-formula'],
  ['/rig-configurator/', 'Sim racing rig configurator', 'Pick base, wheel, pedals and rig, and see the total.', 'rig/simlab-gt1pro'],
  ['/blog/best-direct-drive-wheel-base-under-500/', 'Best direct drive base under €500', 'PXN and Asetek bases that fit a first budget.', 'rig/pxn-vd6'],
  ['/blog/gifts-for-sim-racers/', 'Gift ideas for sim racers', 'Ideas per budget, from rims to cockpits.', 'c:blog/posters-hero-three-circuits-on-wall-600'],
  ['/wheel-bases/moza-vs-fanatec/', 'Moza vs Fanatec', 'Both brands’ direct drive bases: torque, price and platforms.', 'c:blog/ps5-moza-ps5-lineup-press-600'],
  ['/blog/sim-lab-p1x-pro-vs-ultimate/', 'Sim-Lab P1X Pro vs P1X Ultimate', 'Which aluminium cockpit to buy, and what the €110 difference gets you.', 'c:blog/sim-lab-p1x-pro-cockpit-600'],
  ['/blog/sim-lab-gt1-evo-vs-gt1-pro/', 'Sim-Lab GT1 Evo vs GT1 Pro', 'Two entry cockpits side by side: frame, mounts and price.', 'rig/simlab-gt1evo'],
];
const guideImg = (f) => (f.startsWith('c:') ? `<img class="cover" src="/img/${f.slice(2)}.webp" width="600" height="400" alt="" loading="lazy" decoding="async">` : `<img src="/img/${f}.webp" width="320" height="320" alt="" loading="lazy" decoding="async">`);
const GUIDES_HTML = `<section aria-labelledby="h-guides"><div class="sec-h"><h2 id="h-guides">Wheel base guides</h2></div>
<ul class="wb-links">${GUIDES.map(([h, t, l, i]) => `<li><a href="${h}" data-cta="home_wb">${t}</a><span class="muted"> ${l}</span>${guideImg(i)}</li>`).join('')}</ul></section>`;

export const home = {
  path: '/',
  title: 'Find your sim racing setup | SimracingMatch',
  ogTitle: 'SimracingMatch: find the setup that fits you',
  h1: 'Find the sim racing setup that fits you',
  og: 'home',
  lastmod: HOME_DATE,
  scripts: ['/js/match.js', '/js/q1.js', '/js/home.js'],
  preload: '<link rel="preload" as="image" href="/img/home/hero-1400.webp" imagesrcset="/img/home/hero-800.webp 800w, /img/home/hero-1400.webp 1400w, /img/home/hero-2000.webp 2000w" imagesizes="(max-width:699px) 138vw, min(1200px, 100vw)" fetchpriority="high">',
  description: 'Match a sim racing wheel, pedals and rig to your budget, platform and space. Manufacturer data only. Partner links disclosed — they never change the match.',
  schema: [{ '@context': 'https://schema.org', '@type': 'WebPage', url: SITE.domain + '/', dateModified: HOME_DATE }, faqSchema(homeFaq)],
  // hreflangNl left empty until /nl/ exists
  hreflangNl: '',
  body: `<section class="hero full">
<div class="lights" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
<p class="hero-brand">Simracing<span class="wm-match">match</span>.com</p>
<h1>Find the sim racing setup that <em>fits you</em></h1>
<p class="lead">Answer five short questions. Get setups that match your platform, budget and space, ranked by fit and never by commission.</p>
<div class="actions">
<a class="btn lg" href="/#setup-match" data-cta="home_hero" data-quiz="start">Find your setup</a>
<a class="btn ghost lg" href="/wheel-bases/compare/" data-cta="home_hero_compare">Compare wheel bases</a>
</div>
<div class="hero-pic"><img src="/img/home/hero-1400.webp" srcset="/img/home/hero-800.webp 800w, /img/home/hero-1400.webp 1400w, /img/home/hero-2000.webp 2000w" sizes="(max-width:699px) 138vw, min(1200px, 100vw)" width="1500" height="1000" alt="Sim racer in a Sim-Lab P1X Pro cockpit, racing on a curved screen" fetchpriority="high" decoding="async"><span class="hero-dim"></span></div>
</section>

<div class="hero-a brands" data-block="hero-brands">
<h2 class="brands-h">Brands in our guides</h2>
<ul class="brand-grid">
<li><a href="/blog/ps5-direct-drive-wheels-2026/" data-cta="hero_brand" data-brand="moza"><img src="/brands/moza.svg" width="132" height="30" alt="Moza Racing" decoding="async" fetchpriority="low"></a></li>
<li><a href="/blog/ps5-direct-drive-wheels-2026/" data-cta="hero_brand" data-brand="fanatec"><img src="/brands/fanatec.svg" width="200" height="18" alt="Fanatec" decoding="async" fetchpriority="low"></a></li>
<li><a href="/blog/simracing-expo-2026-announcements/" data-cta="hero_brand" data-brand="asetek"><img src="/brands/asetek.webp" width="175" height="24" alt="Asetek Racing" decoding="async" fetchpriority="low"></a></li>
<li><a href="/blog/ps5-direct-drive-wheels-2026/" data-cta="hero_brand" data-brand="logitech-g"><img src="/brands/logitech-g.svg" width="116" height="28" alt="Logitech G" decoding="async" fetchpriority="low"></a></li>
<li><a href="/#setup-match" data-cta="hero_brand" data-brand="sim-lab"><img src="/brands/sim-lab.webp" width="150" height="25" alt="Sim-Lab" decoding="async" fetchpriority="low"></a></li>
<li><a href="/#setup-match" data-cta="hero_brand" data-brand="gt-omega"><img src="/brands/gt-omega.svg" width="179" height="28" alt="GT Omega" decoding="async" fetchpriority="low"></a></li>
</ul>
</div>

${Q1}

${PICKS_HTML}

${TORQUE_HTML}

${RIG_HTML}

${OV_HTML}

<section id="setup-match" class="band full">
<div class="sec-h"><h2>The setup match: 5 questions</h2>
<p>Answer five questions and see which direct drive wheel bases from our <a href="/wheel-bases/compare/">comparison table</a> fit you. Free, no account, and your answers stay in your browser.</p></div>
<form id="match-form" class="match" hidden>
<div class="qgrid">
${q(1, 'budget', 'Budget for the wheel base', [['u300', 'Under €300'], ['300-700', 'Up to €700'], ['700-1500', 'Up to €1,500'], ['o1500', 'Over €1,500']])}
${q(2, 'platform', 'Platform', [['pc', 'PC'], ['playstation', 'PlayStation 5'], ['xbox', 'Xbox']])}
${q(3, 'space', 'Space and mount', [['desk', 'Desk clamp'], ['stand', 'Wheel stand'], ['cockpit', 'Fixed cockpit']])}
${q(4, 'experience', 'Experience', [['beginner', 'Beginner / casual'], ['upgrader', 'Serious upgrader']])}
${q(5, 'style', 'Driving style', [['casual', 'Casual (GT, F1, Forza)'], ['competitive', 'Competitive (iRacing, ACC)']])}
</div>
<p class="actions"><button type="submit" class="btn lg" data-quiz="submit">Show my matches</button></p>
</form>
<noscript><p>The match needs JavaScript. You can use the <a href="/wheel-bases/compare/">comparison table</a> instead.</p></noscript>
<div id="match-results" class="match-results" tabindex="-1" aria-live="polite"></div>
<p class="rig-next">Want the whole rig, not just the base? <a href="/rig-configurator/" data-cta="home_rig">Build it in the rig configurator</a> and see the total price.</p>
<p class="muted">How it works: platform and budget filter the bases; your mount adds the makers’ mount warnings from our <a href="/wheel-bases/how-much-torque/">torque guide</a> but filters nothing; experience and driving style set the range to aim for (5–8 Nm to start, 8–15 Nm for most drivers, as the makers advise). Then price per Nm, low to high. Match logic never reads partner links. Commission cannot change the order.</p>
<script type="application/json" id="match-data">${matchJson()}</script>
</section>

${SHOP_HTML}

<section class="method-band sec">
<h2>How it works</h2>
<ol class="steps">
<li><strong>Answer 5 questions</strong><span class="muted"> Budget, platform, space, experience and driving style.</span></li>
<li><strong>See setups that fit</strong><span class="muted"> Filtered by compatibility and your budget. Missing prices stay “unknown”.</span></li>
<li><strong>Check the sources</strong><span class="muted"> Every figure links back to the manufacturer or official shop.</span></li>
</ol>
<h2>How we work</h2>
<ol class="steps">
<li><strong>Source only.</strong><span class="muted"> Specs and prices from the manufacturer or official shop, with a check date. If it is not public, we write “unknown”.</span></li>
<li><strong>No stars.</strong><span class="muted"> We do not invent scores or show buyer star ratings. The match follows fixed rules on your answers.</span></li>
<li><strong>The match stays honest.</strong><span class="muted"> Links through which we may earn a fee are disclosed where they appear. They never change the match. In store lists, partner stores come first, marked Partner.</span></li>
</ol>
</section>

${GUIDES_HTML}

<section class="faq sec">${faqHtml(homeFaq)}
<p class="muted">Updated <time datetime="${HOME_DATE}">${fmtDate(HOME_DATE)}</time> · By ${AUTEUR} · Questions? <a href="mailto:${SITE.email}">${SITE.email}</a></p></section>
<section class="cta-band full soft"><div><h2>Ready to choose?</h2><p>Answer five questions and see which wheel bases fit your platform, budget and space.</p></div><a class="btn lg" href="/#setup-match" data-cta="home_band" data-quiz="start">Find your setup</a></section>`,
};

export const privacy = {
  path: '/privacy/', title: 'Privacy & cookies | SimracingMatch', h1: 'Privacy & cookies', crumb: 'Privacy', og: 'home', lastmod: PRIVACY_UPDATED_ISO,
  description: 'How SimracingMatch handles data: no account, answers stay in your browser, and analytics only after you consent.',
  hreflangNl: '',
  schema: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Privacy & cookies', url: SITE.domain + '/privacy/', dateModified: PRIVACY_UPDATED_ISO }],
  body: `<article class="prose"><h1>Privacy &amp; cookies</h1>
<p class="muted">Last updated: <time datetime="${PRIVACY_UPDATED_ISO}">${PRIVACY_UPDATED}</time></p>
<p>Questions? Email <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
<h2>Who is responsible?</h2><p>Controller for personal data on this site: SimracingMatch, <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
<h2>What data?</h2><p>Answers in the future match stay in your browser. We do not store them or send them anywhere. We only ask for your name, address and email if you <a href="#shop">order in the shop</a>.</p>
${GA_ID ? `<h2 id="cookies">Cookies &amp; analytics</h2><p>We do not use advertising cookies. We turn on Google Analytics only if you click Accept. Essential only keeps analytics off. Without Accept we never load Google Analytics.</p>
<p>If you consent, Google Analytics sets cookies (such as <code>_ga</code>) and we measure page views and button clicks. Match answers are not sent. Google Analytics 4 does not store IP addresses (see <a href="#retention">retention</a>). See the <a href="https://policies.google.com/privacy" rel="noopener">Google Privacy Policy</a>.</p>
<p>Your choice is stored for 12 months in local storage and in a first-party cookie. You can change it via <a href="/privacy/#cookies" data-consent-open>Cookie settings</a>. If you choose Essential only, we stop Analytics and clear <code>_ga</code> cookies.</p>
<h3>Which cookies and storage?</h3>${cookieTable(GA_ID, CONSENT_KEY)}
` : '<h2 id="cookies">Cookies &amp; analytics</h2><p>We set no cookies. If we enable analytics later, we will ask for consent first and update this page.</p>'}
<h2 id="shop">Orders in our shop</h2><p>If you order in our <a href="/prints/">shop</a>, Matchcheck (trading as SimracingMatch) is the controller for the data in your order.</p>
<p><strong>What we use:</strong> your name, address, email address, what you order, the text you have printed on it and the status of your payment. We never see your bank details; you enter those at Mollie.</p>
<p><strong>What for:</strong> to make and deliver your order, and to handle a withdrawal or complaint. We need this for the contract with you (Article 6(1)(b) GDPR). We keep the invoice data because tax law requires it (Article 6(1)(c) GDPR).</p>
<p><strong>Who we share it with:</strong> Mollie (payment), Gelato and the printer and carrier Gelato uses (printing and shipping), Cloudflare (order storage) and Strato (our email). If you order to an address outside the EU, your name and address go to a printer or carrier in that country, because your order cannot arrive without them.</p>
<p><strong>How long:</strong> 7 years, the period set by Dutch tax law. We delete an order that was never paid within 3 months.</p>
<h2>Links to shops</h2><p>If you click through to a manufacturer or shop, their privacy policy applies. A partner link tells them you came via SimracingMatch.</p>
${partnerNetwork(SITE.name, Object.values(PARTNERLINKS))}
${legalBasis()}
${transfers()}
${retention(14)}
<h2>Hosting</h2><p>The site runs on GitHub Pages. GitHub processes technical data such as your IP address to deliver the site (see the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener">GitHub privacy statement</a>).</p>
${rights(SITE.email)}</article>`,
};

export const disclaimer = {
  path: '/disclaimer/', title: 'Disclaimer | SimracingMatch', h1: 'Disclaimer', crumb: 'Disclaimer', og: 'home', lastmod: DR_DATE,
  description: 'Terms for SimracingMatch: where specs and prices come from, how partner links work, and what the match result means.',
  hreflangNl: '',
  body: `<article class="prose"><h1>Disclaimer</h1>
<p class="muted">Updated <time datetime="${DR_DATE}">${fmtDate(DR_DATE)}</time></p>
<p>SimracingMatch summarises sim racing hardware from what manufacturers and official shops publish. We aim to keep pages accurate and current, and we show the last check date on each page.</p>
<h2>Specs and prices</h2><p>All specs and prices come from the manufacturer or official shop on the date shown. Prices, stock and platform compatibility can change. The seller’s offer always wins.</p>
<h2>The match</h2><p>The setup match is a helper based on fixed rules and your answers. It is a first shortlist, not personal advice. Always confirm compatibility with the manufacturer.</p>
<h2>Partner links</h2><p>For some products we may earn a fee if you buy through us. Those links are always disclosed where they appear. They never affect the match or the order of our comparison table. In store lists, partner stores come first and are marked Partner.</p>
<h2>No reviews or stars</h2><p>We do not show star ratings or invented tests we have not done.</p>
<h2>Brands</h2><p>Brand names belong to their owners. SimracingMatch is not affiliated with those brands.</p>
<h2>Spotted an error?</h2><p>Email <a href="mailto:${SITE.email}">${SITE.email}</a> and we will fix it with a source.</p></article>`,
};

export const contact = {
  path: '/contact/', title: 'Contact | SimracingMatch', h1: 'Contact', crumb: 'Contact', og: 'home',
  description: 'Question or error on SimracingMatch? Email us. We update specs and prices using manufacturer sources.',
  hreflangNl: '',
  schema: [{ '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact SimracingMatch', about: ORG }],
  body: `<article class="prose"><h1>Contact</h1>
<p class="lead">A question, an error, or a price that changed? Email <a href="mailto:${SITE.email}" data-cta="contact_mail">${SITE.email}</a>.</p>
<ul><li><strong>Wrong or outdated price:</strong> send the source URL and we will update quickly.</li><li><strong>Manufacturer or shop?</strong> You may point us to new products. You cannot buy a place in the match or the order.</li><li><strong>Personal buying advice</strong> is not something we provide.</li></ul></article>`,
};

export const notfound = {
  path: '/404.html', title: 'Page not found | SimracingMatch', h1: 'Not found', noindex: true, og: 'home',
  description: 'This page does not exist.',
  body: `<div class="notfound"><h1>This page does not exist</h1><div class="actions"><a class="btn" href="/" data-cta="404_home">Home</a><a class="btn ghost" href="/#setup-match" data-cta="404_match" data-quiz="start">${MATCH_CTA}</a></div></div>`,
};

/** All pages for the build: home, legal, blog index, posts (if any), 404. */
export function allPages() {
  const posts = loadPosts();
  return [home, privacy, disclaimer, contact, rigConfigurator, ...wheelBasePages(), blogIndexPage(posts), ...blogPostPages(posts), ...printsPages(), notfound];
}
