# DocNexa 2.1.4 Account UI
Separate Login / Sign up entry, signup password confirmation, email confirmation and resend, Google sign-in, and account logout. Sign-in is now independent of membership service availability; paid tools still fail closed. Existing Supabase confirmation configuration and Google OAuth allowlist remain unchanged. Real signup email delivery and registered-ID OAuth remain to be tested. Password recovery uses existing Android account recovery/support, not an implemented Chrome reset flow. No public payment activation.

## Custom domain and email
Owner reports Resend SMTP configuration saved. Public signup email delivery remains unverified. The new support and policy URLs use https://toolnexaai.com/docnexa/; existing Supabase auth endpoints and extension OAuth redirect stay unchanged. No SMTP credentials are bundled. Public PayPal checkout and remote AI remain disabled.
