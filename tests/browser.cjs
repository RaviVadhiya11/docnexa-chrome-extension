const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {chromium}=require('../.build-deps/node_modules/playwright');
const {PDFDocument}=require('../vendor/pdf-lib.min.js');
const root=path.resolve('.test-extension'),assets=path.resolve('store-assets');
const fixture=path.resolve('.test-output/ocr.png'),profile=fs.mkdtempSync(path.join(os.tmpdir(),'docnexa-browser-'));
async function main(){
 fs.mkdirSync(assets,{recursive:true});
 const context=await chromium.launchPersistentContext(profile,{channel:'chromium',headless:true,viewport:{width:1280,height:800},deviceScaleFactor:1,acceptDownloads:true,args:['--disable-extensions-except='+root,'--load-extension='+root]});
 try{
 const page=await context.newPage();page.setDefaultTimeout(30000);
 await page.goto('chrome://extensions/');
 const item=page.locator('extensions-item').filter({hasText:'DocNexa'}).first();await item.waitFor({state:'attached'});
 const id=await item.getAttribute('id');assert.match(id,/^[a-p]{32}$/);
 const base='chrome-extension://'+id+'/';
 const errors=[],remote=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',q=>{if(/^https?:/.test(q.url()))remote.push(q.url());});
 await page.goto(base+'popup.html');await page.locator('#open').waitFor();assert.match(await page.locator('body').innerText(),/DocNexa/);
 const studio=base+'studio.html';await page.goto(studio);await page.locator('#cards .tile').first().waitFor();
 const ids=await page.locator('#cards .tile').evaluateAll(nodes=>nodes.map(n=>n.dataset.tool));assert.equal(ids.length,35);assert.equal(new Set(ids).size,35);
 const shot=async n=>{await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(assets,n+'.png'),animations:'disabled'});};
 await shot('01-dashboard');
 await page.locator('.top [data-membership]').click();await page.locator('.premium-dialog[open]').waitFor();assert.ok(await page.locator('[data-plan=monthly]').isDisabled());assert.ok(await page.locator('[data-plan=yearly]').isDisabled());assert.ok(await page.locator('#premium-email').isEnabled());assert.ok(await page.locator('#premium-google').isDisabled());assert.ok(await page.locator('#google-copy-redirect').isVisible());assert.ok(await page.locator('#premium-signup').isEnabled());await shot('00-premium');await page.locator('.premium-dialog [aria-label=Close]').click();
 for(const id of ids){await page.goto(studio+'#'+id);await page.locator('#workspace').waitFor({state:'visible'});if(['documents','locker','trash'].includes(id))await page.locator('#panel h2').waitFor();else await page.locator('#run').waitFor();assert.ok((await page.locator('#toolname').innerText()).trim());}
 console.log('All 35 dashboard tool routes loaded; popup available.');
 async function go(id){await page.goto(studio+'#'+id);await page.locator('#workspace').waitFor({state:'visible'});}
 async function run(name){await page.locator('#run').click();await page.waitForFunction(()=>document.querySelector('#run')&&!document.querySelector('#run').disabled,{},{timeout:180000});assert.equal(await page.locator('#status').getAttribute('class'),'');const link=page.locator('#result a[download]').first();await link.waitFor();const blob=await link.evaluate(async a=>Array.from(new Uint8Array(await (await fetch(a.href)).arrayBuffer())));assert.ok(blob.length>0,name+' output empty');return Uint8Array.from(blob);}
 await go('protect');await page.locator('#run').click();await page.locator('.premium-dialog[open]').waitFor();assert.equal(await page.locator('#result a[download]').count(),0);await page.locator('.premium-dialog [aria-label=Close]').click();
 await page.goto(studio+'#home');await page.locator('.cloud-grid [data-cloud=drive]').click();await page.locator('.cloud-dialog[open]').waitFor();assert.ok(await page.locator('#drive-connect').isDisabled());assert.ok(await page.locator('#drive-upload').isDisabled());await page.locator('.cloud-dialog [aria-label=Close]').click();await page.locator('.cloud-grid [data-cloud=ai]').click();await page.locator('#ai-text').waitFor();assert.ok(await page.locator('#ai-send').isDisabled());await page.locator('#ai-file').setInputFiles({name:'sample.txt',mimeType:'text/plain',buffer:Buffer.from('Local document test')});await page.locator('#ai-extract').click();await page.waitForFunction(()=>document.querySelector('#ai-text').value==='Local document test');await page.locator('#ai-consent').check();assert.ok(await page.locator('#ai-send').isDisabled());await page.locator('dialog[open] [aria-label=Close]').click();
 await go('images');await page.locator('#files').setInputFiles(fixture);const pdf=await run('Images to PDF');assert.equal((await PDFDocument.load(pdf)).getPageCount(),1);
 await page.getByRole('button',{name:'Save to My Documents',exact:true}).click();await page.getByRole('button',{name:'Saved to My Documents',exact:true}).waitFor();
 await go('documents');const row=page.locator('.library-row').first();await row.waitFor();await row.getByRole('button',{name:'Move to Trash'}).click();
 await go('trash');await page.locator('.library-row').first().getByRole('button',{name:'Restore'}).click();await go('documents');await page.locator('.library-row').first().waitFor();await shot('04-documents');
 const input={name:'sample.pdf',mimeType:'application/pdf',buffer:Buffer.from(pdf)};
 await go('merge');await page.locator('#files').setInputFiles([input,{...input,name:'sample-copy.pdf'}]);const merged=await run('Merge PDF');assert.equal((await PDFDocument.load(merged)).getPageCount(),2);await shot('02-merge-pdf');
 await go('ocr');await page.locator('#files').setInputFiles(fixture);const txt=await run('OCR');assert.match(Buffer.from(txt).toString(),/DOCNEXA/i);await shot('03-ocr');
 await go('locker');await page.locator('#panel input[type=file]').setInputFiles(input);await page.locator('#panel input[type=password]').fill('Demo-passphrase-2026');await page.getByRole('button',{name:'Encrypt & save'}).click();await page.locator('.library-row').first().waitFor();// Locker tested; keep listing to five screenshots.
 await go('image-studio');await page.locator('.plus-drop input[type=file]').setInputFiles(fixture);await page.locator('.plus-thumb').first().waitFor();await page.getByRole('button',{name:'Process & Export',exact:true}).click();await page.locator('.plus-results a[download]').first().waitFor();const imgBytes=await page.locator('.plus-results a[download]').first().evaluate(async a=>Array.from(new Uint8Array(await (await fetch(a.href)).arrayBuffer())));assert.deepEqual(imgBytes.slice(0,8),[137,80,78,71,13,10,26,10]);await shot('05-image-studio');
 await go('all-documents');const pick=page.locator('.plus-view-grid input[type=file]');await pick.setInputFiles(input);await page.locator('.plus-stage canvas').waitFor();await page.waitForFunction(()=>document.querySelector('.plus-view-grid .plus-card:nth-child(2)>p').textContent.includes('Page 1 / 1'));await shot('06-all-documents-viewer');await pick.setInputFiles({name:'sample.txt',mimeType:'text/plain',buffer:Buffer.from('Local viewer fixture <script>safe text</script>')});await page.locator('.plus-text').waitFor();assert.match(await page.locator('.plus-text').innerText(),/Local viewer fixture/);assert.equal(await page.locator('.plus-text script').count(),0);
 assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
 console.log('Browser tests passed: PDF export and merge, OCR, save, trash, restore, encrypted storage, local-only page requests.');
 }finally{await context.close();fs.rmSync(profile,{recursive:true,force:true});}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
