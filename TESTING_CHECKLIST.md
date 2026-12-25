# ASTRON Pro access — testing checklist

## Before testing
- [ ] SQL migration applied successfully.
- [ ] `astron-releases` bucket is private.
- [ ] Edge Function secrets configured without exposing the service-role key.
- [ ] All four Edge Functions deployed with JWT verification enabled.
- [ ] Existing Free/Starter ZIPs uploaded under their original object names after confirming the package contents.
- [ ] Actual Pro ZIP uploaded as `ASTRON-Pro.zip` before testing Pro download.
- [ ] Optional Android APK uploaded as `ASTRON-Android.apk` before testing Android download.
- [ ] `private-release-staging/` excluded from GitHub Pages publishing.

## Authentication regression
- [ ] Email/password signup works.
- [ ] Email verification works.
- [ ] Email/password login and logout work.
- [ ] Google OAuth login works and returns to the site.
- [ ] Forgot-password flow works.
- [ ] Session survives reload and status survives logout/login.

## User access
- [ ] Signed-out click on Downloads opens ASTRON ID sign-in/create-account modal.
- [ ] Signed-out user cannot see the actual download list or obtain a download URL.
- [ ] Unverified user is asked to verify email before downloads/Pro request.
- [ ] Verified user can download Free and Starter packages.
- [ ] Verified user can download Android only if its private Storage object exists.
- [ ] User can create one pending Pro request.
- [ ] Repeated clicks do not create duplicate pending requests.
- [ ] User sees pending/approved/rejected/revoked state after a fresh login.
- [ ] User A cannot read User B's request or entitlement.
- [ ] User cannot directly update request status or insert/update entitlements.

## Administrator access
- [ ] Non-admin direct visit to `admin.html` is denied by the Edge Function.
- [ ] Configured admin UID can access the dashboard.
- [ ] Counts show registered users, pending requests, active Pro users and rejected requests.
- [ ] Request rows show email, UID, request date and status.
- [ ] Approve updates request, entitlement, reviewer UID and review timestamp atomically.
- [ ] Reject updates request without granting entitlement.
- [ ] Revoke changes entitlement to revoked and blocks new Pro signed URLs.
- [ ] Each admin action creates an audit log row.

## Download security
- [ ] Bucket is not public and no authenticated/anon Storage read policy exists.
- [ ] Free requires a valid verified JWT.
- [ ] Pro requires an active `astron_pro` entitlement.
- [ ] Pending/rejected/revoked users receive no Pro URL.
- [ ] Signed URLs expire after 90 seconds.
- [ ] Revocation blocks new URLs immediately; previously issued signed URLs remain usable until their short expiry.
- [ ] No release ZIP or service-role secret is present in the public GitHub Pages root/repository.

## Regression / static checks
- [ ] Existing animations, localization, mobile layout, assistant, docs and legal pages still load.
- [ ] Node syntax checks pass for browser scripts and optional `server.js`.
- [ ] `python update-site.py` updates release metadata using `private-release-staging/`.
- [ ] Confirm existing Android public GitHub release asset is removed/privated separately if it must no longer be accessible by its old URL.

## Astro Prime Razorpay checkout
- [ ] Backend is deployed on HTTPS with persistent private order storage.
- [ ] `payment-config.js` points to the deployed API `/api` base.
- [ ] Razorpay Test Mode Key ID, Key Secret and webhook secret are set only in backend environment variables.
- [ ] `order.paid` webhook is configured and its signing secret matches the backend environment.
- [ ] Checkout always creates a server-side ₹950 INR order.
- [ ] Successful checkout signature is verified server-side against the stored Razorpay order ID.
- [ ] Payment is fetched from Razorpay and only `captured` payments unlock Astro Prime.
- [ ] Altered signatures, order IDs, amounts, currencies and mismatched email/order lookups are rejected.
- [ ] A paid order receives a short-lived secure download link; an unpaid order never receives one.
- [ ] Actual Astro Prime ZIP is stored outside the public website repository at the configured private `PRODUCT_ZIP` path.
- [ ] Test payment, webhook delivery, download, expiry and retry flows before switching to Live Mode.
