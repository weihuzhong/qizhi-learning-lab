import {phonemes} from './speech.js';
let model,ort;
async function open(){
 ort=await import('/vendor/voice/ort.wasm.min.mjs');
 ort.env.wasm.wasmPaths=location.origin+'/vendor/voice/';
 ort.env.wasm.numThreads=1;
 ort.env.wasm.proxy=false;
 const response=await fetch('/vendor/voice/voice.onnx');
 if(!response.ok)throw Error('语音模型加载失败，请检查网络后重试。');
 const data=new Uint8Array(await response.arrayBuffer());
 model=await ort.InferenceSession.create(data,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
}
self.onmessage=async({data})=>{
 try{
  const {phones,tones}=phonemes(data.text);
  if(!model)await open();
  const ints=(array,dims=[1])=>new ort.Tensor('int64',BigInt64Array.from(array,BigInt),dims);
  const float=n=>new ort.Tensor('float32',Float32Array.of(n),[1]);
  const n=phones.length;
  const {y}=await model.run({x:ints(phones,[1,n]),tones:ints(tones,[1,n]),x_lengths:ints([n]),sid:ints([1]),noise_scale:float(.5),noise_scale_w:float(.55),length_scale:float(1/data.speed)});
  const audio=y.data.slice();y.dispose();
  if(!audio.length||!audio.every(Number.isFinite))throw Error('配音失败，请检查讲稿。');
  self.postMessage({audio},[audio.buffer]);
 }catch(e){self.postMessage({error:String(e.message||e)})}
};
