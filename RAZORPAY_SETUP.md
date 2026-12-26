# Astro Prime — Razorpay setup

The manual UPI/UTR flow has been replaced by Razorpay Standard Checkout. The website frontend is static, so the Node API in `server.js` must run on a public HTTPS server. GitHub Pages cannot run this backend.

## What the integration does

- Creates a Razorpay order on the server for the fixed Astro Prime price (₹599 / 59900 paise). The browser cannot set the amount.
- Opens Razorpay Standard Checkout using the public Key ID.
- Verifies the Checkout HMAC signature on the server using the original order ID stored in the server order record.
- Fetches the payment from Razorpay and only marks the order paid when its status is `captured` and amount/currency/order match.
- Accepts signed `order.paid` webhooks as a second confirmation channel.
- Issues a short-lived download token only for paid orders.

## Deploy the backend

1. Deploy this folder's Node service to a server that supports Node.js 20+ and HTTPS. Keep the `DATA_DIR` on persistent private storage; do not use an ephemeral filesystem for `orders.json`.
2. Install dependencies with `npm install` and start with `npm start`.
3. Configure environment variables from `.env.example`: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `DATA_DIR`, `PRODUCT_ZIP`, and `SITE_ORIGIN`. `SITE_ORIGIN` must be the exact website origin, for example `https://nexus-ai6767.github.io` (origin only; no repository path).
4. Put the actual Astro Prime ZIP at the private `PRODUCT_ZIP` path. Never place the paid ZIP in the public GitHub Pages repository.
5. Edit `payment-config.js` and set `window.ASTRON_PAYMENT_API` to the backend API origin plus `/api` (for example `https://api.example.com/api`). Do not put Razorpay secrets there.

## Razorpay Dashboard configuration

1. The merchant account owner must complete Razorpay's onboarding/KYC and generate API keys in Test Mode first.
2. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` on the backend host only. Never commit the secret or put it in browser code.
3. Configure a webhook pointing to `https://YOUR-API-HOST/api/razorpay/webhook`, using the same value as `RAZORPAY_WEBHOOK_SECRET`. Subscribe to `order.paid`.
4. Test checkout and delivery using Razorpay Test Mode. After successful testing and the provider's approval, replace the keys with Live Mode keys in the backend environment.
5. Enable automatic payment capture in the Razorpay Dashboard. This integration deliberately does not unlock an order that remains only `authorized`.

## Important deployment notes

- The frontend defaults to `/api`; this works only if the API is hosted on the same origin. For a separate backend host, set `window.ASTRON_PAYMENT_API` to its `/api` URL in the website's configuration.
- The current website is deployed as a static GitHub Pages site. You must deploy the Node backend separately and configure the API URL before checkout can work publicly.
- Keep the `DATA_DIR` persistent and private, back it up securely, and monitor the service. For a larger store, move JSON order storage to a transactional database.
- An eligible adult account holder/business owner must own and configure the payment merchant account and its credentials. Do not share dashboard passwords, OTPs or API secrets.

## Test checklist

- Missing Razorpay credentials: order creation fails safely; no checkout is opened.
- Order creation always uses ₹599 and INR.
- Tampered amount, order ID, email or signature is rejected.
- An authorized but uncaptured payment does not unlock the download.
- Duplicate verification/webhook delivery does not create duplicate orders or alter the amount.
- Only a paid order with matching order reference and email gets a time-limited download URL.
- Missing private ZIP returns a clear server error and does not expose a filesystem path.
- Browser never receives `RAZORPAY_KEY_SECRET` or webhook secret.
