# ASTRON ID — Supabase setup

The website remains a static GitHub Pages frontend. Authentication is provided by Supabase Auth; no passwords are stored by this website.

## 1. Create a Supabase project
1. Create a free project at https://supabase.com/dashboard.
2. In Project Settings → API, copy the Project URL and `anon` / publishable public key.
3. Edit `auth-config.js` and replace `YOUR_SUPABASE_PROJECT_URL` and `YOUR_SUPABASE_ANON_PUBLIC_KEY`.
4. Never use the `service_role` key in website code or commit it to GitHub.

## 2. Configure authentication URLs
In Supabase → Authentication → URL Configuration:
- Set Site URL to your exact published website origin, e.g. `https://nexus-ai6767.github.io`.
- Add the exact website URL as a Redirect URL, including the repository path if using GitHub Pages, e.g. `https://nexus-ai6767.github.io/Astron-Spark/`.
- For Google login, enable Google in Authentication → Providers → Google and add the Google OAuth Client ID and Client Secret there. Add the Supabase callback URL shown by Supabase to the Google Cloud OAuth client.

## 3. Email confirmation and password reset
Keep email confirmation enabled for production. Configure Supabase SMTP/custom SMTP before launch if you need dependable branded transactional email; default email sending is intended for testing and is rate-limited. Set the password-reset redirect URL to the same published website URL.

## 4. Publish
Upload the changed website files, including `auth.js`, `auth-config.js`, and the updated `index.html` and `style.css`, to the same GitHub Pages repository. Test sign-up, email verification, sign-in, sign-out and password reset in a private browser window.

## Important scope and security
- The original authentication layer provides website account creation and login. The Pro approval and protected download system is implemented separately; follow `PRO_ACCESS_SETUP.md` to deploy its SQL migration and Edge Functions.
- The Supabase anon/publishable key is designed to be public; security comes from Supabase Auth and database Row Level Security, not hiding this key.
- Do not store private keys, payment details, passwords, or service-role credentials in frontend files.
- Google sign-in is shown but will work only after the Google provider and redirect URLs are configured.


## Protected downloads and Pro access
See `PRO_ACCESS_SETUP.md`. Windows releases are delivered from a private Supabase Storage bucket through short-lived signed URLs. Do not add release ZIPs to the public GitHub Pages repository.
