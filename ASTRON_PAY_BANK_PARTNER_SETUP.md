# ASTRON Pay — bank/acquiring partner integration

## Current state
The website now displays an ASTRON-branded checkout for Astro Prime (₹950) with UPI, cards and net banking as planned methods. It does **not** accept payments. No bank, acquiring partner, payment aggregator or payment API is connected.

## What is required before live payments
1. An eligible adult/business owner must establish the merchant relationship and complete the partner's onboarding/KYC.
2. Obtain written approval and API documentation from a bank/acquiring partner or authorised payment provider. A normal bank account alone is not a payment gateway.
3. Confirm permitted business category, settlement account, fees, refunds, chargebacks, dispute handling and applicable regulatory obligations with the partner.
4. Implement that partner's server-side order creation, signed callback/webhook verification, idempotency, reconciliation and refund flow. Never trust a browser redirect as proof of payment.
5. Store all credentials only in backend environment variables or a secrets manager. Never put private keys in GitHub Pages or frontend JavaScript.
6. Test sandbox payments, failed payments, duplicate callbacks, refunds and download fulfilment before requesting live activation.

## Planned checkout methods
- UPI
- Credit/debit cards
- Net banking

Availability depends on the contracted partner and its approval. Do not display these as active methods until the partner confirms them.

## Hosting
GitHub Pages can host the static website only. Payment order creation and verification require a separately hosted HTTPS backend with persistent private storage.

## Safety
Do not collect or store customers' card numbers, CVV, UPI PINs, OTPs or banking passwords yourself. Use the partner's approved hosted checkout/tokenised flow. Do not unlock Astro Prime until the backend verifies a successful captured/settled payment using the partner's official verification mechanism.
