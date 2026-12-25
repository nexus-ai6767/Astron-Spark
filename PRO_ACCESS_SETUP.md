# ASTRON Pro access + protected downloads

This implementation extends the existing static website. Supabase Auth remains the identity provider; all privileged work runs in Supabase Edge Functions.

## Existing project structure inspected
- `index.html`, `style.css`, `script.js`: existing marketing site and download UI.
- `auth.js`, `auth-config.js`: existing ASTRON ID Supabase Auth implementation.
- `core.js`, `fx*.js`, `i18n.js`, `astron-assistant.js`: existing effects, localization and assistant; preserved.
- `server.js`: Node-based website assistant and Razorpay Astro Prime checkout/delivery service. Astro Prime checkout uses the `/api/orders/create`, `/api/orders/verify`, `/api/orders/status`, and `/api/razorpay/webhook` routes. Supabase Pro access requests in the authenticated download portal remain a separate entitlement workflow.

## 1. Apply database migration
Open Supabase Dashboard → SQL Editor → New query. Paste and run `supabase/migrations/202612130001_astron_pro_access.sql`.
The migration seeds administrator UID `23c6c8a4-792c-46e1-976e-f3d90f209c7e` in `astron_admins`. The corresponding Auth user must already exist.

## 2. Configure Edge Function secrets
Supabase Dashboard → Edge Functions → Secrets. Set:
- `SUPABASE_URL` = `https://scymclhumpktxolexpja.supabase.co`
- `SUPABASE_ANON_KEY` = the existing public publishable/anon key (safe to use server-side)
- `SUPABASE_SERVICE_ROLE_KEY` = your project's service-role secret (never commit or place in frontend files)
- `ASTRON_ADMIN_UID` = `23c6c8a4-792c-46e1-976e-f3d90f209c7e`

Do not place the service-role key in this ZIP's frontend files, GitHub Pages repository, or browser configuration.

## 3. Deploy Edge Functions
From this project folder, install the Supabase CLI and authenticate it. Then run:

```bash
supabase link --project-ref scymclhumpktxolexpja
supabase functions deploy pro-access-request
supabase functions deploy my-access
supabase functions deploy protected-download
supabase functions deploy pro-admin
```

The `supabase/config.toml` keeps JWT verification enabled. Each function also validates the JWT using Supabase Auth; admin operations additionally compare the user UID against both the server secret and the protected `astron_admins` table.

## 4. Upload release files to private Storage
The migration creates a private bucket named `astron-releases`. In Supabase Dashboard → Storage → `astron-releases`, upload release objects with these exact names:
- `JARVIS_PC_RELEASE.zip` — the existing PC release currently shown as the Free Windows download on the site.
- `JARVIS_STARTER.zip` — the existing starter/source edition.
- `ASTRON-Pro.zip` — the actual Pro release (not present as a Pro release in the inspected ZIP).
- `ASTRON-Android.apk` — optional Android APK; the existing APK was linked to a public GitHub release, so upload a verified APK here before using the new protected button.

Do not upload release files to a public bucket. Do not keep copies in the public GitHub Pages root. The inspected ZIP contains `JARVIS_PC_RELEASE.zip` and `JARVIS_STARTER.zip`, staged under their original names in `private-release-staging/`. Their embedded READMEs still identify them as JARVIS packages. Confirm they are the intended current Free/Starter releases before uploading; do not treat renaming the objects as rebranding the binaries. The archive does not contain a verified ASTRON Pro package or Android APK binary.

## 5. Publish static website
Publish the website files from this folder to the existing GitHub Pages repository. Keep `auth-config.js` with the existing project URL and public publishable key. Delete the old public-root `JARVIS_PC_RELEASE.zip` and `JARVIS_STARTER.zip` from the GitHub Pages repository when publishing. Do not upload `private-release-staging/` to GitHub Pages (it contains the release ZIPs for private Storage upload). Do not publish service-role credentials. The `admin.html` dashboard can be linked privately or visited directly; server-side authorization remains mandatory.

## 6. Configure authentication redirect URLs
In Supabase → Authentication → URL Configuration, preserve your existing Site URL and add the exact published GitHub Pages URL (including repository path) to Redirect URLs. Keep Google OAuth provider settings as currently configured.

## Behavior
- Free, Starter and Android download buttons require a verified signed-in ASTRON ID and request a 90-second signed URL from private Storage.
- Pro access is requested with one button. A partial unique index prevents duplicate pending requests.
- Users can read only their own request and entitlement rows. RLS prevents client-side status changes or entitlement grants.
- Admin actions are executed through `pro-admin`, validated against the configured UID and protected admin table, and committed in one PostgreSQL transaction with an audit entry.
- Revocation changes the entitlement to `revoked`; subsequent Pro signed-URL requests are rejected.

## Important storage limitation
A signed URL remains usable until its short expiry (90 seconds). Revocation blocks new signed URLs immediately; it cannot invalidate a signed URL that was already issued. Keep expiry short and do not share signed URLs.

## Test checklist
1. Existing email/password signup, verification, login, Google OAuth, reset and logout still work.
2. Signed-out user clicks a Windows download → ASTRON ID modal opens; no storage URL is returned.
3. Verified normal user downloads Free and Starter successfully.
4. Normal user submits Pro request → one pending row appears; repeated request does not create another pending row.
5. User A cannot read User B's requests or entitlements; direct update/insert of approved entitlement fails under RLS.
6. Non-admin calls to `pro-admin` are rejected even if they manually open `admin.html`.
7. Configured admin sees counts, email, UID, request date and statuses.
8. Approve → request becomes approved, active entitlement is granted, reviewer and timestamp are recorded, audit row is written.
9. Reject → request becomes rejected, no entitlement is granted, audit row is written.
10. Revoke → entitlement becomes revoked, Pro URL generation returns 403, audit row is written.
11. Free downloads remain available to authenticated users; Pro downloads remain blocked until active entitlement exists.
12. Confirm the private bucket is not public and release objects are absent from the public GitHub Pages repository.

## Known deployment prerequisites
This ZIP does not deploy anything to Supabase or GitHub. SQL migration, Edge Function secrets/deployment and private Storage uploads require dashboard/CLI actions by the project owner. The Pro binary was not included in the inspected archive, so a real Pro download cannot work until that release is uploaded.
