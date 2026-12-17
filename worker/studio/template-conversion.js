import {templateFont,pdfPictures,templateCssFont,pageWarnings} from './template-fidelity.js';
import {templatePlan,templateRegions} from './template-layout.js';
// Helpers run in the browser. Keep coordinates in page pixels until export.
export function templateInput(files){
 const ext=files.map(f=>f.name.toLowerCase().split('.').pop());
 if(files.length===1&&ext[0]==='pdf'){
  if(!files[0].size||files[0].size>256*1024*1024)throw Error('PDF 为空或超过 256 MB，请分卷后导入。');
  return 'pdf';
 }
 if(!files.length||files.length>30||files.reduce((n,f)=>n+f.size,0)>30*1024*1024)throw Error('请一次选择 1 个文档或最多 30 张图片，总计不超过 30 MB。');
 if(files.length===1&&ext[0]==='pptx')return ext[0];
 if(ext.every(x=>['png','jpg','jpeg','webp'].includes(x)))return 'images';
 throw Error('请选择一份 PDF、PPTX 或一组 PNG、JPG、JPEG、WebP 图片。');
}

export function templateLines(items,viewport,transform,fonts={}){
 const lines=[];
 for(const item of items){
  if(!item.str?.trim())continue;
  const [a,b,c,d,x,y]=transform(viewport.transform,item.transform);
  const font=Math.hypot(c,d),angle=Math.atan2(b,a)*180/Math.PI;
  const w=item.width*viewport.scale;
  if(!Number.isFinite(x+y+font+w)||font<1||w<1)continue;
  const text=item.str.replace(/[\u0000-\u001f]/g,'');
  const prev=lines.at(-1),gap=prev?x-prev.x-prev.w:0;
  if(prev&&Math.abs(angle)<.5&&Math.abs(prev.angle)<.5&&Math.abs(prev.baseline-y)<font*.18&&Math.abs(prev.font-font)<font*.08&&gap>=-font*.15&&gap<font*.65){
   prev.text+=(gap>font*.2&&!/\s$/.test(prev.text)?' ':'')+text;
   prev.w=x+w-prev.x;
  }else{
   const family=fonts[item.fontName]||'';
   lines.push({text,x,y:y-font*.86,baseline:y,font,w,h:font*1.2,angle,...templateFont(family)});
  }
 }
 return lines;
}

// Foreground colour is sampled from actual glyph pixels, excluding the
// background. For scans interpolate between the two edges of each text line.
export function separateInk(ctx,line,clean){
 const {width,height}=ctx.canvas;
 const left=Math.max(0,Math.floor(line.x)-2),top=Math.max(0,Math.floor(line.y)-2);
 const w=Math.min(width-left,Math.ceil(line.w)+5),h=Math.min(height-top,Math.ceil(line.h)+5);
 if(w<2||h<2)return false;
 const image=ctx.getImageData(left,top,w,h),rgb=image.data;
 const bg=clean?.getImageData(left,top,w,h).data;
 let best=-1,color=[30,42,52];
 for(let x=0;x<w;x++){
  for(let y=1;y<h-1;y++){
   const k=(y*w+x)*4;
   let distance=0;
   for(let c=0;c<3;c++){
    const j=k+c;
    const paper=bg?bg[j]:(rgb[x*4+c]*(h-1-y)+rgb[((h-1)*w+x)*4+c]*y)/(h-1);
    distance+=Math.abs(rgb[j]-paper);
   }
   if(distance>best){best=distance;color=[rgb[k],rgb[k+1],rgb[k+2]]}
  }
 }
 if(best<24)return false;
 if(!bg){
  for(let x=0;x<w;x++)for(let y=1;y<h-1;y++)for(let c=0;c<3;c++){
   rgb[(y*w+x)*4+c]=(rgb[x*4+c]*(h-1-y)+rgb[((h-1)*w+x)*4+c]*y)/(h-1);
  }
  ctx.putImageData(image,left,top);
 }
 line.color=color.map(v=>v.toString(16).padStart(2,'0')).join('');
 return true;
}

