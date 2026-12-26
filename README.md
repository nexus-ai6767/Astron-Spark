# ASTRON website

Static site (HTML, CSS, vanilla JS). Upload every file in this folder to the root of your GitHub repo; there are no sub-folders.

## Things to edit
- `site-config.js` — version, GitHub repo for live counts, real testimonials, real Android screenshot file names.
- `python update-site.py` — refreshes size / SHA-256 / date for each zip and `checksums.txt`. Run it whenever you replace a zip.
- `python update-site.py --domain yourdomain.com` — replaces the `your-domain-here.com` placeholder everywhere.
- `privacy.html`, `terms.html`, `refund.html` — drafts. Add your legal name/address and have them reviewed. Confirm the refund terms.

## Backend (required for Astro Prime payments and the assistant)
`npm install`, configure the server environment from `.env.example`, then `npm start`. The backend must run on a public HTTPS host with persistent private storage. Set the frontend API URL in `payment-config.js` and see `RAZORPAY_SETUP.md` before deployment.

## ASTRON ID authentication
See `AUTHENTICATION_SETUP.md` to connect the website's email/password, email verification, password reset and Google sign-in UI to Supabase. The site is not connected until you enter your own Supabase project URL and public anon key in `auth-config.js` and configure redirect/provider settings.


## ASTRON Pay status
The current website contains an ASTRON-branded, partner-ready checkout shell only. It is not connected to Razorpay or any other payment processor and cannot accept payments. See `ASTRON_PAY_BANK_PARTNER_SETUP.md` for the requirements to connect an eligible bank/acquiring partner.


## UPI QR checkout (₹599)
The Astro Prime checkout currently displays a fixed-amount UPI QR and UPI intent. This is not automatic payment verification: do not unlock downloads from screenshots or customer-entered UTRs. Read `ASTRON_PAY_BANK_PARTNER_SETUP.md` before publishing; confirm the account is authorised for commercial collections.
