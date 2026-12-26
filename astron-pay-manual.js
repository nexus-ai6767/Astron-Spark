(function () {
  'use strict';
  const form = document.getElementById('manualUpiRequestForm');
  if (!form) return;
  const status = document.getElementById('manualUpiRequestStatus');
  const apiBase = (window.ASTRON_PAYMENT_API || '/api').replace(/\/$/, '');
  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const data = new FormData(form);
    const payload = {
      buyerName: String(data.get('buyerName') || '').trim(),
      email: String(data.get('email') || '').trim(),
      utr: String(data.get('utr') || '').trim()
    };
    if (!document.getElementById('upiPaidConfirm').checked) return;
    button.disabled = true;
    status.textContent = 'Submitting your verification request…';
    try {
      const response = await fetch(apiBase + '/manual-orders/create', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not submit your request.');
      status.textContent = 'Request submitted. Your order reference is ' + result.orderRef + '. Save it. Access remains locked until the account holder verifies your payment. Use the same email and reference in the download status form below.';
      const ref = document.getElementById('proOrderId');
      const email = document.getElementById('proStatusEmail');
      if (ref) ref.value = result.orderRef;
      if (email) email.value = payload.email;
      form.reset();
    } catch (error) {
      status.textContent = error.message || 'Could not submit your request. Please try again.';
    } finally {
      button.disabled = false;
    }
  });
})();