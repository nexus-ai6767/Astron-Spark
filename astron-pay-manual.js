(function () {
  'use strict';
  const form = document.getElementById('manualUpiRequestForm');
  if (!form) return;

  const status = document.getElementById('manualUpiRequestStatus');
  const apiBase = (window.ASTRON_PAYMENT_API || '').replace(/\\/$/, '');

  form.addEventListener('submit', async function (event) {
    event.preventDefault();

    const button = form.querySelector('button[type="submit"]');
    const data = new FormData(form);
    const payload = {
      customerName: String(data.get('buyerName') || '').trim(),
      customerEmail: String(data.get('email') || '').trim(),
      upiReference: String(data.get('utr') || '').trim()
    };

    const paidConfirm = document.getElementById('upiPaidConfirm');
    if (!paidConfirm || !paidConfirm.checked) {
      status.textContent = 'Please confirm the payment checkbox before submitting.';
      return;
    }

    if (!apiBase) {
      status.textContent = 'Payment service is not configured. Please contact ASTRON support.';
      return;
    }

    button.disabled = true;
    status.textContent = 'Submitting your verification request…';

    try {
      const response = await fetch(apiBase + '/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Could not submit your request. Please try again.');
      }

      const orderId = result.orderId;
      status.textContent = 'Request submitted. Your order ID is ' + orderId +
        '. Save it. Payment remains pending until the account holder independently verifies the transaction.' +
        (result.notificationSent ? ' The administrator was notified by email.' :
          ' The order was saved, but the administrator email notification was not sent.');

      const ref = document.getElementById('proOrderId');
      const email = document.getElementById('proStatusEmail');
      if (ref) ref.value = orderId;
      if (email) email.value = payload.customerEmail;

      form.reset();
    } catch (error) {
      status.textContent = error.message || 'Could not submit your request. Please try again.';
    } finally {
      button.disabled = false;
    }
  });
})();
