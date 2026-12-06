// Rig configurator: filters options by platform and base, keeps the total, and copies each part's store button into the summary.
// Reads only the options rendered on the page. State lives in the URL hash (#b=id,id,...), nothing is stored or sent.
const form = document.getElementById('cfg-form');
if (form) {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const steps = $$('.cfg-step[data-step]', form);
  const eur = (n) => '€' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const usd = (n) => 'US$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const platform = () => ($('input[name="platform"]:checked') || {}).value || 'pc';
  const optOf = (input) => input.closest('.cfg-opt');
  const chosen = (step) => { const i = $(`input[name="${step}"]:checked`, form); return i && i.value ? optOf(i) : null; };

  function apply() {
    const plat = platform();
    const base = chosen('base');
    const incl = base ? (base.dataset.incl || '').split(' ') : [];
    const qr = base ? base.dataset.qr || '' : '';
    let rigSimlab = false;
    for (const st of steps) {
      const id = st.dataset.step;
      const included = (id === 'wheel' || id === 'pedals') && incl.includes(id);
      $('.cfg-incl', st).hidden = !included;
      if (id === 'seat') st.hidden = !rigSimlab;
      for (const o of $$('.cfg-opt', st)) {
        let show = (o.dataset.plat || '').split(' ').includes(plat);
        if (included) show = false;
        if (id === 'wheel' && (!base || o.dataset.fits !== qr)) show = false;
        o.hidden = !show;
        const inp = $('input', o);
        if (!show && inp.checked) { inp.checked = false; const none = $('.cfg-none input', st); if (none) none.checked = true; }
      }
      if (id === 'wheel') $('.cfg-hint', st).textContent = base ? (included ? '' : 'Only wheels that fit the base you picked are shown.') : 'Pick a wheel base first.';
      if (id === 'rig') { const r = chosen('rig'); rigSimlab = !!(r && r.dataset.simlab); }
    }
    if (!rigSimlab) for (const i of $$('#step-seat input', form)) { i.checked = i.value === '' && i.type === 'radio'; }
    const ex = $('#cfg-extras');
    if (ex && $$('input:checked', ex).some((i) => i.value)) ex.open = true;
    summary(base, incl);
  }

  const CFG = JSON.parse(($('#cfg-cart') || { textContent: '{}' }).textContent || '{}');
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  // Your rig = checkout per store: Shopify stores get one cart button for all their parts, the rest a button per part.
  function summary(base, incl) {
    const groupsEl = $('#cfg-groups');
    groupsEl.textContent = '';
    let tot = 0, totUsd = 0, amz = false;
    const ids = [], groups = new Map();
    for (const st of steps) {
      if (st.hidden) continue;
      for (const o of $$('input:checked', st).map(optOf).filter((x) => x && x.dataset.id)) {
        ids.push(o.dataset.id);
        if (o.dataset.eur) tot += Number(o.dataset.eur); else if (o.dataset.usd) totUsd += Number(o.dataset.usd); else amz = true;
        const shop = o.dataset.shop;
        if (!groups.has(shop)) groups.set(shop, []);
        groups.get(shop).push(o);
      }
    }
    for (const [shop, opts] of groups) {
      const g = el('section', 'cfg-group');
      const sum = opts.reduce((t, o) => t + Number(o.dataset.eur || o.dataset.usd || 0), 0);
      const isUsd = opts.some((o) => o.dataset.usd);
      const h = el('h3', null, (CFG.names || {})[shop] || shop);
      h.append(el('span', null, `${opts.length} part${opts.length > 1 ? 's' : ''}${sum ? ' · ' + (isUsd ? usd(sum) : eur(Math.round(sum * 100) / 100)) : ''}`));
      g.append(h);
      const ul = el('ul', 'cfg-lines');
      const cart = (CFG.cart || {})[shop];
      const canCart = cart && opts.every((o) => o.dataset.v);
      for (const o of opts) {
        const li = el('li');
        const im = $('.cfg-img', o);
        if (im) { const c = im.cloneNode(); c.className = 'l-img'; c.alt = ''; c.loading = 'eager'; li.append(c); } else li.append(el('span', 'l-noimg'));
        li.append(el('span', null, $('.cfg-name', o).firstChild.textContent));
        li.append(el('b', null, $('.cfg-price', o).textContent));
        if (!canCart) { const a = $('.cfg-act a', o).cloneNode(true); a.dataset.pos = 'rig_summary'; const b = el('span', 'l-btn'); b.append(a); li.append(b); }
        ul.append(li);
      }
      g.append(ul);
      if (canCart) {
        const pairs = opts.map((o) => `${o.dataset.v}:1`).join(',');
        const a = $('.cfg-act a', opts[0]).cloneNode(true);
        a.href = cart.tpl.replace('{ids}', cart.enc ? encodeURIComponent(pairs) : pairs);
        a.className = 'btn cfg-buy';
        a.dataset.pos = 'rig_checkout';
        const logo = $('img', a);
        a.textContent = '';
        if (logo) a.append(logo);
        a.append(document.createTextNode(opts.length === 2 ? `Add both to ${cart.name} cart` : opts.length > 2 ? `Add all ${opts.length} to ${cart.name} cart` : `Add to ${cart.name} cart`));
        g.append(a);
      }
      groupsEl.append(g);
    }
    const n = groups.size;
    $('#cfg-shops').textContent = !ids.length ? 'Pick a budget above to start.' : n === 1 ? 'Your rig comes from 1 store: one checkout.' : `Your rig comes from ${n} stores: one checkout per store.`;
    tot = Math.round(tot * 100) / 100;
    $('#cfg-total').textContent = eur(tot);
    $('#cfg-bar-total').textContent = eur(tot);
    $('#cfg-bar').hidden = !ids.length;
    const u = $('#cfg-usd'); u.hidden = !totUsd; u.textContent = totUsd ? `Plus ${usd(Math.round(totUsd * 100) / 100)} at Apex (US store).` : '';
    $('#cfg-amz').hidden = !amz;
    const missing = base ? ['wheel', 'pedals'].filter((k) => !incl.includes(k) && !chosen(k)) : [];
    const w = $('#cfg-warn'); w.hidden = !missing.length; w.textContent = missing.length ? `Add ${missing.join(' and ')} to finish the rig.` : '';
    const hash = ids.length ? `#b=${ids.join(',')}${platform() !== 'pc' ? `&p=${platform()}` : ''}` : '';
    history.replaceState(null, '', location.pathname + location.search + hash);
    for (const btn of $$('[data-preset]')) btn.setAttribute('aria-pressed', String(btn.dataset.preset === ids.join(',')));
  }

  function load(ids, plat) {
    const p = $(`input[name="platform"][value="${plat || 'pc'}"]`); if (p) p.checked = true;
    for (const i of $$('input', form)) i.checked = i.type === 'radio' && i.value === '';
    apply();
    // Two passes: the base first, so wheel and seat options are visible when they are checked.
    for (let pass = 0; pass < 2; pass++) {
      for (const id of ids) { const o = $(`.cfg-opt[data-id="${CSS.escape(id)}"]`, form); if (o && !o.hidden) $('input', o).checked = true; }
      apply();
    }
  }

  // Budget cards: only the builds for the chosen platform.
  const cards = () => { const plat = platform(); for (const b of $$('[data-preset]')) b.hidden = !(b.dataset.plat || 'pc').split(' ').includes(plat); };
  form.addEventListener('change', apply);
  for (const r of $$('input[name="platform"]')) r.addEventListener('change', () => { cards(); apply(); });
  for (const btn of $$('[data-preset]')) btn.addEventListener('click', () => { load(btn.dataset.preset.split(','), platform()); $('#cfg-sum').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
  const m = location.hash.match(/^#b=([a-z0-9,-]+)(?:&p=(pc|ps|xbox))?$/);
  if (m) load(m[1].split(','), m[2]); else apply();
  cards();
}