export async function convertTemplate(files,kind,progress,forceScan=false){
 if(location.protocol==='file:')throw Error('请在网站中打开转换工具，离线文件只支持 PPTX。');
 const slides=[],canvas=document.createElement('canvas'),clean=document.createElement('canvas');
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),base=clean.getContext('2d',{willReadFrequently:true});
 let task,ocr,lib,bytes=0,scans=0;
 function resize(w,h){
  if(!Number.isFinite(w+h)||w<=0||h<=0||w/h<.25||w/h>4)throw Error('页面比例异常，请裁剪后再导入。');
  const scale=1800/Math.max(w,h);
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  return scale;
 }
 async function scan(){
  scans++;
  if(!window.Tesseract)await new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src='/vendor/ocr.js';
   script.onload=resolve;script.onerror=()=>reject(Error('请联网加载文字识别组件。'));document.head.appendChild(script);
  });
  if(!ocr){
   const dir=location.origin+'/vendor';
   ocr=await window.Tesseract.createWorker(['chi_sim','eng'],1,{workerPath:dir+'/ocr-worker.js',corePath:dir+'/ocr-core.wasm.js',langPath:dir,workerBlobURL:false});
   await ocr.setParameters({tessedit_pageseg_mode:'11'});
  }
  // Large display headings can be read as Latin glyphs at full resolution.
  // Compare two scales before erasing any pixels from the original.
  clean.width=Math.round(canvas.width*8/15);clean.height=Math.round(canvas.height*8/15);
  base.drawImage(canvas,0,0,clean.width,clean.height);
  const lines=[];
  for(const input of [clean,canvas]){
   const scale=canvas.width/input.width;
   const {data}=await ocr.recognize(input,{}, {blocks:true});
   for(const block of data.blocks||[])for(const para of block.paragraphs)for(const l of para.lines){
    const text=l.text.trim().replace(/([\u3400-\u9fff])\s+(?=[\u3400-\u9fff])/g,'$1');
    if(!text||l.confidence<35)continue;
    const {x0,y0,x1,y1}=l.bbox;
    const x=x0*scale,y=y0*scale,w=(x1-x0)*scale,h=(y1-y0)*scale;
    const line={text,x,y,w,h,font:h*1.08,angle:0,score:l.confidence};
    const overlaps=lines.filter(a=>
     Math.min(x+w,a.x+a.w)-Math.max(x,a.x)>.5*Math.min(a.w,w)&&
     Math.min(y+h,a.y+a.h)-Math.max(y,a.y)>.5*Math.min(a.h,h));
    if(overlaps.some(a=>a.score>=line.score))continue;
    for(const old of overlaps)lines.splice(lines.indexOf(old),1);
    lines.push(line);
   }
  }
  return lines.sort((a,b)=>a.y-b.y||a.x-b.x).filter(l=>separateInk(ctx,l,null));
 }
 try{
  let pdf;
  if(kind==='pdf'){
   progress('正在本机读取 PDF…');
   const path=location.origin+'/vendor/pdf/';
   lib=await import(path+'build/pdf.min.mjs');
   lib.GlobalWorkerOptions.workerSrc=path+'build/pdf.worker.min.mjs';
   task=lib.getDocument({data:await files[0].arrayBuffer(),cMapUrl:path+'cmaps/',cMapPacked:true,standardFontDataUrl:path+'standard_fonts/',wasmUrl:path+'wasm/',isEvalSupported:false,stopAtErrors:false});
   pdf=await task.promise;
   if(pdf.numPages>100)throw Error('请将 PDF 拆分为每份不超过 100 页后再导入。');
  }
  const count=pdf?pdf.numPages:files.length;
  for(let i=0;i<count;i++){
   const label='第 '+(i+1)+' / '+count+' 页';
   progress(label+' · 正在分离文字和背景…');
   let lines=[],background=canvas,pictures=[];
   if(pdf){
    const page=await pdf.getPage(i+1),size=page.getViewport({scale:1});
    const viewport=page.getViewport({scale:resize(size.width,size.height)});
    const content=forceScan?null:await page.getTextContent().catch(()=>null);
    const opts={viewport,annotationMode:lib.AnnotationMode.DISABLE};
    await page.render({...opts,canvas}).promise;
    const fonts={};
    for(const [key,style] of Object.entries(content?.styles||{})){
     fonts[key]=page.commonObjs.has(key)?page.commonObjs.get(key).name:style.fontFamily;
    }
    const items=templateLines(content?.items||[],viewport,lib.Util.transform,fonts);
    if(items.length){
     const ops=await page.getOperatorList({annotationMode:opts.annotationMode});
     const {fnArray}=ops;pictures=pdfPictures(ops,lib,viewport);
     const skip=new Set([lib.OPS.showText,lib.OPS.showSpacedText,lib.OPS.nextLineShowText,lib.OPS.nextLineSetSpacingShowText]);
     clean.width=canvas.width;clean.height=canvas.height;
     await page.render({...opts,canvas:clean,operationsFilter:n=>!skip.has(fnArray[n])}).promise;
     lines=items.filter(l=>separateInk(ctx,l,base)||Math.abs(l.angle)>.5);
     if(lines.length)background=clean;
    }
    page.cleanup();
   }else{
    const img=await createImageBitmap(files[i]);
    try{
     resize(img.width,img.height);ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
     ctx.drawImage(img,0,0,canvas.width,canvas.height);
    }finally{img.close()}
   }
   const thumb=document.createElement('canvas'),ratio=450/Math.max(canvas.width,canvas.height);
   thumb.width=Math.round(canvas.width*ratio);thumb.height=Math.round(canvas.height*ratio);
   thumb.getContext('2d').drawImage(canvas,0,0,thumb.width,thumb.height);
   const reference=thumb.toDataURL('image/jpeg',.78),scanned=!lines.length;
   if(!lines.length){progress(label+' · 正在识别图片中的中英文…');lines=await scan()}
   let data=background.toDataURL('image/jpeg',.93);
   const budget=(40*1024*1024-bytes)/(count-i);
   if(data.length>budget){
    const small=document.createElement('canvas');
    for(const ratio of [1,.8,.6,.45,.32]){
     small.width=Math.round(canvas.width*ratio);small.height=Math.round(canvas.height*ratio);
     small.getContext('2d').drawImage(background,0,0,small.width,small.height);
     data=small.toDataURL('image/jpeg',.82);
     if(data.length<=budget)break;
    }
   }
   bytes+=data.length;
   if(bytes>40*1024*1024||lines.length>600)throw Error('页面内容过多，请减少页数或简化模板再试。');
   const ranked=[...lines].sort((a,b)=>b.font-a.font||a.y-b.y);
   const title=ranked[0]||{text:'图片背景'},main=ranked[1]||{area:0};
   slides.push({i,lines,title,pictures,scanned,reference,main:{...main,area:main.w*main.h||0},data,width:canvas.width,height:canvas.height});
  }
  return {converted:true,slides,scans};
 }catch(e){
  if(e.name==='PasswordException')throw Error('请先解除 PDF 密码保护后再导入。');
  if(e.message?.includes('请'))throw e;
  throw Error('转换失败，请检查文件是否损坏，或联网重新加载转换组件。');
 }finally{
  await ocr?.terminate();await task?.destroy();canvas.width=clean.width=0;
 }
}

