ASTRON WEBSITE — PRO ACCESS EDITION

Preview: serve this folder from a local web server or publish the website files to GitHub Pages.

Before publishing:
1. Apply the SQL migration and deploy the Supabase Edge Functions described in PRO_ACCESS_SETUP.md.
2. Upload verified release files to the private Supabase Storage bucket.
3. Publish the website files but EXCLUDE private-release-staging/ from GitHub Pages.
4. Remove the old public-root JARVIS_PC_RELEASE.zip and JARVIS_STARTER.zip from the live repository.
5. Keep auth-config.js limited to the Supabase project URL and public publishable key. Never publish the service-role key.
