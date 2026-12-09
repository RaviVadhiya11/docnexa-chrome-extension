# DocNexa Chrome cloud integration — verification pending

The Android app source identifies a Supabase project different from the currently connected project. No change has been made to the Android repository or either database. Do not point the extension at the unrelated project.

1. Connect the existing DocNexa Supabase project (ref xayptkukxsmogxsnpnpa) to the developer tooling. Verify private docnexa-pdfs bucket and authenticated own-folder RLS, account deletion and confirmed email.
2. Verify the deployed docnexa-ai Edge Function, authenticated requests, CORS, rate limits, cost quotas, retention/disclosure and server-only model credentials. Add explicit consent before transmitting selected document text. Do not ship secrets.
3. For Drive, obtain stable Chrome Web Store extension ID, configure a Chrome Extension OAuth client with drive.file and test consent, revocation, upload and restore. Android OAuth clients cannot be reused.
4. For Premium, choose web checkout and backend-verified entitlements. Android Play Billing is not a Chrome payment integration. Do not sell until end-to-end purchase, renewal, cancellation and restore pass.
5. Update the public privacy and account deletion pages before enabling any remote feature. Local tools remain available without accounts.

No placeholder buttons or pretend cloud success responses are included.
