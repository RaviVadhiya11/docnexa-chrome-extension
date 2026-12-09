'use strict';
globalThis.PortraitTools=(()=>{
const ids=['aibg'],fields={aibg:'<label>Choose portrait photo<input id="files" type="file" accept="image/jpeg,image/png,image/webp"></label><div id="filelist" class="file-list"></div><p>Offline MODNet portrait matting. Best for human portraits; results may vary with hair, lighting and complex backgrounds. No upload. Large images are limited to 24 MP.</p>'};
let sessionPromise;
async function session(){if(!sessionPromise)sessionPromise=(async()=>{const ort=await import('./vendor/portrait/ort.wasm.min.mjs');ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmPaths=new URL('./vendor/portrait/',location.href).href;const model=new Uint8Array(await (await fetch(new URL('./vendor/portrait/model.onnx',location.href))).arrayBuffer());return {ort,model:await ort.InferenceSession.create(model,{executionProviders:['wasm']})};})().catch(e=>{sessionPromise=null;throw e;});return sessionPromise;}
function alpha(value){if(!Number.isFinite(value)||value<-.01||value>1.01)throw Error('Invalid AI mask value.');return Math.max(0,Math.min(255,Math.round(value*255)));}
function tensorData(rgba,w,h){const size=w*h,x=new Float32Array(size*3);for(let i=0;i<size;i++){x[i]=rgba[i*4]/127.5-1;x[i+size]=rgba[i*4+1]/127.5-1;x[i+2*size]=rgba[i*4+2]/127.5-1;}return x;}
async function run(id,files){
const f=files[0];if(!f||!f.size||f.size>50*1024*1024)throw Error('Choose a photo up to 50 MB.');
const im=await DocEngine.readImage(f);try{
const original=DocEngine.canvas(im.width,im.height),ctx=original.getContext('2d');ctx.drawImage(im,0,0);
const side=512,small=DocEngine.canvas(side,side),sc=small.getContext('2d',{willReadFrequently:true});sc.fillStyle='#808080';sc.fillRect(0,0,side,side);
const ratio=Math.min(side/im.width,side/im.height),w=Math.max(1,Math.round(im.width*ratio)),h=Math.max(1,Math.round(im.height*ratio)),x=Math.floor((side-w)/2),y=Math.floor((side-h)/2);sc.drawImage(im,x,y,w,h);
const {ort,model}=await session(),data=tensorData(sc.getImageData(0,0,side,side).data,side,side);
const result=await model.run({[model.inputNames[0]]:new ort.Tensor('float32',data,[1,3,side,side])});
const pred=result[model.outputNames[0]],mh=pred.dims.at(-2),mw=pred.dims.at(-1);
if(!mw||!mh||pred.data.length!==mw*mh)throw Error('Unexpected portrait model output.');
const mask=DocEngine.canvas(mw,mh),mc=mask.getContext('2d'),pixels=mc.createImageData(mw,mh);for(let i=0;i<pred.data.length;i++){const a=alpha(pred.data[i]);pixels.data[i*4]=255;pixels.data[i*4+1]=255;pixels.data[i*4+2]=255;pixels.data[i*4+3]=a;}mc.putImageData(pixels,0,0);
ctx.globalCompositeOperation='destination-in';ctx.imageSmoothingQuality='high';ctx.drawImage(mask,x*mw/side,y*mh/side,w*mw/side,h*mh/side,0,0,im.width,im.height);ctx.globalCompositeOperation='source-over';
return {outputs:[{blob:await DocEngine.blob(original,'image/png'),name:'DocNexa-AI-portrait.png',preview:true}],message:'Portrait background removed locally. Review edges before saving.'};
}finally{im.close();}
}
return {ids,fields,run,tensorData,alpha};
})();
