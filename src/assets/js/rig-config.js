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
    summary(base, incl);
  }

  function summary(base, incl) {
    const lines = $('#cfg-lines');
    lines.textContent = '';
    let tot = 0, totUsd = 0, amz = false;
    const ids = [];
    for (const st of steps) {
      if (st.hidden) continue;
      const name = $('legend', st).childNodes[1].textContent.trim();
      const picked = $$('input:checked', st).map(optOf).filter((o) => o && o.dataset.id);
      for (const o of picked) {
        ids.push(o.dataset.id);
        if (o.dataset.eur) tot += Number(o.dataset.eur);
        else if (o.dataset.usd) totUsd += Number(o.dataset.usd);
        else amz = true;
        const li = document.createElement('li');
        const s = document.createElement('span'); s.className = 'l-step'; s.textContent = name; li.append(s);
        const im = $('.cfg-img', o); if (im) { const c = im.cloneNode(); c.className = 'l-img'; c.alt = ''; c.loading = 'eager'; li.classList.add('has-img'); s.after(c); }
        const n = document.createElement('span'); n.textContent = $('.cfg-name', o).firstChild.textContent; li.append(n);
        const p = document.createElement('b'); p.textContent = $('.cfg-price', o).textContent; li.append(p);
        const a = $('.cfg-act a', o).cloneNode(true); a.dataset.pos = 'rig_summary';
        const b = document.createElement('span'); b.className = 'l-btn'; b.append(a); li.append(b);
        lines.append(li);
      }
    }
    if (!ids.length) { const li = document.createElement('li'); li.textContent = 'Pick a wheel base to start.'; lines.append(li); }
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

  form.addEventListener('change', apply);
  for (const r of $$('input[name="platform"]')) r.addEventListener('change', apply);
  for (const btn of $$('[data-preset]')) btn.addEventListener('click', () => { load(btn.dataset.preset.split(','), 'pc'); $('#cfg-sum').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
  const share = $('#cfg-share');
  share.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.href); share.textContent = 'Link copied'; } catch { share.textContent = 'Copy the address bar to share'; }
    setTimeout(() => { share.textContent = 'Copy link to this build'; }, 2500);
  });
  const m = location.hash.match(/^#b=([a-z0-9,-]+)(?:&p=(pc|ps|xbox))?$/);
  if (m) load(m[1].split(','), m[2]); else apply();
}
