import {Output,BufferTarget,Mp4OutputFormat,CanvasSource,AudioBufferSource,canEncodeVideo} from 'mediabunny';
import {registerAacEncoder} from '@mediabunny/aac-encoder';
import {shots,frame} from '/vendor/voice/film.js';
import {segments} from './segments.js';
globalThis[Symbol.for('@mediabunny/aac-encoder:workerUrl')]='/vendor/voice/aac.js';
registerAacEncoder();

const rate=44100;
function speak(worker,text,speed,signal){
 return new Promise((resolve,reject)=>{
  signal.throwIfAborted();
  const stop=()=>reject(signal.reason);
  signal.addEventListener('abort',stop,{once:true});
  worker.onerror=()=>reject(Error('语音引擎未能启动，请刷新页面后重试。'));
  worker.onmessage=({data})=>{
   signal.removeEventListener('abort',stop);
   if(data.error)reject(Error(data.error));else resolve(data.audio);
  };
  worker.postMessage({text,speed});
 });
}
function soundtrack(samples,pause){
 const buffer=new AudioBuffer({length:samples.length+Math.round(pause*rate),numberOfChannels:1,sampleRate:rate});
 const channel=buffer.getChannelData(0);
 let peak=.28;
 for(const x of samples)peak=Math.max(peak,Math.abs(x));
 for(let i=0;i<samples.length;i++)channel[i]=samples[i]*.91/peak*Math.min(1,i/220,(samples.length-i)/220);
 return buffer;
}
export async function generate({pages,animated,raster,speed,signal,progress}){
 const parts=pages.map(p=>segments(p.text));
 if(parts.some(lines=>!lines.length))throw Error('请为每页填写可朗读的讲稿。');
 const total=parts.flat().length;
 const canvas=document.createElement('canvas');
 canvas.width=1920;canvas.height=1080;
 const options={codec:'avc',bitrate:4800000,keyFrameInterval:4};
 if(!window.VideoEncoder||!await canEncodeVideo('avc',{width:1920,height:1080,bitrate:options.bitrate}))throw Error('浏览器不支持高清 MP4 编码，请换用最新版桌面 Chrome 或 Edge。');
 const output=new Output({format:new Mp4OutputFormat({fastStart:'in-memory'}),target:new BufferTarget()});
 const video=new CanvasSource(canvas,options),audio=new AudioBufferSource({codec:'aac',bitrate:128000});
 output.addVideoTrack(video);output.addAudioTrack(audio);
 const ctx=canvas.getContext('2d',{alpha:false});
 const worker=new Worker('/vendor/voice/voice-worker.js',{type:'module'});
 let count=0,ticks=0;
 try{
  await output.start();
  for(const [n,page] of pages.entries()){
   signal.throwIfAborted();
   const slide=animated?null:await raster(page.index);
   const plan=animated?shots(page):null;
   for(const [j,line] of parts[n].entries()){
    signal.throwIfAborted();
    progress(count,total,page.index,line);
    const samples=await speak(worker,line,speed,signal);
    const last=j===parts[n].length-1;
    const buffer=soundtrack(samples,/[？?]$/.test(line)?1.8:last?.8:/[，、：]$/.test(line)?.12:.33);
    const frames=Math.max(2,Math.ceil(buffer.duration*(animated?24:4)));
    async function draw(){
     for(let k=0;k<frames;k++){
      signal.throwIfAborted();
      if(animated)frame(ctx,plan[j],k/(frames-1),ticks/rate+k*buffer.duration/frames,k*buffer.duration/frames<samples.length/rate);
      else {
      ctx.fillStyle='#102f2b';ctx.fillRect(0,0,1920,1080);
      ctx.drawImage(slide,128,14,1664,936);
      ctx.fillStyle='#ebc784';ctx.fillRect(0,1073,1920*(count+k/(frames-1))/total,7);
      ctx.textAlign='left';ctx.fillStyle='#ebc784';ctx.font='bold 32px sans-serif';
      ctx.fillText(String(page.index+1).padStart(2,'0'),42,82);
      ctx.fillRect(45,111,35,3);
      ctx.fillStyle='#c3d9ce';ctx.font='26px sans-serif';
      [...'虚拟课堂'].forEach((c,i)=>ctx.fillText(c,49,168+i*42));
      ctx.textAlign='center';ctx.fillStyle='#fffdf4';ctx.font='bold 49px sans-serif';
      ctx.fillText(line,960,1026,1740);
      }
      await video.add(ticks/rate+k*buffer.duration/frames,buffer.duration/frames);
     }
    }
    await Promise.all([audio.add(buffer),draw()]);
    ticks+=buffer.length;count++;
   }
   if(slide)slide.width=0;
  }
  progress(total,total);
  await output.finalize();signal.throwIfAborted();
  return new Blob([output.target.buffer],{type:'video/mp4'});
 }catch(e){
  if(output.state==='started')await output.cancel().catch(()=>{});
  throw e;
 }finally{worker.terminate();canvas.width=0}
}
