# ASTRON Pay — manual UPI payment requests and approval

## What this adds
- Customer submits name, email and UPI transaction reference after paying ₹599.
- Backend creates a pending order and emails `PAYMENT_NOTIFY_EMAIL` (default `astron6767@gmail.com`).
- Administrator checks the actual incoming payment in the merchant/bank account.
- Administrator approves or rejects the order at `/payment-admin.html`.
- Approval changes the order to `paid`; the existing order-status/download endpoint then issues the protected Astro Prime download link to the matching order reference and email.

This is manual review, not automatic bank verification. A UTR or screenshot submitted by a customer is only a lookup aid, never proof of payment. Never approve unless the actual ₹599 credit is visible in the authorised merchant account.

## Backend setup
1. Deploy `server.js` on a public HTTPS Node.js 20+ host with persistent private `DATA_DIR` storage.
2. Run `npm install` and `npm start`.
3. Configure `SITE_ORIGIN`, `DATA_DIR`, `PRODUCT_ZIP`, and `ASTRO_PRIME_PRICE_PAISE=59900`. The uploaded Astro Prime archive is included at `private-data/astro-prime-windows.zip`; set `DATA_DIR` to this private directory (or move the file to your chosen private persistent volume) and `PRODUCT_ZIP` to its absolute path.
4. Configure SMTP variables. For Gmail SMTP, use an authorized sender account and its app password where Google makes that option available. The notification recipient remains `astron6767@gmail.com`. Do not put an email password or app password in website JavaScript or commit it to Git.
5. Set `ADMIN_APPROVAL_TOKEN` to a long, random secret on the backend only. Do not use the Gmail password as this token.
6. Set `PAYMENT_NOTIFY_EMAIL=astron6767@gmail.com`.
7. Set `window.ASTRON_PAYMENT_API` in `payment-config.js` to the backend origin plus `/api` if the API is hosted separately.
8. Install the private Astro Prime ZIP at the configured `PRODUCT_ZIP` path. Do not put the paid ZIP in the public static website repository.

## Administrator workflow
1. Open the private `/payment-admin.html` page.
2. Enter the backend-only `ADMIN_APPROVAL_TOKEN` and the order reference from the notification email.
3. Independently verify the real incoming ₹599 payment in the merchant/bank transaction history.
4. Only then click **Approve & unlock download**. Otherwise reject the request.
5. Customer checks out with the same email and order reference in the website's download status form.

## Important scope
This implementation approves the Astro Prime download through the existing payment order system. It does not create or update a separate Supabase ASTRON ID entitlement. If the product's in-app Pro features are controlled by the separate Supabase entitlement system, that system needs its own secure entitlement integration.

## Deployment separation — critical
- The `private-data/` folder contains the paid Astro Prime ZIP and order records. It is excluded by `.gitignore`.
- Do not upload `private-data/` to GitHub Pages, a public Git repository, or any public static hosting. Deploy the Node.js backend and this private folder only to a private backend host with persistent disk/object storage.
- Deploy the public frontend separately. Point `window.ASTRON_PAYMENT_API` in `payment-config.js` to the HTTPS backend `/api` URL.

## Security
- Use HTTPS only.
- Keep SMTP credentials and `ADMIN_APPROVAL_TOKEN` in backend environment variables.
- Do not share the admin token or admin page with customers.
- Keep `DATA_DIR` private and persistent; back it up.
- Restrict access to the merchant account to its authorized adult account holder.
- The backend validates order reference/email and grants download only after server-side admin approval.