export async function convertedDeck(source,pages,slots){
 const ppt=new window.PptxGenJS();
 const measure=document.createElement('canvas').getContext('2d');
 const first=source.slides[0],unit=13.333/Math.max(first.width,first.height);
 const width=first.width*unit,height=first.height*unit;
 ppt.defineLayout({name:'Template',width,height});ppt.layout='Template';ppt.author='启知未来';
 const plan=pages?templatePlan(source,pages,slots):null;
 for(const [i,p] of (pages||source.slides).entries()){
  const src=pages?plan[i].src:p;
  const slide=ppt.addSlide(),s=Math.min(width/src.width,height/src.height);
  const x=(width-src.width*s)/2,y=(height-src.height*s)/2;
  slide.addImage({data:src.data,x,y,w:src.width*s,h:src.height*s,objectName:'页面背景'});
  const shared={fontFace:'Microsoft YaHei',margin:0,paraSpaceAfter:0,paraSpaceBefore:0,lang:'zh-CN',valign:'middle',fit:'shrink'};
  if(!pages){
   for(const l of src.lines){
    if(!l.text.trim())continue;
    const angle=l.angle*Math.PI/180,dx=l.w*.5,dy=l.h*.5;
    const baseline=l.baseline??l.y,offset=l.y+dy-baseline;
    const cx=l.x+dx*Math.cos(angle)-offset*Math.sin(angle);
    const cy=baseline+dx*Math.sin(angle)+offset*Math.cos(angle);
    const fontFace=l.face&&!l.substitute?l.face:source.serif?'Noto Serif CJK SC':l.face||'Microsoft YaHei';
    measure.font=l.font+'px '+templateCssFont(fontFace);
    const natural=measure.measureText(l.text).width*1.055;
    const right=src.lines.reduce((r,a)=>a!==l&&a.x>l.x+l.w*.9&&a.y<l.y+l.h&&a.y+a.h>l.y?Math.min(r,a.x):r,src.width);
    const room=Math.max(l.w,right-l.x);
    const box=Math.min(room,Math.max(l.w,natural));
    const size=l.font*Math.min(1,box/Math.max(1,natural));
    slide.addText(l.text,{...shared,fontFace,bold:!!l.bold,italic:!!l.italic,x:x+(cx-dx)*s,y:y+(cy-dy)*s,w:box*s,h:l.h*s,
     fontSize:Math.max(1,size*s*72),wrap:false,color:l.color||'243448',rotate:(l.angle+360)%360});
   }
   slide.addNotes(src.lines.length?'':'此页未识别到文字，已作为独立图片保留。');
  }else{
   const regions=templateRegions(src,p,plan[i].layout,i,source.serif);
   const warnings=pageWarnings(src,regions);
   if(!regions.length||warnings.includes('文字超出页面')||warnings.includes('文字可能溢出'))throw Error('第 '+(i+1)+' 页文字超出可用空间，请精简或更换版式。');
   for(const box of regions){
    slide.addText(box.value,{...shared,x:x+box.x*s,y:y+box.y*s,w:box.w*s,h:box.h*s,fontSize:box.size*s*72,bold:box.bold,italic:box.italic,valign:'middle',align:box.align,fontFace:box.face,charSpacing:box.tracking*s*72,
     color:box.c,...(!src.lines.length?{fill:{color:'FFFFFF',transparency:10},margin:5}:{})});
   }
   slide.addNotes(regions.some(box=>box.value===p.body)?p.notes||'':[p.notes,p.body].filter(Boolean).join('\n'));
  }
 }
 return ppt.write({outputType:'blob',compression:true});
}
