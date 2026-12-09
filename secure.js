'use strict';
globalThis.SecurityTools=(()=>{
const $=s=>document.querySelector(s),pdf='<label>Choose PDF<input id="files" type="file" accept="application/pdf,.pdf"></label><div id="filelist" class="file-list"></div>';
const fields={
protect:pdf+'<label>New password (12+ characters)<input id="pdfpass" type="password" autocomplete="new-password" maxlength="127"></label><label>Confirm password<input id="pdfconfirm" type="password" autocomplete="new-password" maxlength="127"></label><p>Encrypts a new PDF copy with AES-256. Keep the original and remember the password. Existing digital signatures may become invalid.</p>',
searchable:pdf+'<label>First page<input id="searchfirst" type="number" min="1" value="1"></label><label>Last page<input id="searchlast" type="number" min="1" value="1"></label><label>Recognition resolution<select id="searchdpi"><option value="180">180 DPI</option><option value="240" selected>240 DPI</option><option value="300">300 DPI</option></select></label><p>Rebuilds up to 10 selected pages with English OCR. Original links, forms and signatures are not preserved. Check recognition accuracy.</p>'
};
const output=(bytes,name)=>({blob:new Blob([bytes],{type:'application/pdf'}),name});
async function protect(bytes,password,lib){
 const doc=await lib.PDFDocument.load(bytes);
 const owner=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
 doc.encrypt({userPassword:password,ownerPassword:owner});return doc.save();
}
async function run(id,files){
 const f=files[0];if(!f||!f.size||f.size>50*1024*1024)throw Error('Choose a PDF up to 50 MB.');
 if(id==='protect'){
 const password=$('#pdfpass').value,confirm=$('#pdfconfirm').value;
 if(password.length<12||new TextEncoder().encode(password).length>127||password!==confirm)throw Error('Enter matching passwords of at least 12 characters and no more than 127 UTF-8 bytes.');
 $('#pdfpass').value='';$('#pdfconfirm').value='';
 const lib=await import('./vendor/pdf-crypto.mjs');
 return {outputs:[output(await protect(new Uint8Array(await f.arrayBuffer()),password,lib),'DocNexa-protected.pdf')]};
 }
 const first=Number($('#searchfirst').value),last=Number($('#searchlast').value),dpi=Number($('#searchdpi').value);
 if(!Number.isInteger(first)||!Number.isInteger(last)||first<1||last<first||last-first+1>10||![180,240,300].includes(dpi))throw Error('Choose up to 10 valid pages and a supported resolution.');
 const p=await import('./vendor/pdf.mjs');p.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.mjs',location.href).href;
 const task=p.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false,useSystemFonts:true,standardFontDataUrl:new URL('./vendor/standard_fonts/',location.href).href,cMapUrl:new URL('./vendor/cmaps/',location.href).href,cMapPacked:true});
 let worker;
 try{const src=await task.promise;if(last>src.numPages)throw Error('PDF has '+src.numPages+' pages. Select a valid range.');
 const base=new URL('./vendor/ocr/',location.href).href;
 worker=await Tesseract.createWorker('eng',1,{workerPath:base+'worker.min.js',corePath:base+'core',langPath:base+'lang',workerBlobURL:false,cacheMethod:'none'});
 const target=await PDFLib.PDFDocument.create();let recognized=0;
 for(let n=first;n<=last;n++){const page=await src.getPage(n),v=page.getViewport({scale:dpi/72}),canvas=DocEngine.canvas(Math.ceil(v.width),Math.ceil(v.height));await page.render({canvasContext:canvas.getContext('2d'),viewport:v,background:'rgb(255,255,255)'}).promise;
 const {data}=await worker.recognize(canvas,{user_defined_dpi:String(dpi),pdfTitle:'DocNexa searchable PDF',pdfTextOnly:false},{text:true,pdf:true});
 if(!data.pdf)throw Error('OCR did not produce a PDF.');
 const one=await PDFLib.PDFDocument.load(data.pdf);if(one.getPageCount()!==1)throw Error('Unexpected OCR page output.');
 for(const copy of await target.copyPages(one,[0]))target.addPage(copy);
 if(data.text.trim())recognized++;page.cleanup();canvas.width=1;canvas.height=1;
 }
 if(!recognized)throw Error('No readable English text detected. Try a clearer scan.');
 return {outputs:[output(await target.save(),'DocNexa-searchable.pdf')],message:'Searchable PDF created. Text recognized on '+recognized+' of '+(last-first+1)+' pages. Review OCR accuracy.'};
 }finally{try{if(worker)await worker.terminate();}finally{await task.destroy();}}
}
return {ids:Object.keys(fields),fields,run,protect};
})();
