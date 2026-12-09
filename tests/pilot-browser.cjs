const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {chromium}=require('../.pilot-test-deps/node_modules/playwright');
const root=path.resolve('.pilot-browser-extension'),profile=fs.mkdtempSync(path.join(os.tmpdir(),'docnexa-pilot-'));
(async()=>{
 const context=await chromium.launchPersistentContext(profile,{channel:'chromium',headless:true,viewport:{width:1280,height:800},args:['--disable-extensions-except='+root,'--load-extension='+root]});
 try {
 const page=await context.newPage();page.setDefaultTimeout(15000);
 const uid='fixture-buyer',email='buyer@example.invalid';let allowed=true,active=false,expired=false,wrongOwner=false,invalidUrl=false,checkouts=[],unexpected=[],tabs=0;
 // Every external HTTP request is intercepted. No real credentials or payment traffic.
 await context.route(/^https?:\/\//,async route=>{
  const req=route.request(),u=new URL(req.url());
  const json=(body,status=200)=>route.fulfill({status,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'POST, OPTIONS'},body:JSON.stringify(body)});
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'POST, OPTIONS'}});
  if(u.hostname==='www.paypal.com'&&u.pathname==='/fixture-checkout'){tabs++;return route.fulfill({status:200,contentType:'text/html',body:'<h1>Simulated PayPal checkout — no payment</h1>'});}
  if(u.hostname!=='xayptkukxsmogxsnpnpa.supabase.co'){unexpected.push(u.hostname);return route.abort();}
  if(u.pathname==='/auth/v1/token'){const body=req.postDataJSON();assert.equal(body.email,email);return json({access_token:'fixture-token',expires_in:3600,user:{id:uid,email}});}
  if(u.pathname==='/auth/v1/logout')return json({});
  if(u.pathname==='/functions/v1/docnexa-chrome-billing-pilot'){
   assert.equal(req.headers().authorization,'Bearer fixture-token');const data=req.postDataJSON();
   if(data.action==='status')return json({userId:wrongOwner?'different-user':uid,checkoutEnabled:allowed,active,validUntil:new Date(Date.now()+(expired?-1000:120000)).toISOString()});
   if(data.action==='checkout'){checkouts.push(data.plan);return json({approvalUrl:invalidUrl?'https://example.invalid/not-paypal':'https://www.paypal.com/fixture-checkout'});}
  }
  unexpected.push(u.pathname);return route.abort();
 });
 await page.goto('chrome://extensions/');const item=page.locator('extensions-item').filter({hasText:'DocNexa'}).first();await item.waitFor({state:'attached'});const id=await item.getAttribute('id');assert.match(id,/^[a-p]{32}$/);
 const studio='chrome-extension://'+id+'/studio.html';
 await page.goto(studio);await page.locator('.top [data-membership]').click();const dialog=page.locator('.premium-dialog[open]');
 const monthly=dialog.locator('[data-plan=monthly]'),yearly=dialog.locator('[data-plan=yearly]'),notice=dialog.locator('#premium-notice');
 async function login(){await dialog.locator('#premium-email').fill(email);await dialog.locator('#premium-password').fill('fixture-only-password');await dialog.getByRole('button',{name:'Sign in',exact:true}).click();await page.waitForFunction(()=>!document.querySelector('#premium-notice').textContent.includes('Working'));}
 async function refresh(){await dialog.locator('#premium-refresh').click();await page.waitForFunction(()=>!document.querySelector('#premium-notice').textContent.includes('Working'));}
 async function logout(){await dialog.locator('#premium-logout').click();await page.waitForFunction(()=>!document.querySelector('#premium-notice').textContent.includes('Working'));}
 assert.ok(await monthly.isDisabled());assert.ok(await yearly.isDisabled());
 await login();assert.ok(await monthly.isEnabled());assert.ok(await yearly.isEnabled());
 invalidUrl=true;await monthly.click();await page.waitForFunction(()=>document.querySelector('#premium-notice').textContent.includes('Unexpected checkout address'));assert.equal(tabs,0);invalidUrl=false;
 for(const button of [monthly,yearly]){const next=context.waitForEvent('page');await button.click();const tab=await next;await tab.waitForURL('https://www.paypal.com/fixture-checkout');await tab.locator('h1').waitFor();await tab.close();await page.waitForFunction(()=>document.querySelector('#premium-notice').textContent.includes('Complete the payment'));}
 assert.deepEqual(checkouts,['monthly','monthly','yearly']);assert.equal(tabs,2);
 await refresh();assert.equal(await page.evaluate(()=>Premium.active()),false);
 await dialog.locator('[aria-label=Close]').click();await page.goto(studio+'#protect');await page.locator('#run').click();await dialog.waitFor();assert.equal(await page.locator('#result a[download]').count(),0);
 active=true;await refresh();assert.equal(await page.evaluate(()=>Premium.active()),true);assert.ok(await monthly.isDisabled());
 fs.mkdirSync('pilot-test-evidence',{recursive:true});await page.screenshot({path:'pilot-test-evidence/simulated-premium-verified.png'});
 expired=true;await refresh();assert.equal(await page.evaluate(()=>Premium.active()),false);
 expired=false;wrongOwner=true;await refresh();assert.equal(await page.evaluate(()=>Premium.active()),false);assert.ok(await monthly.isDisabled());
 wrongOwner=false;await logout();assert.equal(await page.evaluate(()=>Premium.active()),false);assert.ok(await monthly.isDisabled());
 allowed=false;active=false;await login();assert.ok(await monthly.isDisabled());assert.ok(await yearly.isDisabled());
 assert.deepEqual(unexpected,[]);
 console.log('Passed: unauthenticated lock, sign-in UI, monthly and yearly checkout handoff, invalid URL rejection, unpaid lock, verified entitlement, expiry, wrong owner, logout, non-pilot denial. All payment/auth responses simulated; zero real payments.');
 }finally{await context.close();fs.rmSync(profile,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
