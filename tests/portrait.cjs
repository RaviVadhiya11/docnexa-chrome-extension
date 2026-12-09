const assert=require('node:assert/strict'),fs=require('node:fs');
require('../portrait.js');
(async()=>{
 const ort=require('../.build-deps/node_modules/onnxruntime-web');
 ort.env.wasm.numThreads=1;
 const model=await ort.InferenceSession.create(new Uint8Array(fs.readFileSync('vendor/portrait/model.onnx')),{executionProviders:['wasm']});
 const rgba=new Uint8Array(512*512*4).fill(128);
 const data=PortraitTools.tensorData(rgba,512,512);
 assert.equal(data.length,512*512*3);
 const result=await model.run({[model.inputNames[0]]:new ort.Tensor('float32',data,[1,3,512,512])});
 const pred=result[model.outputNames[0]];
 assert.equal(pred.data.length,512*512);
 let min=Infinity,max=-Infinity;for(const n of pred.data){assert.ok(Number.isFinite(n));min=Math.min(min,n);max=Math.max(max,n);}
 console.log('Raw mask range:',min,max);
 assert.ok(min>=-.01&&max<=1.01,'Unexpected model mask range');
 assert.equal(PortraitTools.alpha(-.00001),0);
 assert.equal(PortraitTools.alpha(1.00001),255);
 assert.equal(PortraitTools.alpha(.5),128);
 assert.throws(()=>PortraitTools.alpha(NaN));
 assert.throws(()=>PortraitTools.alpha(2));
 assert.ok(pred.data.every(n=>{const a=PortraitTools.alpha(n);return Number.isInteger(a)&&a>=0&&a<=255;}));
 await model.release();
 console.log('MODNet WASM inference smoke test passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});
