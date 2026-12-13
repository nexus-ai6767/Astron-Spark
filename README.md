# ASTRON website

Static site (HTML, CSS, vanilla JS). Publish the website files from this folder to the root of your GitHub Pages repository. Do not publish `private-release-staging/`; it contains release ZIPs intended for private Supabase Storage upload. The `supabase/` folder is deployment source, not website content.

## Things to edit
- `site-config.js` — version, GitHub repo for live counts, real testimonials, real Android screenshot file names.
- `python update-site.py` — refreshes size / SHA-256 / date for each zip and `checksums.txt`. Run it whenever you replace a zip.
- `python update-site.py --domain yourdomain.com` — replaces the `your-domain-here.com` placeholder everywhere.
- `privacy.html`, `terms.html`, `refund.html` — drafts. Add your legal name/address and have them reviewed. Confirm the refund terms.

## Backend (optional, for the website assistant only)
`npm install`, copy `.env.example` to `.env`, then `npm start`. See `server.js`.

## ASTRON ID authentication
See `AUTHENTICATION_SETUP.md` to connect the website's email/password, email verification, password reset and Google sign-in UI to Supabase. The site is not connected until you enter your own Supabase project URL and public anon key in `auth-config.js` and configure redirect/provider settings.


## ASTRON Pro approval and protected downloads
See `PRO_ACCESS_SETUP.md` and `supabase/migrations/` for the Supabase SQL, Edge Functions, private Storage setup and deployment checklist.
