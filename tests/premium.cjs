const assert=require('node:assert/strict');
require('../billing-config.js');require('../premium.js');
(async()=>{
assert.equal(Premium.configured(),true);assert.equal(Premium.billingEnabled(),true);assert.equal(Premium.aiConfigured(),false);assert.equal(Premium.active(),false);
assert.equal(Premium.isPaid('aibg'),true);assert.equal(Premium.isPaid('protect'),true);assert.equal(Premium.isPaid('locker'),false);assert.equal(Premium.isPaid('documents'),false);assert.equal(Premium.isPaid('merge'),false);
assert.equal(await Premium.allow('merge'),true);
console.log('Account configuration and public billing configuration and free tool access checked.');
})().catch(e=>{console.error(e);process.exitCode=1;});
