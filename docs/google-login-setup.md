# Google login setup
Google sign-in uses the existing Supabase Google provider with authorization code + PKCE via Chrome identity. No client secret or Google password in the extension. Disabled until the exact extension redirect is registered.
1. Upload as an unpublished Chrome Web Store draft to obtain stable ID and matching public manifest key for unpacked tests.
2. In DocNexa Cloud Authentication > URL Configuration append https://<stable-extension-id>.chromiumapp.org/docnexa-auth to Redirect URLs. Preserve Site URL and existing Android redirects. Verify the Google web OAuth client has https://xayptkukxsmogxsnpnpa.supabase.co/auth/v1/callback authorized. Do not use wildcard redirects.
3. Set googleRedirectUrl in billing-config.js to that exact URL and rebuild. Verify the installed ID matches.
4. Test real Google consent, existing UID, cancellation and membership status. Drive OAuth and live checkout remain separate. No existing Android account or provider changed.
