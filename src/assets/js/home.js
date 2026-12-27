// Home page motion (27-12-2026): the setup match one question at a time, the torque slider, the counting rig total and the lap on the shop poster.
// Everything works without this file: all five questions show at once, the slider block shows 12 Nm, the total and the circuit are in the HTML.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const byId = (id) => document.getElementById(id);
const eur = (n) => '€' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const onView = (el, fn, opt) => new IntersectionObserver((es, ob) => es.forEach((e) => fn(e.isIntersecting, ob)), opt).observe(el);

// ---- setup match: one question per screen ----
const form = byId('match-form');
if (form) {
  const sets = [...form.querySelectorAll('fieldset.qcard')];
  const submit = form.querySelector('button[type="submit"]');
  const bar = document.createElement('div');
  bar.className = 'qbar';
  bar.setAttribute('aria-hidden', 'true');
  bar.append(...sets.map(() => document.createElement('i')));
  form.prepend(bar);
  const mk = (txt, cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = txt; return b; };
  const back = mk('Back', 'btn ghost lg');
  const next = mk('Next', 'btn lg');
  submit.before(next);
  submit.after(back);
  let at = 0;
  const done = (i) => !!sets[i].querySelector('input:checked');
  const paint = () => {
    sets.forEach((s, i) => s.classList.toggle('now', i === at));
    [...bar.children].forEach((b, i) => b.classList.toggle('on', i < at || done(i)));
    const last = at === sets.length - 1;
    back.hidden = at === 0;
    next.hidden = last;
    submit.hidden = !last;
    next.disabled = !done(at);
    for (const b of [back, next, submit]) b.style.display = b.hidden ? 'none' : '';
    next.style.opacity = next.disabled ? '.35' : '';
  };
  const go = (i, focus) => {
    at = Math.max(0, Math.min(sets.length - 1, i));
    paint();
    if (focus) (sets[at].querySelector('input:checked') || sets[at].querySelector('input')).focus({ preventScroll: true });
  };
  // A tap or click moves on by itself; arrow keys only change the answer, so keyboard users press Next.
  let tap = 0;
  document.addEventListener('pointerdown', () => { tap = Date.now(); }, true);
  form.addEventListener('change', (e) => {
    paint();
    const i = sets.indexOf(e.target.closest('fieldset'));
    if (i === at && i < sets.length - 1 && (!e.isTrusted || Date.now() - tap < 900)) setTimeout(() => { if (at === i) go(i + 1); }, e.isTrusted ? 240 : 0);
  });
  next.addEventListener('click', () => { if (done(at)) go(at + 1, true); });
  back.addEventListener('click', () => go(at - 1, true));
  form.classList.add('is-steps');
  paint();
}

// ---- torque slider ----
const range = byId('tq-r');
if (range) {
  const { say, near, bases } = JSON.parse(byId('tq-data').textContent);
  const wrap = byId('tq'), dots = [...wrap.querySelectorAll('.tq-dots i')], wheel = wrap.querySelector('.tq-wheel img');
  const lo = Number(range.min), hi = Number(range.max);
  let prev = Number(range.value), settle;
  const show = (nm) => {
    byId('tq-nm').textContent = nm;
    byId('tq-say').textContent = say.find(([m]) => nm <= m)[1];
    const hit = bases.filter(([n]) => Math.abs(n - nm) <= near);
    byId('tq-have').textContent = hit.length ? `${hit.length} wheel base${hit.length > 1 ? 's' : ''} around ${nm} Nm, from ${eur(Math.min(...hit.map((b) => b[1])))}` : `No wheel base around ${nm} Nm in our table`;
    range.style.setProperty('--p', `${((nm - lo) / (hi - lo)) * 100}%`);
    range.setAttribute('aria-valuetext', `${nm} Nm`);
    dots.forEach((d) => d.classList.toggle('on', Math.abs(d.dataset.nm - nm) <= near));
  };
  const turn = (a) => { if (!calm) wheel.style.setProperty('--a', `${a}deg`); };
  range.addEventListener('input', () => {
    const nm = Number(range.value);
    show(nm);
    // The wheel swings the way you drag and springs back to centre, harder with more torque.
    turn(Math.sign(nm - prev) * Math.min(95, 14 + nm * 2.3));
    prev = nm;
    clearTimeout(settle);
    settle = setTimeout(() => turn(0), 170);
  });
  // One small nudge when the block comes into view, so it is clear that it moves.
  if (!calm) onView(wrap, (seen, ob) => { if (!seen) return; ob.disconnect(); turn(-32); setTimeout(() => turn(24), 260); setTimeout(() => turn(0), 520); }, { threshold: 0.5 });
}

// ---- rig total counts up once ----
const sum = byId('rig-sum');
if (sum && !calm) onView(sum, (seen, ob) => {
  if (!seen) return;
  ob.disconnect();
  const end = Number(sum.dataset.eur), t0 = performance.now(), ms = 1300;
  const tick = (t) => { const p = Math.min(1, (t - t0) / ms); sum.textContent = eur(end * (1 - (1 - p) ** 4)); if (p < 1) requestAnimationFrame(tick); else sum.textContent = eur(end); };
  requestAnimationFrame(tick);
}, { threshold: 0.6 });

// ---- shop poster: a car draws the lap, then the next circuit ----
const lap = byId('lap');
if (lap && !calm) {
  const laps = JSON.parse(byId('lap-data').textContent);
  const [bg, line] = lap.querySelectorAll('path'), car = lap.querySelector('circle'), name = byId('lap-name');
  let i = 0, len = 0, t0 = 0, raf = 0;
  const DRAW = 4200, REST = 1300;
  const load = () => {
    const c = laps[i];
    bg.setAttribute('d', c.d); line.setAttribute('d', c.d);
    len = line.getTotalLength();
    line.style.strokeDasharray = `${len} ${len}`;
    name.textContent = c.n + ' ';
    const k = document.createElement('span'); k.textContent = c.k; name.append(k);
    t0 = performance.now();
  };
  const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
  const step = (t) => {
    const p = Math.min(1, Math.max(0, (t - t0) / DRAW)), d = len * ease(p);
    line.style.strokeDashoffset = len - d;
    const pt = line.getPointAtLength(d);
    car.setAttribute('cx', pt.x); car.setAttribute('cy', pt.y);
    if (t - t0 > DRAW + REST) { i = (i + 1) % laps.length; load(); }
    raf = requestAnimationFrame(step);
  };
  onView(lap, (seen) => {
    cancelAnimationFrame(raf);
    if (seen) { load(); raf = requestAnimationFrame(step); }
  }, { threshold: 0.25 });
}
