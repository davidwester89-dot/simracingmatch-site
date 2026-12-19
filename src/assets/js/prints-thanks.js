// Thank-you page: shows the payment status of a print order (polls a few times while Mollie reports back).
const box = document.querySelector('.pr-thanks');
const out = document.getElementById('pr-status');
const id = new URLSearchParams(location.search).get('order') || '';
if (box && out) {
  if (!/^[a-z0-9]{8}$/.test(id)) {
    out.textContent = 'We could not find an order number in this link.';
  } else {
    let n = 0;
    const check = async () => {
      n += 1;
      try {
        const r = await fetch(`${box.dataset.api}/order/${id}`);
        const { status } = await r.json();
        if (status === 'paid') { out.textContent = `Payment received. Your order ${id} is on its way to the printer.`; return; }
        if (['canceled', 'expired', 'failed'].includes(status)) { out.textContent = `The payment for order ${id} did not go through. You have not been charged.`; return; }
      } catch (e) { /* retry below */ }
      if (n < 8) setTimeout(check, 2500);
      else out.textContent = `We are still waiting for the payment confirmation for order ${id}. You will get an email from the printer when it ships.`;
    };
    check();
  }
}
