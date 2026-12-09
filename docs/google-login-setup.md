# Google login setup
Google sign-in uses the existing Supabase Google provider with authorization code + PKCE via Chrome identity. No client secret or Google password in the extension. Disabled until the exact extension redirect is registered.
1. Upload as an unpublished Chrome Web Store draft to obtain stable ID and matching public manifest key for unpacked tests.
2. In DocNexa Cloud Authentication > URL Configuration append https://<stable-extension-id>.chromiumapp.org/docnexa-auth to Redirect URLs. Preserve Site URL and existing Android redirects. Verify the Google web OAuth client has https://xayptkukxsmogxsnpnpa.supabase.co/auth/v1/callback authorized. Do not use wildcard redirects.
3. Set googleRedirectUrl in billing-config.js to that exact URL and rebuild. Verify the installed ID matches.
4. Test real Google consent, existing UID, cancellation and membership status. Drive OAuth and live checkout remain separate. No existing Android account or provider changed.

## Assigned store ID
The owner's Chrome Web Store draft shows ID daienhbopkfhbaoablbbocoimmjlpmmd. Version 2.1.1 binds the login client to https://daienhbopkfhbaoablbbocoimmjlpmmd.chromiumapp.org/docnexa-auth. Owner must append the exact URL to Supabase redirect allowlist and preserve Android redirects; this dashboard setting and actual Google consent remain unverified. Upload the new ZIP as a package update to the SAME draft, not a new item. Direct Drive OAuth separately requires a Chrome Extension OAuth client registered for this ID; no client secret is needed in the extension. Do not activate public billing or AI until live tests pass.

## Drive configuration v2.1.2
Google Drive API and Chrome OAuth client creation are confirmed by owner screenshots. The manifest now includes the supplied public client ID and only drive.file scope, and runtime checks require the assigned store ID. Owner must confirm Data Access scope, consent audience/test-user settings, and real Google authorization, upload and restore before public release. No Android configuration changed. For local testing, use the matching public key from the same store draft; other unpacked IDs remain disabled. No client secret is required.
