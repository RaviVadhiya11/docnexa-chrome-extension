/* Advanced local PDF tools. PDFLib is bundled at build time, never fetched at runtime. */
'use strict';
globalThis.AdvancedTools=(()=>{
const pdfIds=['merge','split','extract','rotate','watermark','signature','integrity'];
const ids=[...pdfIds,'passport','invoice'];
const file='<label>Select PDF file<input id="files" type="file" accept="application/pdf,.pdf"></label><div id="filelist" class="file-list"></div>';
const fields={
merge:'<label>Select PDFs in the desired order<input id="files" type="file" accept="application/pdf,.pdf" multiple></label><div id="filelist" class="file-list"></div>',
split:file+'<label>Split after page<input type="number" id="splitAt" min="1" value="1"></label>',
extract:file+'<label>Pages in output order (e.g. 1,3-5,2)<input id="pages" value="1" maxlength="500"></label>',
rotate:file+'<label>Rotate all pages clockwise<select id="rotation"><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option></select></label>',
watermark:file+'<label>Watermark (English / Latin text)<input id="mark" maxlength="80" value="CONFIDENTIAL"></label><label>Opacity (%)<input id="opacity" type="number" min="10" max="80" value="25"></label>',
signature:file+'<label>Signature image (PNG or JPG)<input id="sig" type="file" accept="image/png,image/jpeg"></label><label>Page number<input id="sigpage" type="number" min="1" value="1"></label><p>Places a visual signature at the bottom right. This is not a cryptographic digital signature.</p>',
integrity:file+'<p>Checks whether the PDF can be parsed and reports its page count. This does not certify authenticity or verify digital signatures.</p>',
passport:'<label>Choose portrait photo<input id="files" type="file" accept="image/jpeg,image/png,image/webp"></label><div class="file-list" id="filelist"></div><label>Photo size<select id="photosize"><option value="413,531">35 × 45 mm (300 DPI equivalent)</option><option value="600,600">2 × 2 inches (300 DPI equivalent)</option><option value="354,472">30 × 40 mm (300 DPI equivalent)</option></select></label><p>Center-crops the image; does not remove the background or validate official photo requirements. Print at the intended physical size.</p>',
invoice:'<label>Business name<input id="business" maxlength="80"></label><div class="fields"><label>Customer<input id="customer" maxlength="80"></label><label>Invoice number<input id="invoiceno" value="INV-001" maxlength="40"></label></div><div class="fields"><label>Currency<select id="currency"><option>INR</option><option>USD</option><option>EUR</option><option>GBP</option></select></label><label>Tax (%)<input id="tax" type="number" value="0" min="0" max="100"></label></div><label>Items: one per line, description | quantity | unit price<textarea id="items" placeholder="Design service | 1 | 500"></textarea></label><p>Basic invoice PDF; not a certified GST or tax invoice.</p>'
};
const $=s=>document.querySelector(s);
function range(input,count){const out=[];for(const part of input.split(',')){const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!m)throw Error('Use page numbers or ranges such as 1,3-5.');const a=Number(m[1]),b=Number(m[2]||m[1]);if(a<1||b<a||b>count||b-a>499||out.length+b-a+1>500)throw Error('Page range is outside this document or exceeds 500 pages.');for(let n=a;n<=b;n++)out.push(n-1);}return out;}
async function run(id,files){
const E=DocEngine;
if(id==='invoice'){
const business=$('#business').value.trim(),customer=$('#customer').value.trim(),number=$('#invoiceno').value.trim(),currency=$('#currency').value,tax=Number($('#tax').value);
if(!business||!customer||!number||!Number.isFinite(tax)||tax<0||tax>100)throw Error('Enter business, customer, invoice number and valid tax.');
const rows=$('#items').value.trim().split('\n').filter(Boolean);
if(!rows.length||rows.length>100)throw Error('Enter 1–100 items.');
let subtotal=0;const lines=rows.map((line,i)=>{const [name,qty,price,...rest]=line.split('|').map(x=>x.trim());const q=Number(qty),p=Number(price);if(!name||!qty||!price||rest.length||!Number.isFinite(q)||!Number.isFinite(p)||q<=0||p<0||q*p>1e12)throw Error('Check item '+(i+1)+': description | quantity | price.');subtotal+=Math.round(q*p*100)/100;return (i+1)+'. '+name+'\n    '+q+' × '+currency+' '+p.toFixed(2)+' = '+currency+' '+(q*p).toFixed(2);});
const amount=Math.round(subtotal*tax)/100;const txt=business+'\nInvoice: '+number+'\nDate: '+new Date().toLocaleDateString()+'\nBill to: '+customer+'\n\n'+lines.join('\n\n')+'\n\nSubtotal: '+currency+' '+subtotal.toFixed(2)+'\nTax ('+tax+'%): '+currency+' '+amount.toFixed(2)+'\nTOTAL: '+currency+' '+(subtotal+amount).toFixed(2);
return {outputs:[{blob:E.makePdf(await E.textPages(txt,'INVOICE')),name:'DocNexa-invoice.pdf'}]};
}
if(!files.length)throw Error('Choose a file first.');if(files.length>20||files.reduce((n,f)=>n+f.size,0)>100*1024*1024)throw Error('Choose up to 20 files, maximum 100 MB total.');
if(id==='passport'){
const [w,h]=$('#photosize').value.split(',').map(Number),im=await E.readImage(files[0]);try{const c=E.canvas(w,h),ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);const scale=Math.max(w/im.width,h/im.height),sw=w/scale,sh=h/scale;ctx.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,0,0,w,h);return {outputs:[{blob:await E.blob(c,'image/jpeg',.96),name:'DocNexa-passport-photo.jpg',preview:true}]};}finally{im.close();}
}
if(!globalThis.PDFLib)throw Error('PDF engine unavailable. Install the ZIP generated by GitHub Actions.');
const {PDFDocument,degrees,StandardFonts,rgb}=PDFLib;
const load=async f=>PDFDocument.load(await f.arrayBuffer());
const exportDoc=async(doc,name)=>({blob:new Blob([await doc.save()],{type:'application/pdf'}),name});
const select=async(doc,indices)=>{const target=await PDFDocument.create();for(const p of await target.copyPages(doc,indices))target.addPage(p);return target;};
if(id==='merge'){if(files.length<2)throw Error('Select at least two PDFs.');const out=await PDFDocument.create();let count=0;for(const f of files){const doc=await load(f);count+=doc.getPageCount();if(count>500)throw Error('Maximum 500 combined pages.');for(const p of await out.copyPages(doc,doc.getPageIndices()))out.addPage(p);}return {outputs:[await exportDoc(out,'DocNexa-merged.pdf')]};}
const doc=await load(files[0]),count=doc.getPageCount();
if(id==='integrity')return {message:'PDF parsed successfully • '+count+' page'+(count===1?'':'s')+' • '+(files[0].size/1048576).toFixed(2)+' MB'};
if(!count||count>500)throw Error('This tool supports 1–500 pages.');
if(id==='split'){const n=Number($('#splitAt').value);if(!Number.isInteger(n)||n<1||n>=count)throw Error('Split after a page from 1 to '+(count-1)+'.');const idx=doc.getPageIndices();return {outputs:[await exportDoc(await select(doc,idx.slice(0,n)),'DocNexa-part-1.pdf'),await exportDoc(await select(doc,idx.slice(n)),'DocNexa-part-2.pdf')]};}
if(id==='extract')return {outputs:[await exportDoc(await select(doc,range($('#pages').value,count)),'DocNexa-pages.pdf')]};
if(id==='rotate'){const angle=Number($('#rotation').value);for(const p of doc.getPages())p.setRotation(degrees((p.getRotation().angle+angle)%360));}
if(id==='watermark'){const mark=$('#mark').value.trim(),opacity=Number($('#opacity').value)/100;if(!mark||opacity<.1||opacity>.8)throw Error('Enter watermark and opacity from 10 to 80.');const font=await doc.embedFont(StandardFonts.HelveticaBold);for(const p of doc.getPages()){const {width,height}=p.getSize(),size=Math.min(44,width*.75/font.widthOfTextAtSize(mark,1),height/5);p.drawText(mark,{x:(width-font.widthOfTextAtSize(mark,size))/2,y:height/2,size,font,color:rgb(.1,.25,.5),opacity});}}
if(id==='signature'){const f=$('#sig').files[0],n=Number($('#sigpage').value);if(!f||f.size>10*1024*1024||!Number.isInteger(n)||n<1||n>count)throw Error('Choose a signature image up to 10 MB and valid page.');const buf=await f.arrayBuffer(),img=f.type==='image/png'?await doc.embedPng(buf):await doc.embedJpg(buf),p=doc.getPage(n-1),{width,height}=p.getSize(),scale=Math.min(width*.3/img.width,height*.12/img.height,1),w=img.width*scale,h=img.height*scale;p.drawImage(img,{x:width-w-width*.05,y:height*.05,width:w,height:h});}
return {outputs:[await exportDoc(doc,'DocNexa-'+id+'.pdf')]};
}
return {ids,fields,run};
})();
