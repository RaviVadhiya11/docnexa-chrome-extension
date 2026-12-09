# Google Drive for DocNexa Chrome
Manual backup works without any OAuth setup: select a local PDF, download it, open Google Drive, upload manually; for restore download the PDF from Drive and import into My Documents.

Direct connection code is included, but disabled until a Chrome-specific OAuth client is configured. The Android OAuth client cannot be used.
1. Upload the extension as an unpublished Chrome Web Store draft to obtain its stable ID. For unpacked tests, use the matching manifest key from the dashboard.
2. In the intended Google Cloud project enable Google Drive API; configure Google Auth Platform consent screen, support email, privacy URL, test users if needed, and a Chrome Extension OAuth client tied to that stable ID.
3. Add "identity" to manifest permissions, "https://www.googleapis.com/*" to host_permissions, and oauth2: {"client_id":"<actual Chrome OAuth ID>.apps.googleusercontent.com","scopes":["https://www.googleapis.com/auth/drive.file"]}. No client secret. Do not grant full Drive scope.
4. Test interactive consent and denial, account identity, explicit upload, 50 MB limit, resumable upload session, list only Chrome-created tagged PDFs, restore SHA-256 equality, 401, 403, 429, connection loss, multiple accounts, and disconnect/revoke. Chrome caches access tokens; the extension keeps token in memory. No automatic sync, background backup, shared Android backup list or upload of decrypted locker files. Direct upload uses a user-selected PDF; Google Drive controls storage and deletion.
5. Update public privacy disclosures and Store permission justification before enabling. Verify live OAuth configuration; do not claim a connected account before actual consent.
