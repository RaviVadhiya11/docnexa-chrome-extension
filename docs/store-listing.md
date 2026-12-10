# Chrome Web Store listing — DocNexa v2.2.0
Title: DocNexa – PDF Scanner & Editor
Category: Productivity
Language: English
Developer: ToolNexa AI
Support: business@toolnexaai.com

## Description
DocNexa is a private document workspace for creating, converting and organizing files directly in Chrome. Turn document photos into PDFs, merge and split pages, add text overlays, watermarks and visual signatures, and protect PDF copies with an opening password.

Convert PDF pages to JPG or PowerPoint slides, extract selectable text into Word, Excel or plain text, and create PDFs from Office text. Recognize printed English text in images and scanned PDFs using locally bundled OCR. Resize, compress and convert images, prepare passport-size photo crops, create basic invoices and remove portrait backgrounds with an offline AI model.

Save files to My Documents, restore items from Trash, or encrypt important file contents in Secure Doc Locker with a personal passphrase. Document processing is local. Essential tools are free; 14 advanced tools are reserved for Premium. Membership preview currently shows proposed monthly and annual plans; shared DocNexa account sign-in and signup are enabled, and purchases remain disabled. Do not submit this subscription build as a finished paid product until checkout and entitlement tests pass. No ads or automatic cloud sync. Google Drive manual backup and local AI text-review workspace are available; direct OAuth and AI transmission are disabled pending setup.

Important limitations: Office conversions do not reproduce exact layout; PDF to Excel extracts text rows; PDF to PowerPoint uses page images. Upscale uses interpolation, not AI super-resolution. The scanner processes imported document photos, not automatic camera edge detection. OCR supports English. Raster compression and searchable PDF conversion rebuild pages and may remove forms, links or signatures. Keep originals and a backup of local files.

## Single purpose
Local document creation, conversion, processing and organization, including related image preparation.

## Permission justification
activeTab: permits capturing the visible tab only when the user explicitly clicks Capture tab. Host access to the specific DocNexa Supabase domain is used only for authentication and membership verification. The manifest permits locally bundled WebAssembly for OCR and portrait processing; no remote executable code is loaded.

## Privacy fields
Review the packaged source and actual behavior before submission. The extension processes selected documents and screenshots on the user's device; there is no developer collection, sale, analytics or transmission of these files. Explicit saves use IndexedDB; locker file contents are encrypted but metadata is not. No ads. Payment checkout is disabled. Account authentication processes email, password and session data through Supabase. Complete actual sign-in, confirmation, sign-out and deletion tests before publishing. Declare data handling according to the dashboard's definitions, not as a blanket claim that the app never handles personal information.
Privacy URL: https://toolnexaai.com/docnexa/privacy-policy.html
Official website: https://toolnexaai.com/docnexa/index.html
Support URL: https://toolnexaai.com/docnexa/support.html
Verify public accessibility before submission. The old GitHub Pages policies remain available for Android.

## Submission checklist
- Download the extension artifact, extract the outer Actions archive, and upload the inner DocNexa-Chrome-Extension.zip (manifest at root).
- Download Store-Listing-Assets artifact. Review the actual 1280 × 800 screenshots before upload. Use icon 128 × 128 from the extension. Review the small promo tile (440 × 280).
- Check all tools manually in desktop Chrome, including capture, OCR, conversions, errors, password protection and locker recovery/backup. Automated smoke coverage is not full testing.
- Publish and verify privacy URL. Complete single purpose, permission justification, privacy declarations, support and distribution fields. Submit for review in developer dashboard. Approval is not guaranteed.

Chrome identity permission supports user-initiated Google authentication via Supabase, disabled until exact redirect registration. Does not grant Google Drive access.

Version 2.0.0 includes Image Studio batch conversion, resizing, center crop and rotate/flip, and All Documents Viewer with local PDF page rendering and image previews, basic text previews for DOCX/XLSX/PPTX/TXT/CSV. Legacy DOC/XLS/PPT require a compatible external application. Image/Office limits apply. Google login, direct Drive, remote AI and public payments are not active.

Version 2.1.0: Image Studio adds social resize, watermark, original image ZIP, manual white brush and premium portrait background color replacement. Premium batch processing. 4K/8K UHD export supports PNG/JPG/WebP, with interpolation rather than AI super-resolution and a 35 MP limit. No real payment, AI cloud or Google OAuth activation implied.

Version 2.1.2 configures the assigned Chrome OAuth client with only drive.file scope, exact store ID binding, user-confirmed PDF backup and restore, and Drive account information. Direct Drive connection remains unverified with a real account. Update privacy declarations to include optional Google Drive file transfer and account information; host permission www.googleapis.com is for Drive API requests. No automatic uploads or ads. Prior version statements about disabled direct OAuth are superseded by this configuration; public payments and remote AI remain disabled.

## 2.2.0 release notes
Added searchable category filters, Free/Premium filters, match counts, empty-state recovery, popup account and image studio shortcuts, accessible file-order controls and responsive UI polish. The 40 dashboard tool routes remain; some require a verified Premium membership. Public checkout and remote AI are disabled; do not advertise them as active. Google sign-in and Drive use registered OAuth configuration; live provider verification is pending. Standard ZIP only. Business email: business@toolnexaai.com. No advertising.
