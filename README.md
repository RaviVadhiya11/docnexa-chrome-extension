# DocNexa – PDF Scanner & Editor (Chrome)
Version 1.8.0. Browser adaptation of the Android DocNexa home screen (Royal Blue / Light Blue, Quick Access, Smart Scanner, colored cards and Android branding).

Build the packaged extension via **Actions → Build Chrome Extension → Run workflow**. Download the artifact, extract the outer archive, then use the inner ZIP for Chrome Web Store or extract it for Load unpacked on desktop Chrome. The build bundles PDF-lib 1.17.1 locally. No remote scripts are executed by the extension.

Tools: Images to PDF, document photo scanner (filters/rotation), image-based Text to PDF, image compressor, resizer, converter, PDF viewer, visible tab screenshot, merge, split, page extract/reorder, rotate, watermark, visual signature, PDF parse/page count, passport photo crop, basic invoice maker.

Not implemented: Android ML Kit auto-crop, full PDF content editing, layout-preserving Office conversion, redaction, true digital signatures, Google Drive, Supabase login, ads and Premium billing. No fake buttons. All tools currently local/free. The Android app is unchanged.

Before publishing, test every workflow on real desktop Chrome. A green package build does not certify browser functionality. Review the privacy policy and store disclosures.

## Version 1.2.0
Adds My Documents, Trash with restore and delete, passphrase-encrypted Doc Locker, save output to library, PDF structural optimizer, PDF-to-JPG ZIP, PDF-to-text, text-only PDF-to-DOCX, PDF text overlay, 4K/8K long-edge interpolation and simple uniform-background removal. Existing tools remain. PDF.js, fflate and pdf-lib are packaged locally. No external calls at runtime. The library is local to this browser profile, with unencrypted filenames and metadata; keep backups. A forgotten passphrase cannot be recovered. Not AI segmentation or AI upscale. PDF optimizer is not lossy image compression. Office layout preservation, AI assistant, PDF password protection/redaction, cloud sync, account login and billing remain unimplemented. Real browser testing required.

## Version 1.3.0
Adds 6 local tools: English image OCR, scanned PDF to text (up to 10 pages), PDF to Excel (text lines, not reconstructed tables), PDF to PowerPoint (page images), raster PDF compressor (loses text, annotations and signatures), and text-only Office to PDF. Tesseract.js and English traineddata are included in the built extension, with local worker/WASM paths. No runtime remote code. OCR accuracy and rendering require desktop Chrome testing. AI assistant, native auto-crop, Drive, shared accounts and billing still pending.

## Version 1.4.0
Adds AES-256 PDF opening-password protection using @cantoo/pdf-lib 2.11.1 and English searchable PDF conversion using local Tesseract PDF output. The searchable tool rebuilds selected scanned pages (maximum ten); it does not retain forms, signatures or links. Passwords are not recoverable. Keep originals. The independent CI tests validate an encrypted file with a second PDF engine and check OCR output text. Chrome end-to-end testing remains required. AI assistant, Google Drive, cloud login, subscription and AI segmentation are not included.

## Version 1.5.0
Adds AI Portrait Background Remover with MODNet (Apache-2.0; Xenova/modnet, pinned model revision c61fb909bcae504ff5af27da3d1b41ef50f0416b) and locally bundled ONNX Runtime Web. No remote model loading at runtime. Optimized for people, not general-purpose product segmentation. See docs/cloud-integration.md for remaining shared-account, cloud, AI assistant and billing prerequisites. No cloud features enabled and no backend changed.

## Chrome Web Store preparation
See [listing copy and submission checklist](docs/store-listing.md). The build workflow also attempts a real Chromium unpacked-extension smoke test and generates separate 1280 × 800 screenshot and promotional assets. Review results in Actions; the core package is uploaded before browser tests, so an available ZIP alone does not certify browser testing. Enable GitHub Pages from main /docs and verify the public privacy URL before submission. No store submission has been made.

## Version 1.6.0 — Premium preview
Retains 36 tool routes/features: 24 Free, 12 Premium. Adds header Premium button, monthly/yearly plans, membership dialog, login/signup/restore controls, and fail-closed tool execution gate. Existing locker and documents remain accessible. Proposed USD 2.99/month and USD 19.99/year. Live payments and auth are intentionally disabled pending backend access and approved PayPal plans; no remote permissions in this build. The server-side billing function and SQL are provided as undeployed source; see docs/premium-setup.md. Do not publish as a purchasable subscription until all readiness checks pass. Local gate is not tamper-proof DRM.

## Version 1.7.0 — Cloud workspace
Adds Google Drive backup/restore dialog, manual PDF download and Drive website flow, optional Chrome identity OAuth implementation with app-created backup listing and SHA-256 restore validation, plus AI PDF Assistant text extraction, review and explicit consent UI. Direct Drive access is disabled until the Chrome-specific OAuth client and exact permissions are configured. Remote AI remains disabled until the dedicated authenticated Premium endpoint is deployed and tested. See docs/drive-setup.md and docs/ai-setup.md. Existing 36 tools and billing preview remain; no changes to Android or its database.

## Version 1.8.0 — Shared DocNexa account
The existing DocNexa Cloud project is connected and the supplied publishable key verified against project keys. A server-only subscription table with RLS and revoked anonymous/authenticated privileges is installed. The deployed docnexa-chrome-billing function currently verifies signed-in, email-confirmed users and returns inactive membership; it rejects checkout. The earlier PayPal implementation remains a draft in docs/paypal-billing-draft.ts and must not be deployed before production checks. Account UI is enabled independently of payments. No live purchase or end-to-end user sign-in has yet been verified. Google OAuth and remote AI are still disabled. Existing Android functions and storage policies were not changed.

## Version 1.9.0
Google sign-in implementation using Supabase authorization code + PKCE and Chrome identity. Disabled until exact stable extension redirect registration; see docs/google-login-setup.md. Existing email/password retained. No Android account or provider changed. No live payment or Drive activation.
