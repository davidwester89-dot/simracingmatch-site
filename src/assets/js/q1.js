// Question 1 above the fold on the home page: preselect that answer in the setup match, then go to question 2.
const form = document.getElementById('match-form');
if (form) document.querySelectorAll('[data-pre]').forEach((a) => a.addEventListener('click', () => {
  const [k, v] = a.dataset.pre.split('=');
  const el = form.querySelector(`input[name="${k}"][value="${v}"]`);
  if (!el) return;
  el.checked = true;
  el.dispatchEvent(new Event('change', { bubbles: true }));
  const next = form.querySelectorAll('fieldset')[1];
  if (next) setTimeout(() => next.querySelector('input').focus({ preventScroll: true }), 300);
}));
