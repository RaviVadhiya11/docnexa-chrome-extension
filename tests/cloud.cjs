const assert=require('node:assert/strict');require('../cloud.js');
global.chrome={runtime:{getManifest:()=>({permissions:['activeTab']})}};
(async()=>{assert.equal(CloudStudio.configured(),false);const b=new Blob(['%PDF-1.4\nsample']);await CloudStudio.pdfCheck(b);await assert.rejects(()=>CloudStudio.pdfCheck(new Blob(['invalid'])));assert.equal(CloudStudio.nameFor('a/b.pdf'),'a_b.pdf');assert.match(await CloudStudio.hash(b),/^[a-f0-9]{64}$/);console.log('Cloud configuration, PDF validation and SHA-256 checks passed.');})().catch(e=>{console.error(e);process.exitCode=1;});
