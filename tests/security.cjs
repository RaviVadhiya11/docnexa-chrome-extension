const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const PDFLib=require('../vendor/pdf-lib.min.js');
require('../secure.js');
(async()=>{
 const original=await PDFLib.PDFDocument.create();original.addPage().drawText('Private DocNexa document');
 const lib=await import('../vendor/pdf-crypto.mjs');
 fs.writeFileSync('.test-output/protected.pdf',await SecurityTools.protect(await original.save(),'DocNexa-Test-2026',lib));
 const {createWorker}=require('../.build-deps/node_modules/tesseract.js');
 const worker=await createWorker('eng',1,{langPath:path.resolve('vendor/ocr/lang'),cacheMethod:'none'});
 try{
 const {data}=await worker.recognize('.test-output/ocr.png',{pdfTitle:'DocNexa test',pdfTextOnly:false},{text:true,pdf:true});
 assert.match(data.text,/DOCNEXA/i);assert.ok(data.pdf&&data.pdf.length>0);
 const page=await PDFLib.PDFDocument.load(data.pdf),out=await PDFLib.PDFDocument.create();
 for(const copy of await out.copyPages(page,[0]))out.addPage(copy);
 fs.writeFileSync('.test-output/searchable.pdf',await out.save());
 }finally{await worker.terminate();}
})().catch(e=>{console.error(e);process.exitCode=1;});
