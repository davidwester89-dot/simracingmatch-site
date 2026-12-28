// Withdrawal form (art. 6:230oa BW), shared by /prints/withdraw/ and the GoodFellas shop bundle.
const TXT = {
  en: { fields: 'Please fill in your name, your order number (or product and date) and a valid email address.', wait: 'One moment…', down: 'Sending did not work. Please try again, or email your withdrawal to info@simracingmatch.com. That is just as valid.',
    ok: (at, mail) => `We received your withdrawal on ${at}. We are sending a confirmation to ${mail}. Nothing in your inbox within an hour? Check your spam folder or email info@simracingmatch.com.` },
  nl: { fields: 'Vul je naam, je bestelnummer (of product en datum) en een geldig e-mailadres in.', wait: 'Een moment…', down: 'Versturen lukte niet. Probeer het nog eens, of mail je herroeping naar info@simracingmatch.com. Dat is net zo geldig.',
    ok: (at, mail) => `We hebben je herroeping ontvangen op ${at}. We sturen een bevestiging naar ${mail}. Na een uur nog niets binnen? Kijk in je spam of mail naar info@simracingmatch.com.` },
};
export function startWithdraw() {
  const form = document.getElementById('sl-form');
  if (!form) return;
  const lang = form.dataset.lang === 'nl' ? 'nl' : 'en', T = TXT[lang], msg = document.getElementById('sl-msg'), btn = form.querySelector('button');
  const label = btn.textContent, val = (n) => form.elements[n].value.trim();
  const order = new URLSearchParams(location.search).get('order');
  if (order && /^[a-z0-9]{8}$/.test(order)) form.elements.order.value = order; // link in the order email
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.textContent = '';
    const bad = ['name', 'order', 'email'].find((n) => !val(n) || (n === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val(n))));
    if (bad) { msg.textContent = T.fields; form.elements[bad].focus(); return; }
    btn.disabled = true; btn.textContent = T.wait;
    try {
      const r = await fetch(form.dataset.api + '/withdraw', { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ site: form.dataset.site, lang, name: val('name'), order: val('order'), email: val('email'), website: form.elements.website.value }) });
      const d = await r.json();
      if (!r.ok || !d.at) throw new Error('down');
      const at = new Date(d.at).toLocaleString(lang === 'nl' ? 'nl-NL' : 'en-GB', { dateStyle: 'long', timeStyle: 'short' });
      const p = document.createElement('p');
      p.className = 'sl-ok'; p.tabIndex = -1; p.setAttribute('role', 'status'); p.textContent = T.ok(at, val('email'));
      form.replaceWith(p); p.focus();
    } catch (ex) { msg.textContent = T.down; btn.disabled = false; btn.textContent = label; }
  });
}
