# DocNexa – PDF Scanner & Editor (Chrome)
Version 1.2.0. Browser adaptation of the Android DocNexa home screen (Royal Blue / Light Blue, Quick Access, Smart Scanner, colored cards and Android branding).

Build the packaged extension via **Actions → Build Chrome Extension → Run workflow**. Download the artifact, extract the outer archive, then use the inner ZIP for Chrome Web Store or extract it for Load unpacked on desktop Chrome. The build bundles PDF-lib 1.17.1 locally. No remote scripts are executed by the extension.

Tools: Images to PDF, document photo scanner (filters/rotation), image-based Text to PDF, image compressor, resizer, converter, PDF viewer, visible tab screenshot, merge, split, page extract/reorder, rotate, watermark, visual signature, PDF parse/page count, passport photo crop, basic invoice maker.

Not implemented: Android ML Kit auto-crop/OCR, full PDF content editing, layout-preserving Office conversion, password protection/redaction, true digital signatures, Google Drive, Supabase login, ads and Premium billing. No fake buttons. All tools currently local/free. The Android app is unchanged.

Before publishing, test every workflow on real desktop Chrome. A green package build does not certify browser functionality. Review the privacy policy and store disclosures.

## Version 1.2.0
Adds My Documents, Trash with restore and delete, passphrase-encrypted Doc Locker, save output to library, PDF structural optimizer, PDF-to-JPG ZIP, PDF-to-text, text-only PDF-to-DOCX, PDF text overlay, 4K/8K long-edge interpolation and simple uniform-background removal. Existing tools remain. PDF.js, fflate and pdf-lib are packaged locally. No external calls at runtime. The library is local to this browser profile, with unencrypted filenames and metadata; keep backups. A forgotten passphrase cannot be recovered. Not AI segmentation or AI upscale. PDF optimizer is not lossy image compression. Office layout preservation, OCR, AI assistant, Excel/PPT conversion, PDF password protection/redaction, cloud sync, account login and billing remain unimplemented. Real browser testing required.
