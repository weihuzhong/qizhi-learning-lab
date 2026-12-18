// Only include public drawing dependencies, never the original package,
// external relationships, scripts, comments, or embedded files.
export function nativeDesign(source,out,parse,save,types){
 const {files,xml,all,relNS}=source;
 const pres=parse('ppt/presentation.xml'),links=parse('ppt/_rels/presentation.xml.rels');
 const copied=new Map(),masters=new Set();
 const part=(base,target)=>{
  if(!target||/[\\?#:%]/.test(target))return '';
  const url=new URL(target,'https://template.invalid/'+base);
  return url.origin==='https://template.invalid'?url.pathname.slice(1):'';
 };
 const relPath=p=>p.replace(/([^/]+)$/,'_rels/$1.rels');
 function copy(path){
  if(copied.has(path))return copied.get(path);
  const match=path.match(/^ppt\/(slideMasters|slideLayouts|theme|media)\/([\w.-]+)$/);
  if(!match||!files[path])return;
  const folder=match[1],media=folder==='media';
  if(media?!/\.(png|jpe?g|gif)$/i.test(path):!path.endsWith('.xml'))return;
  const name='source'+copied.size+'.'+path.split('.').pop();
  const dest='ppt/'+folder+'/'+name;
  copied.set(path,dest);
  if(media){
   out[dest]=files[path];
   const ext=name.split('.').pop().toLowerCase();
   if(!all(types,'Default').some(t=>t.getAttribute('Extension')===ext)){
    const el=types.createElementNS(types.documentElement.namespaceURI,'Default');
    el.setAttribute('Extension',ext);el.setAttribute('ContentType','image/'+(ext==='jpg'?'jpeg':ext));types.documentElement.appendChild(el);
   }
   return dest;
  }
  const doc=xml(path),kind=folder==='theme'?'theme':folder.slice(0,-1);
  const override=types.createElementNS(types.documentElement.namespaceURI,'Override');
  override.setAttribute('PartName','/'+dest);
  override.setAttribute('ContentType','application/vnd.openxmlformats-officedocument.'+(kind==='theme'?'theme':'presentationml.'+kind)+'+xml');
  types.documentElement.appendChild(override);
  for(const tag of ['oleObj','contentPart','controls','hlinkClick','hlinkHover','audioFile','videoFile','custDataLst','extLst'])all(doc,tag).forEach(e=>e.parentNode.removeChild(e));
  const valid=new Set();
  if(files[relPath(path)]){
   const rels=xml(relPath(path));
   for(const r of all(rels,'Relationship')){
    const type=r.getAttribute('Type')?.split('/').pop();
    const target=part(path,r.getAttribute('Target'));
    const expected={slideLayout:'slideLayouts',slideMaster:'slideMasters',image:'media',theme:'theme'}[type];
    if(!expected||r.getAttribute('TargetMode')==='External'||!target.startsWith('ppt/'+expected+'/')){r.parentNode.removeChild(r);continue}
    const ref=copy(target);
    if(!ref){r.parentNode.removeChild(r);continue}
    r.setAttribute('Type',relNS+'/'+type);
    r.setAttribute('Target','../'+ref.slice(4));valid.add(r.getAttribute('Id'));
   }
   save(relPath(dest),rels);
  }
  for(const e of all(doc,'*'))for(const a of Array.from(e.attributes)){
   if(a.namespaceURI===relNS&&!valid.has(a.value))e.removeAttributeNode(a);
  }
  if(kind==='slideMaster'){
   const id='qzMaster'+masters.size;
   const ref=links.createElementNS(links.documentElement.namespaceURI,'Relationship');
   ref.setAttribute('Id',id);ref.setAttribute('Target',dest.slice(4));ref.setAttribute('Type',relNS+'/slideMaster');
   links.documentElement.appendChild(ref);
   const slot=pres.createElementNS(pres.documentElement.namespaceURI,'p:sldMasterId');
   slot.setAttribute('id',String(3000000000+masters.size));slot.setAttributeNS(relNS,'r:id',id);
   all(pres,'sldMasterIdLst')[0].appendChild(slot);
   masters.add(dest);
   all(doc,'sldLayoutId').forEach((l,i)=>l.setAttribute('id',String(3100000000+masters.size*3000+i)));
  }
  save(dest,doc);
  return dest;
 }
 return {
  apply(src,rels){
   const path='ppt/slides/'+src.path;
   if(!files[relPath(path)])return false;
   const layout=all(xml(relPath(path)),'Relationship').find(r=>r.getAttribute('Type')?.endsWith('/slideLayout')&&r.getAttribute('TargetMode')!=='External');
   const target=part(path,layout?.getAttribute('Target'));
   const ref=target.startsWith('ppt/slideLayouts/')&&copy(target);
   if(!ref)return false;
   all(rels,'Relationship').find(r=>r.getAttribute('Type').endsWith('/slideLayout'))?.setAttribute('Target','../'+ref.slice(4));
   return true;
  },
  finish(){save('ppt/presentation.xml',pres);save('ppt/_rels/presentation.xml.rels',links)}
 };
}

export function templateFont(name=''){
 const clean=name.replace(/^[A-Z]{6}\+/,'').replace(/[-,](Regular|Bold|Italic|Medium|Light|Black|Heavy|Semibold).*$/i,'').trim();
 const type=clean.toLowerCase();
 const map=[
  [/simhei|黑体/,'SimHei'],[/sim(sun|plifiedsong)|宋体/,'SimSun'],[/kai|楷/,'KaiTi'],
  [/yahei|雅黑/,'Microsoft YaHei'],[/sourcehanserif|notoserif|思源宋/,'Noto Serif CJK SC'],
  [/sourcehansans|notosans|思源黑/,'Noto Sans CJK SC'],[/times/,'Times New Roman'],
  [/georgia/,'Georgia'],[/arial/,'Arial'],[/calibri/,'Calibri'],[/helvetica/,'Helvetica']
 ];
 const match=map.find(([re])=>re.test(type));
 const serif=/song|ming|serif|宋|明/.test(type)&&!/sans/.test(type);
 return {face:match?.[1]||(serif?'Noto Serif CJK SC':'Microsoft YaHei'),originalFont:clean.slice(0,100),
  substitute:!match,bold:/bold|black|heavy|粗/i.test(name),italic:/italic|oblique/i.test(name)};
}

export function templateCssFont(face){
 if(face==='Noto Serif CJK SC')return '"Noto Serif SC Variable","Noto Serif CJK SC","Songti SC",SimSun,serif';
 return '"'+String(face).replace(/[^a-zA-Z0-9 -]/g,'')+'",'+(/Georgia|Times|SimSun|KaiTi/.test(face)?'serif':'sans-serif');
}

export function pageWarnings(src,regions=[]){
 const warnings=new Set();
 if(!src.lines.length)warnings.add('图片页未识别出文字');
 if(src.scanned)warnings.add('扫描页，需核对识别文字与底图');
 if(src.lines.some(l=>l.substitute))warnings.add('部分字体使用近似字形');
 if(src.lines.some(l=>Math.abs(l.angle)>1))warnings.add('有旋转文字，请核对方向');
 const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
 for(const [i,r] of regions.entries()){
  if(r.x<0||r.y<0||r.x+r.w>src.width+1||r.y+r.h>src.height+1)warnings.add('文字超出页面');
  if(r.size/src.height<.022)warnings.add('字号偏小');
  if(r.size<r.originalSize*.67)warnings.add('较原字号缩小超过三分之一');
  const rows=r.value.split('\n').reduce((s,line)=>s+Math.max(1,Math.ceil(Array.from(line).reduce((n,c)=>n+(/[ -~]/.test(c)?.57:1),0)*r.size/r.w)),0);
  if(rows*r.size*1.21>r.h+1)warnings.add('文字可能溢出');
  if(regions.slice(i+1).some(b=>overlap(r,b)>Math.min(r.w*r.h,b.w*b.h)*.06))warnings.add('文字区域交叠');
  if(src.pictures?.some(pic=>overlap(r,pic)>r.w*r.h*.15&&!src.lines.some(l=>overlap(l,pic)>l.w*l.h*.1&&overlap(l,r)>0)))warnings.add('文字可能遮挡配图');
 }
 return [...warnings];
}

// Collect rectangular image placements in PDF display coordinates. Full-bleed
// backgrounds are deliberately excluded from the obstruction check.
export function pdfPictures(ops,lib,view){
 const stack=[],result=[],O=lib.OPS,T=lib.Util.transform;
 let matrix=view.transform;
 for(const [i,op] of ops.fnArray.entries()){
  if(op===O.save)stack.push(matrix);
  else if(op===O.restore)matrix=stack.pop()||view.transform;
  else if(op===O.transform)matrix=T(matrix,ops.argsArray[i]);
  else if(op===O.paintImageXObject||op===O.paintInlineImageXObject){
   const [a,b,c,d,e,f]=matrix;
   const w=Math.abs(a)+Math.abs(c),h=Math.abs(b)+Math.abs(d);
   const ratio=w*h/(view.width*view.height);
   if(ratio>.012&&ratio<.7&&result.length<80)result.push({x:e+Math.min(0,a)+Math.min(0,c),y:f+Math.min(0,b)+Math.min(0,d),w,h});
  }
 }
 return result;
}

// Freeze the browser's actual line breaks in a separate presentation copy.
// Keep native editable text in the normal export and notes in both copies.
export async function rasterSlide(scene,paint,i){
 const root=document.createElement('div');
 root.className='q-mini';root.setAttribute('aria-hidden','true');
 Object.assign(root.style,{position:'fixed',top:'0',left:'-4000px',width:'1920px',height:'1080px',maxWidth:'none',pointerEvents:'none'});
 document.body.appendChild(root);
 try{
   paint(root,scene);
   const elements=Array.from(root.children);
   await Promise.all(elements.filter(el=>el.tagName==='IMG').map(el=>el.decode()));
   root.getBoundingClientRect();
   await document.fonts.ready;
   const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;
   const ctx=canvas.getContext('2d'),bounds=root.getBoundingClientRect();
   ctx.fillStyle='#'+scene.bg;ctx.fillRect(0,0,1920,1080);
   for(const [j,a] of scene.nodes.entries()){
    const el=elements[j],rect=el.getBoundingClientRect();
    const x=rect.x-bounds.x,y=rect.y-bounds.y;
    if(a.photo){ctx.drawImage(el,x,y,rect.width,rect.height);continue}
    ctx.fillStyle='#'+a.c;
    if(a.value==null){
     ctx.beginPath();
     if(a.circle)ctx.ellipse(x+rect.width/2,y+rect.height/2,rect.width/2,rect.height/2,0,0,2*Math.PI);
     else if(a.points)a.points.forEach(([px,py],k)=>ctx[k?'lineTo':'moveTo'](px*1.5,py*1.5));
     else ctx.rect(x,y,rect.width,rect.height);
     ctx.fill();continue;
    }
    const style=getComputedStyle(el),range=document.createRange();
    ctx.font=style.fontStyle+' '+style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
    if('letterSpacing' in ctx)ctx.letterSpacing=style.letterSpacing;
    ctx.textBaseline='middle';
    const lines=[];
    let offset=0;
    for(const ch of el.textContent){
     range.setStart(el.firstChild,offset);offset+=ch.length;range.setEnd(el.firstChild,offset);
     if(ch==='\n')continue;
     const r=range.getBoundingClientRect();
     if(!r.width)continue;
     const cy=r.y+r.height/2-bounds.top;
     if(!lines.length||Math.abs(lines.at(-1).y-cy)>parseFloat(style.fontSize)*.5)lines.push({text:'',x:r.x-bounds.left,y:cy});
     lines.at(-1).text+=ch;
    }
    for(const line of lines){
     if(line.y<y-1||line.y>y+rect.height+1)throw Error('第 '+(i+1)+' 页文字越界，请调整内容或更换版式。');
     ctx.fillText(line.text,line.x,line.y,Math.max(1,x+rect.width-line.x));
    }
   }
   return canvas;
 }finally{root.remove()}
}

export async function fixedTemplateDeck(pages,scenes,paint,progress){
 const ppt=new window.PptxGenJS();
 ppt.layout='LAYOUT_WIDE';ppt.title=pages[0].title;ppt.author='启知未来';
  for(const [i,scene] of scenes.entries()){
   progress(i+1,scenes.length);
   const canvas=await rasterSlide(scene,paint,i);
   const slide=ppt.addSlide();
   slide.addImage({data:canvas.toDataURL('image/jpeg',.96),x:0,y:0,w:13.333333,h:7.5});
   slide.addNotes([pages[i].title,pages[i].body,pages[i].notes].filter(Boolean).join('\n'));
   canvas.width=0;
  }
  return await ppt.write({outputType:'blob',compression:true});

}

export function nativeTemplatePlan(slides,pages,slots={}){
 const valid=slides.filter(s=>s.main&&s.title),cover=valid[0];
 const inner=valid.length>1?valid.slice(1):valid;
 const used=new Map();
 return pages.map((p,i)=>{
  const kind=i===0?'cover':p.layout==='对照'?'compare':p.layout==='提问'?'question':'body';
  const manual=slides[slots.picks?.get(p)??slots[kind]];
  if(manual?.main)return manual;
  if(!i)return cover;
  const count=p.body.split(/\n+|(?<=[。！？；])/).filter(Boolean).length;
  let best=-Infinity,chosen;
  for(const s of inner){
   const closing=/谢谢|感谢聆听|thank you/i.test(s.title.text);
   const columns=s.columns?.length||1;
   const score=(closing?-100:0)+(columns===count?6:0)+(columns===2&&kind==='compare'?8:0)-
    (columns>count?12:0)-(used.get(s)||0)*9-Math.abs(i-s.i)*.04;
   if(score>best){best=score;chosen=s}
  }
  used.set(chosen,(used.get(chosen)||0)+1);
  return chosen;
 });
}
