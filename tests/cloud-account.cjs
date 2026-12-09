const assert=require('node:assert/strict');require('../billing-config.js');
(async()=>{
 const c=DocNexaBillingConfig,headers={apikey:c.publishableKey,'Content-Type':'application/json'};
 const settings=await fetch(c.projectUrl+'/auth/v1/settings',{headers,signal:AbortSignal.timeout(20000)});
 assert.equal(settings.status,200,'Public auth configuration request');
 const data=await settings.json();assert.equal(data.external?.email,true,'Email authentication must be enabled');
 const unauthorized=await fetch(c.projectUrl+'/functions/v1/docnexa-chrome-billing',{method:'POST',headers,body:JSON.stringify({action:'status'}),signal:AbortSignal.timeout(20000)});
 assert.equal(unauthorized.status,401,'Unauthenticated membership request must be rejected');
 console.log('Live public auth settings and unauthorized billing rejection verified; no account created or payment attempted.');
})().catch(e=>{console.error(e);process.exitCode=1;});
