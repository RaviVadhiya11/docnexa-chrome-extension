from pypdf import PdfReader
r=PdfReader(".test-output/protected.pdf")
assert r.is_encrypted
assert not r.decrypt("wrong-password")
assert r.decrypt("DocNexa-Test-2026")
assert "Private DocNexa document" in r.pages[0].extract_text()
s=PdfReader(".test-output/searchable.pdf")
assert "DOCNEXA" in s.pages[0].extract_text().upper()
print("Independent PDF password and searchable OCR validation passed.")
