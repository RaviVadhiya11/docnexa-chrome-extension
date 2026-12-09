const assert=require('node:assert/strict');
require('../library.js');
require('../more.js');
require('../office.js');
global.fflate=require('../vendor/fflate.js');
(async()=>{
 const original=new Blob(['DocNexa private document'],{type:'text/plain'});
 const encrypted=await DocLibrary.seal(original,'test-passphrase-123');
 const record={...encrypted,mime:original.type};
 assert.equal(await (await DocLibrary.unseal(record,'test-passphrase-123')).text(),await original.text());
 await assert.rejects(()=>DocLibrary.unseal(record,'incorrect password'));
 const doc=MoreTools.word(['Hello & world','Page 2']);
 const unzip=fflate.unzipSync(new Uint8Array(await doc.arrayBuffer()));
 assert.ok(fflate.strFromU8(unzip['word/document.xml']).includes('Hello &amp; world'));
 assert.ok(unzip['[Content_Types].xml']);assert.ok(unzip['_rels/.rels']);
 const sheet=OfficeTools.xlsx([['Page','Line','Text'],[1,1,'<hello> & world']]);const book=fflate.unzipSync(new Uint8Array(await sheet.arrayBuffer()));assert.ok(fflate.strFromU8(book['xl/worksheets/sheet1.xml']).includes('&lt;hello&gt; &amp; world'));assert.ok(book['xl/workbook.xml']);
 const pdf=require('../vendor/pdf-lib.min.js');const p=await pdf.PDFDocument.create();p.addPage();const bytes=await p.save({useObjectStreams:true});assert.equal((await pdf.PDFDocument.load(bytes)).getPageCount(),1);
 console.log('Encryption round-trip, wrong-password rejection, DOCX package and PDF engine smoke tests passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});
