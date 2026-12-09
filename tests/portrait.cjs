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
 assert.ok(pred.data.every(n=>Number.isFinite(n)&&n>=0&&n<=1));
 await model.release();
 console.log('MODNet WASM inference smoke test passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});
