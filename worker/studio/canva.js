import {nativeDesign,pageWarnings,nativeTemplatePlan} from './template-fidelity.js';
export function canvaCatalog(){
 return [
  ['杂志排版',[
   ['EAG8k_6u9cw','米绿文艺作品集',15,'美术鉴赏、作品讲评'],
   ['EAGHQGER6CU','褐黄莫兰迪',20,'阅读分享、专题讲解'],
   ['EAFzRsdvhZQ','莫兰迪课堂',20,'图文导读、单元复习'],
   ['EAHAV4dPxeg','清新简约',15,'研究汇报、跨学科展示']]],
  ['现代公开课',[
   ['EAGxuT3OapM','蓝色极简',16,'理科讲解、要点推导'],
   ['EAHVVRgJoR8','蓝白简约',15,'概念讲授、教师培训'],
   ['EAGjfeQdoco','黄绿几何',17,'数学探究、小组活动'],
   ['EAF40-nw2F4','淡雅公开课',20,'课堂讨论、活动复盘']]],
  ['国风人文',[
   ['EAHAsutB45M','米棕古典',19,'古诗词、文言文精读'],
   ['EAGpSrDvhx4','蓝色水墨',15,'山水诗、历史地理'],
   ['EAHKqWFqqsY','青绿山水',15,'国画鉴赏、艺术赏析'],
   ['EAHGJetQ86I','红绿东方美学',15,'传统文化、非遗课程']]],
  ['明快小学',[
   ['EAGcPuCSrAs','绿色黑板',15,'低年级课堂、班会'],
   ['EAHLzxhsYYI','黄白童趣',15,'识字、口语表达'],
   ['EAGceOZRVWs','蓝色卡通',18,'小学综合实践'],
   ['EAHAtibDpsc','蓝色手绘',15,'主题班会、心理健康']]]
 ];
}

// Read local PPTX layout candidates. Resolve slide order from the presentation,
// not ZIP order. No uploaded code, remote media or embedded objects are executed.
export function readCanvaFile(bytes,zip=window.fflate){
 if(bytes.byteLength>30*1024*1024)throw Error('文件超过 30 MB，请先在可画中只导出要使用的几页。');
 let size=0,count=0;
 const files=zip.unzipSync(new Uint8Array(bytes),{filter:f=>{
  if(++count>2500||(size+=f.originalSize)>120*1024*1024||f.originalSize>30*1024*1024)throw Error('文件展开后过大，请减少页数或压缩图片。');
  return /^ppt\/(?:presentation\.xml|_rels\/presentation\.xml\.rels|slides\/(?:_rels\/)?slide\d+\.xml(?:\.rels)?|(?:slideLayouts|slideMasters|theme)\/(?:_rels\/)?[\w.-]+\.xml(?:\.rels)?|media\/[\w.-]+\.(?:png|jpe?g|gif))$/i.test(f.name);
 }});
 const all=(e,tag)=>Array.from(e?.getElementsByTagNameNS('*',tag)||[]);
 function xml(path){
  if(!files[path])throw Error('缺少演示文稿页面，请导入从可画下载的 PPTX。');
  const source=zip.strFromU8(files[path]);
  if(/<!DOCTYPE/i.test(source))throw Error('不支持此文件格式。');
  const doc=new DOMParser().parseFromString(source,'application/xml');
  if(all(doc,'parsererror').length)throw Error('文件中的页面格式有误。');
  return doc;
 }
 const pres=xml('ppt/presentation.xml'),dims=all(pres,'sldSz')[0];
 const width=Number(dims?.getAttribute('cx')),height=Number(dims?.getAttribute('cy'));
 if(!(width>0&&height>0&&width/height>=.25&&width/height<=4))throw Error('页面尺寸异常，请检查原模板。');
 const relNS='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const links=all(xml('ppt/_rels/presentation.xml.rels'),'Relationship');
 const slides=all(pres,'sldId').map((el,i)=>{
  const path=links.find(r=>r.getAttribute('Id')===el.getAttributeNS(relNS,'id'))?.getAttribute('Target')?.split('/').pop();
  if(!/^slide\d+\.xml$/.test(path))throw Error('无法读取模板页序。');
  const root=xml('ppt/slides/'+path);
  const boxes=all(root,'sp').map(sp=>{
   const text=all(sp,'t').map(t=>t.textContent).join('').trim();
   const ext=all(all(sp,'xfrm')[0],'ext')[0];
   const area=Number(ext?.getAttribute('cx'))*Number(ext?.getAttribute('cy'));
   const pos=all(all(sp,'xfrm')[0],'off')[0];
   const rect=pos&&ext?{x:Number(pos.getAttribute('x')),y:Number(pos.getAttribute('y')),w:Number(ext.getAttribute('cx')),h:Number(ext.getAttribute('cy'))}:null;
   const font=Number(all(sp,'rPr')[0]?.getAttribute('sz'))||1800;
   return {sp,text,area:area||1,font,rect};
  }).filter(b=>b.text);
  const title=boxes.find(b=>b.text.includes('{{标题}}'))||boxes.filter(b=>!/{{(?:正文[12]?|页码)}}/.test(b.text)).sort((a,b)=>b.font-a.font||b.area-a.area)[0];
  const body=boxes.filter(b=>b!==title).sort((a,b)=>b.area-a.area);
  const main=body.find(b=>b.text.includes('{{正文}}'))||body.find(b=>b.text.includes('{{正文1}}'))||body.find(b=>!b.text.includes('{{页码}}'));
  const columns=body.filter(b=>b.rect&&main?.rect&&b.area>main.area*.52&&Math.abs(b.rect.y-main.rect.y)<height*.13&&!/{{/.test(b.text)).sort((a,b)=>a.rect.x-b.rect.x);
  return {i,path,root,boxes,title,main,columns:columns.length>1&&columns.includes(main)&&columns.every((b,j)=>!j||columns[j-1].rect.x+columns[j-1].rect.w<=b.rect.x+width*.02)?columns:[]};
 });
 if(!slides.some(s=>s.main))throw Error('没有找到同时含标题和正文的页面。请在可画添加两个独立文本框后重新导出。');
 const warnings=[];
 for(const slide of slides){
  const reasons=[];
  if(!slide.main)reasons.push('缺少可替换的标题和正文');
  if(slide.boxes.some(b=>!b.rect))reasons.push('文本框位置继承自母版，请预览核对');
  if(slide.boxes.some(b=>b.rect&&(b.rect.x<0||b.rect.y<0||b.rect.x+b.rect.w>width+1||b.rect.y+b.rect.h>height+1)))reasons.push('文字可能超出页面');
  if(['oleObj','videoFile','audioFile','timing','transition','chart','relIds'].some(tag=>all(slide.root,tag).length))reasons.push('动画、图表或媒体可能无法保留');
  if(reasons.length)warnings.push('原第 '+(slide.i+1)+' 页 · '+reasons.join('，'));
 }
 return {slides,width,height,files,xml,all,relNS,warnings};
}

// Rebuild the package with fresh presentation relationships and speaker notes.
// Retain native drawing objects and embedded PNG/JPEG assets from chosen pages.
export async function mergeCanva(source,pages,slots){
 const {slides,width,height,files,xml,all,relNS}=source;
 const ppt=new window.PptxGenJS(),zip=window.fflate;
 const plan=nativeTemplatePlan(slides,pages,slots);
 ppt.defineLayout({name:'CLASS',width:width/914400,height:height/914400});ppt.layout='CLASS';
 ppt.title=pages[0].title;ppt.author='启知未来';
 for(const p of pages)ppt.addSlide().addNotes(p.notes||'');
 const out=zip.unzipSync(new Uint8Array(await ppt.write({outputType:'arraybuffer'})));
 const parse=key=>new DOMParser().parseFromString(zip.strFromU8(out[key]),'application/xml');
 const save=(key,doc)=>{out[key]=zip.strToU8(new XMLSerializer().serializeToString(doc))};
 const draw='http://schemas.openxmlformats.org/drawingml/2006/main';
 const types=parse('[Content_Types].xml');
 const embedded=new Map(),design=nativeDesign(source,out,parse,save,types);
 // Estimate line count from the source box in points. Preserve the original
 // weight, colour and typeface, and use PowerPoint autofit as a second guard.
 function fit(sp,value){
  const xfrm=all(sp,'xfrm')[0],ext=all(xfrm,'ext')[0];
  const w=Number(ext?.getAttribute('cx'))/12700-14.4,h=Number(ext?.getAttribute('cy'))/12700-7.2;
  if(!(w>0&&h>0&&value))return null;
  const size=Number(all(sp,'rPr')[0]?.getAttribute('sz'))/100||20;
  const units=value.split('\n').map(line=>Array.from(line).reduce((v,c)=>v+(/[ -~]/.test(c)?.6:1),0));
  let pt=size;
  while(pt>12&&units.reduce((v,n)=>v+Math.max(1,Math.ceil(n*pt*1.04/w)),0)*pt*1.3>h)pt--;
  return Math.round(pt*100);
 }
 function fill(sp,value){
  const tx=all(sp,'txBody')[0];if(!tx)return;
  const para=all(tx,'p')[0],style=all(tx,'rPr')[0],align=all(para,'pPr')[0];
  const fitted=fit(sp,value);
  all(tx,'p').forEach(x=>x.remove());
  for(const line of value.split('\n')){
   const p=tx.ownerDocument.createElementNS(draw,'a:p');
   if(align)p.append(align.cloneNode(true));
   const r=p.ownerDocument.createElementNS(draw,'a:r'),t=p.ownerDocument.createElementNS(draw,'a:t');
   const format=style?.cloneNode(true)||p.ownerDocument.createElementNS(draw,'a:rPr');
   if(fitted)format.setAttribute('sz',String(fitted));
   r.append(format);
   t.textContent=line;r.append(t);p.append(r);tx.append(p);
  }
  const props=all(tx,'bodyPr')[0];
  if(props){
   props.setAttribute('wrap','square');
   for(const key of ['noAutofit','spAutoFit','normAutofit'])all(props,key).forEach(x=>x.remove());
   props.append(tx.ownerDocument.createElementNS(draw,'a:normAutofit'));
  }
 }
 for(const [i,p] of pages.entries()){
  const src=plan[i];
  if(!src?.main)throw Error('请选择包含标题和正文两个文本框的模板页。');
  const key='ppt/slides/slide'+(i+1)+'.xml',rk='ppt/slides/_rels/slide'+(i+1)+'.xml.rels';
  const doc=parse(key),rels=parse(rk);
  const inherited=design.apply(src,rels);
  const content=doc.importNode(all(src.root,'cSld')[0],true);
  const shapes=all(content,'sp').filter(s=>all(s,'t').some(t=>t.textContent.trim()));
  const parts=p.body.split(/\n+|(?<=[。！？；])/).filter(Boolean);
  const columns=src.columns||[];
  for(const [j,sp] of shapes.entries()){
   const b=src.boxes[j];
   const numbered=src.boxes.find(x=>x.text.includes('{{正文2}}'))&&src.main.text.includes('{{正文1}}');
   const lines=p.body.split('\n');
   let val='';
   if(b===src.title)val=p.title;
   else if(b?.text.includes('{{页码}}'))val=String(i+1);
   else if(numbered&&b?.text.includes('{{正文2}}'))val=lines.slice(1).join('\n');
   else if(columns.includes(b)&&parts.length>=columns.length){
    const k=columns.indexOf(b);
    val=k===columns.length-1?parts.slice(k).join(''):parts[k];
   }
   else if(b===src.main)val=numbered?lines[0]:p.body;
   else if(/^(?:PART\s*)?\d{1,2}$/i.test(b?.text))val=b.text;
   else if(/^CLASSROOM PRESENTATION$/i.test(b?.text))val=b.text;
   fill(sp,val);
  }
  if(!inherited)all(content,'ph').forEach(x=>x.remove());
  for(const frame of all(content,'graphicFrame'))if(!all(frame,'tbl').length)frame.remove();
  for(const tag of ['oleObj','contentPart','controls','extLst','hlinkClick','hlinkHover','audioFile','videoFile','custDataLst','fld'])all(content,tag).forEach(x=>x.remove());
  const path='ppt/slides/_rels/'+src.path+'.rels';
  const refs=files[path]?all(xml(path),'Relationship'):[];
  for(const node of all(content,'*'))for(const attr of Array.from(node.attributes)){
   if(attr.namespaceURI!==relNS)continue;
   const ref=refs.find(r=>r.getAttribute('Id')===attr.value);
   const filename=ref?.getAttribute('Target')?.match(/^(?:\.\.\/|\/ppt\/)media\/([\w.-]+\.(?:png|jpe?g|gif))$/i)?.[1];
   const data=files['ppt/media/'+filename];
   if(attr.localName!=='embed'||!data||ref.getAttribute('TargetMode')==='External')throw Error('此页包含不支持的媒体。请选择只含文字、形状、PNG 或 JPG 的模板页。');
   if(!embedded.has(filename)){
    const ext=filename.split('.').pop().toLowerCase();
    const name='lesson'+(embedded.size+1)+'.'+ext;
    embedded.set(filename,name);out['ppt/media/'+name]=data;
    if(!all(types,'Default').some(el=>el.getAttribute('Extension')===ext)){
     const el=types.createElementNS(types.documentElement.namespaceURI,'Default');
     el.setAttribute('Extension',ext);el.setAttribute('ContentType',ext==='png'?'image/png':ext==='gif'?'image/gif':'image/jpeg');types.documentElement.append(el);
    }
   }
   const link=rels.createElementNS(rels.documentElement.namespaceURI,'Relationship');
   const id='tpl'+rels.documentElement.childElementCount;
   link.setAttribute('Id',id);link.setAttribute('Type',relNS+'/image');link.setAttribute('Target','../media/'+embedded.get(filename));
   rels.documentElement.append(link);node.setAttributeNS(relNS,'r:embed',id);
  }
  all(doc,'cSld')[0].replaceWith(content);save(key,doc);save(rk,rels);
 }
 design.finish();save('[Content_Types].xml',types);
 return new Blob([zip.zipSync(out,{level:3})],{type:'application/vnd.openxmlformats-officedocument.presentationml.presentation'});
}

export function createCanvaLibrary(changed){
 const groups=canvaCatalog(),fields={cover:'封面',body:'正文',question:'提问',compare:'对照'};
 let group=0,source,slots,filename='',busy=false;
 let enabled=false,originalName='',refreshControls,progress='';
 let lastPages,lastPlan,lastSignature;
 function planFor(pages){
  const signature=JSON.stringify(pages.map(p=>[p.title,p.body,p.layout,slots.picks.get(p)]));
  if(lastPages!==pages||signature!==lastSignature){
   lastPlan=templatePlan(source,pages,slots);lastPages=pages;lastSignature=signature;
  }
  return lastPlan;
 }
 function report(text){
  progress=text;
  const out=$('cvStatus');
  if(out)out.textContent=text;
 }
 function clear(){lastPages=lastPlan=null;source=null;slots=null;filename=originalName='';enabled=false;refreshControls?.()}
 function activate(data,name){
  const valid=data.slides.filter(s=>s.main);
  if(!valid.length)throw Error('没有可用页面，请检查模板。');
  lastPages=lastPlan=null;source=data;originalName=name;enabled=true;
  filename=data.converted?safeName(name.replace(/\.[^.]+$/,''))+'_可编辑.pptx':name;
  if(data.converted){
   data.serif=data.slides.some(s=>s.lines.some(l=>l.face==='Noto Serif CJK SC'&&!l.substitute))||
    (!data.slides.some(s=>s.lines.some(l=>/[\u3400-\u9fff]/.test(l.text)&&l.originalFont&&!l.substitute))&&analyseTemplate(data.slides[0]).center&&analyseTemplate(data.slides[0]).cover);
   slots={cover:-1,body:-1,question:-1,compare:-1};
   Object.defineProperty(slots,'picks',{value:new WeakMap()});
  }else slots={cover:valid[0].i,body:-1,question:-1,compare:-1};
  for(const k of Object.keys(slots))if(Number.isInteger(data.slots?.[k])&&data.slides[data.slots[k]]?.main)slots[k]=data.slots[k];
  refreshControls?.();changed();
 }
 const shelf=createTemplateShelf({use:activate,clear,changed});
 function markup(){
  return `<section class="q-box cv-library" aria-label="可画 PPT 模板库">
   <h3>可画 PPT 模板库</h3>
   <p>从可画下载 PDF 或 PPTX，也可直接导入图片。本机转换，不消耗 AI 额度。登录后自动保存到个人资源库。</p>
   <div class="cv-tabs">${groups.map(([name],i)=>'<button type="button" data-cvgroup="'+i+'" aria-pressed="'+(group===i)+'">'+name+'</button>').join('')}</div>
   <div class="cv-list"></div>
   <small>模板在可画官网打开，登录、费用和使用范围以<a href="https://www.canva.cn/policies/content-license-agreement/" target="_blank" rel="noopener noreferrer">可画授权</a>为准。</small>
   <label class="cv-scan"><input id="cvScan" type="checkbox"> PDF 有文字漏识别时，勾选后重新导入，按图片识别整页</label>
   <div class="cv-file"><label class="btn" for="cvFile">导入模板<input type="file" id="cvFile" multiple accept=".pptx,.pdf,.png,.jpg,.jpeg,.webp"></label>
   <span id="cvName"></span><button type="button" class="btn small" id="cvClear">取消选用</button></div>
   <p id="cvStatus" role="status"></p><small>PDF 最大 256 MB、100 页。PPTX 或最多 30 张图片（PNG、JPG、JPEG、WebP）总计 30 MB。</small><div id="cvOptions"></div>
  </section>`;
 }
 function bind(getPages){
  const root=document.querySelector('.cv-library');
  if(!root)return;
  const shelfBox=document.createElement('section');shelfBox.id='cvShelf';shelfBox.className='q-box';
  const applied=document.createElement('div');applied.id='cvApplied';applied.hidden=true;
  root.closest('details').before(shelfBox,applied);shelf.sync();
  const status=$('cvStatus'),options=$('cvOptions'),input=$('cvFile');
  function list(){
   root.querySelectorAll('[data-cvgroup]').forEach((btn,i)=>{
    btn.setAttribute('aria-pressed',String(i===group));btn.onclick=()=>{group=i;list()};
   });
   root.querySelector('.cv-list').innerHTML=groups[group][1].map(([id,title,n,usage])=>
    '<a target="_blank" rel="noopener noreferrer" href="https://www.canva.cn/templates/'+id+'/"><strong>'+title+'</strong><span>'+usage+'</span><span>'+n+' 页　可画预览 ↗</span></a>').join('');
  }
  list();
  function controls(){
   options.replaceChildren();$('cvClear').hidden=!source;
   $('cvName').textContent=source?filename+' · '+source.slides.length+' 页':cloud.user?'登录后自动保存':'未登录，仅本次有效';
   status.textContent='';
   if(!source)return;
   if(source.converted){
    const info=document.createElement('p'),empty=source.slides.filter(s=>!s.lines.length).map(s=>s.i+1);
    info.textContent='已生成可下载的 PPTX，共 '+source.slides.reduce((n,s)=>n+s.lines.length,0)+' 个独立文本框。图片与装饰合并为每页背景图。'+(source.scans?'其中 '+source.scans+' 页使用图片识别，请核对文字和底图。':'')+(empty.length?'第 '+empty.join('、')+' 页未识别到文字，仅保留图片，可另行套用教案。':'');
    options.append(info);
    const edit=document.createElement('details'),summary=document.createElement('summary'),select=document.createElement('select');
    summary.textContent='核对与修改识别文字';select.className='input';
    select.setAttribute('aria-label','校对页码');
    source.slides.forEach(s=>select.add(new Option('第 '+(s.i+1)+' 页 · '+s.lines.length+' 个文本框',s.i)));
    const fields=document.createElement('div');
    function show(){
     fields.replaceChildren();
     for(const [i,l] of source.slides[Number(select.value)].lines.entries()){
      const row=document.createElement('input');row.className='input';row.maxLength=2000;row.value=l.text;row.setAttribute('aria-label','文本框 '+(i+1));row.oninput=()=>{lastPages=null;l.text=row.value};fields.append(row);
     }
    }
    const add=document.createElement('button');add.type='button';add.className='btn small';add.textContent='添加文本框';
    add.onclick=()=>{
     const s=source.slides[Number(select.value)];
     if(s.lines.length>=600)return;
     s.lines.push({text:'',x:s.width*.08,y:s.height*(.1+.09*(s.lines.length%9)),w:s.width*.8,h:s.height*.08,font:s.height*.05,angle:0});
     show();fields.lastChild.focus();
    };
    select.onchange=show;show();edit.append(summary,select,fields,add);options.append(edit);
   }
   const issues=source.converted?source.slides.flatMap(s=>{
    const warnings=pageWarnings(s);
    return warnings.length?['原第 '+(s.i+1)+' 页 · '+warnings.join('，')]:[];
   }):source.warnings;
   if(issues.length){
    const notice=document.createElement('details'),heading=document.createElement('summary');
    heading.textContent='导入检查 · '+issues.length+' 页需核对';notice.append(heading);
    for(const text of issues){const row=document.createElement('p');row.textContent=text;notice.append(row)}
    options.append(notice);
   }
   const grid=document.createElement('div');grid.className='q-grid';options.append(grid);
   for(const [k,name] of Object.entries(fields)){
    const label=document.createElement('label');label.textContent=name+'取自';
    const select=document.createElement('select');select.className='input';select.id='cv-'+k;
    select.add(new Option('自动匹配整套版式','-1'));
    for(const slide of source.slides){
     const option=new Option('第 '+(slide.i+1)+' 页 · '+(slide.main?slide.title.text.slice(0,18):'缺少独立文本框'),slide.i);
     option.disabled=!slide.main;select.add(option);
    }
    select.value=String(slots[k]);select.onchange=()=>{lastPages=null;slots[k]=Number(select.value);if(source.converted)source.slots={...slots};enabled=true;changed();status.textContent='已更新套版页面'};
    label.append(select);grid.append(label);
   }
   const hint=document.createElement('small');
   hint.textContent='默认识别标题和一个正文框，其余示例文字会清空。可用 {{标题}}、{{正文}}、{{页码}} 指定位置。双栏页可写 {{正文1}} 和 {{正文2}}，分别放首行和其余内容。保留母版、版式、主题及常规图片。动画、图表、视频需另行核对。';
   if(source.converted)hint.textContent='默认从整套模板匹配每一页。可在课件预览上方单独更换当前页版式。';
   options.append(hint);
   const actions=document.createElement('div');actions.className='q-actions';options.append(actions);
   function action(text,id,handle){
    const b=document.createElement('button');b.type='button';b.className='btn'+(id==='cvSave'||id==='cvDownload'?' primary':'');b.id=id;b.textContent=text;
    b.onclick=async()=>{
     if(busy)return;
     busy=true;b.disabled=true;status.textContent='正在整理模板页面…';
     try{await handle();status.textContent=''}catch(e){status.textContent=e.message||'套版失败，请检查所选模板页。'}
     finally{busy=false;b.disabled=false}
    };
    if(id==='cvDownload')options.insertBefore(b,grid);else actions.append(b);
   }
   if(source.converted)action('下载可编辑 PPTX','cvDownload',async()=>exportBlob(await convertedDeck(source),filename));
   if(location.protocol!=='file:')action(source.converted?'预览转换结果':'预览模板原件','cvOriginal',()=>previewOffice(filename,async()=>source.converted?(await convertedDeck(source)).arrayBuffer():source.buffer.slice(0)));
   if(cloud.user)action('保存到我的资源库','cvStore',()=>shelf.save(source,originalName));
   if(!getPages){
    action(lessonForBrief()?'用当前教案制作 PPT':'前往备课','cvGo',()=>{prepTab=lessonForBrief()?'slides':'preview';go('prep')});
    status.textContent='已选用模板。'+(lessonForBrief()?'可直接用当前教案制作 PPT。':'完成教案后自动套用。')+(cloud.user?'':'未登录，刷新后不会保留。');return;
   }
   async function merged(){
    const result=source.converted?await convertedDeck(source,getPages(),slots):await mergeCanva(source,getPages(),slots);
    if(!root.isConnected)throw Error('页面已切换，请重新操作。');
    return result;
   }
   if(location.protocol!=='file:')action('预览套版效果','cvPreview',async()=>{
    const blob=await merged();previewOffice('课堂课件.pptx',()=>blob.arrayBuffer());
   });
   action('套用教案并下载 PPTX','cvSave',async()=>exportBlob(await merged(),safeName(T().lesson.title)+'_套版.pptx'));
   status.textContent=(enabled?'已套用模板，可直接下载课件。':'当前使用内置风格。')+(cloud.user?'':'未登录，刷新后不会保留。');
  }
  input.onchange=async()=>{
   const files=Array.from(input.files);if(!files.length||busy)return;
   const account=cloud.user?.id;const file=files[0];busy=true;input.disabled=true;$('cvClear').disabled=true;
   try{
    const kind=templateInput(files);
    report('正在识别可编辑文本框…');
    let data;
    if(kind==='pptx'){
     const buffer=await file.arrayBuffer();
     data={...readCanvaFile(buffer),buffer};
    }else{
     data=await convertTemplate(files,kind,message=>{
      if(account&&account!==cloud.user?.id)throw Error('账号已更换，请重新导入。');
      report(message);
     },$('cvScan').checked);
    }
    if(account&&account!==cloud.user?.id)throw Error('账号已更换，请重新导入。');
    progress='';
    activate(data,file.name);
    if(cloud.user){
     report('已选用 · 正在保存到当前账号，请勿刷新。');
     const saved=await shelf.save(data,file.name);
     if(source===data)report(saved?'已选用并存入我的课件模板。':'云端保存未完成，请在我的课件模板中重试。');
    }
   }catch(e){report((e.message?.includes('请')?e.message:'无法识别文件，请检查格式和文件内容。')+(source?' 已保留上一份模板。':''));toast(progress)}
   finally{
    busy=false;progress='';input.value='';
    if($('cvFile'))$('cvFile').disabled=false;
    if($('cvClear'))$('cvClear').disabled=false;
   }
  };
  refreshControls=()=>{if(root.isConnected)controls()};
  $('cvClear').onclick=()=>{clear();shelf.reset();changed()};
  controls();
  if(progress){status.textContent=progress;input.disabled=true;$('cvClear').disabled=true}
 }
 window.addEventListener('qz-account',()=>{if(!busy)refreshControls?.()});
 return {markup,bind,
  active:()=>!!(enabled&&source),
  disable(){enabled=false;shelf.reset();refreshControls?.()},
  name:()=>enabled?originalName:'',
  export:pages=>source.converted?convertedDeck(source,pages,slots):mergeCanva(source,pages,slots),
  check(pages,n,paint,scene){
   const panel=$('cvFidelity');if(!panel)return;
   panel.hidden=!source||!enabled;
   $('cvFixed').hidden=panel.hidden||!source?.converted;
   panel.replaceChildren();
   if(panel.hidden)return;
   const note=document.createElement('p');panel.append(note);
   if(!source.converted){
    const choice=nativeTemplatePlan(source.slides,pages,slots)[n];
    note.textContent='当前使用原 PPTX 第 '+(choice.i+1)+' 页。下方为内容草稿，请用「预览套版效果」查看实际版式。';
    const select=document.createElement('select');select.className='input';select.setAttribute('aria-label','选择本页 PPTX 版式');
    select.add(new Option('本页自动匹配','-1'));
    for(const slide of source.slides)if(slide.main)select.add(new Option('原第 '+(slide.i+1)+' 页 · '+slide.title.text.slice(0,22),slide.i));
    slots.picks??=new WeakMap();
    select.value=String(slots.picks.get(pages[n])??-1);
    select.onchange=()=>{if(select.value==='-1')slots.picks.delete(pages[n]);else slots.picks.set(pages[n],Number(select.value));changed()};
    panel.append(select);
    const preview=document.createElement('button');preview.className='btn small';preview.textContent='预览套版效果';
    preview.onclick=()=>$('cvPreview')?.click();panel.append(preview);
    return;
   }
   const plan=planFor(pages),current=plan[n];
   const findings=plan.flatMap(({src,layout,index},i)=>{
    const boxes=templateRegions(src,pages[i],layout,i,source.serif);
    const warnings=pageWarnings(src,boxes);
    if(!boxes.some(b=>b.value.replace(/\s/g,'')===pages[i].title.replace(/\s/g,'')))warnings.push('未定位标题');
    return warnings.length?['课件第 '+(i+1)+' 页（模板 '+(index+1)+'） · '+warnings.join('，')]:[];
   });
   note.textContent='可编辑版依赖电脑字体。固定放映版将每页保存成整页图片，保留讲课备注。';
   if(current.src.reference?.startsWith('data:image/jpeg;base64,')){
    const pair=document.createElement('details');
    pair.innerHTML='<summary>原稿与套版对照</summary><div class="cv-pair"><div>原模板<img alt="原模板页面"></div><div>当前课件<div class="q-mini"></div></div></div>';
    pair.querySelector('img').src=current.src.reference;
    paint(pair.querySelector('.q-mini'),scene);panel.append(pair);
   }
   if(findings.length){
    const details=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent='版式检查 · '+findings.length+' 页需核对';details.append(summary);
    for(const finding of findings){const row=document.createElement('p');row.textContent=finding;details.append(row)}
    panel.append(details);
   }
  },
  picker(pages,n,paint,update){
   const box=$('cvLayouts');if(!box)return;
   box.hidden=!(enabled&&source?.converted);
   if(box.hidden){box.replaceChildren();return}
   const page=pages[n],plan=planFor(pages),selected=plan[n].index;
   const label='第 '+(n+1)+' 页 · '+(slots.picks.has(page)?'手动选用':'当前匹配')+'原模板第 '+(selected+1)+' 页 · '+plan[n].layout.role;
   if(box.page===page&&box.template===source&&box.querySelector('summary')){
    box.querySelector('summary').textContent=label+'　更换版式';
    box.querySelectorAll('[data-layout-index]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.layoutIndex)===selected)));
    box.ontoggle=()=>{if(box.open&&enabled&&source?.converted)draw()};
    if(box.open)draw();
    return;
   }
   box.page=page;box.template=source;
   box.innerHTML='<summary></summary><button type="button" class="btn small">恢复自动匹配</button><div class="cv-pages"></div>';
   box.querySelector('summary').textContent=label+'　更换版式';
   box.querySelector('button').onclick=()=>{slots.picks.delete(page);box.open=false;update()};
   function draw(){
    const list=box.querySelector('.cv-pages');list.replaceChildren();
    source.slides.forEach((src,i)=>{
     const layout=analyseTemplate(src),b=document.createElement('button'),mini=document.createElement('div');
     b.type='button';b.dataset.layoutIndex=i;b.setAttribute('aria-pressed',String(i===selected));
     mini.className='q-mini';mini.setAttribute('aria-hidden','true');
     paint(mini,templateScene(src,page,layout,n,source.serif));
     b.append(mini,document.createTextNode((i+1)+' · '+layout.role));
     b.onclick=()=>{slots.picks.set(page,i);box.open=false;update()};
     list.append(b);
    });
   }
   box.ontoggle=()=>{if(box.open&&enabled&&source?.converted)draw()};
   if(box.open)draw();
  },
  scene(page,n,pages=[page]){
   if(!enabled||!source?.converted)return;
   const {src,layout}=planFor(pages)[n];
   return templateScene(src,page,layout,n,source.serif);
  }
 };
}

export function createTemplateShelf({use,clear,changed}){
 let owner='',items=[],message='',saving=false,loading=false,token=0,savedId='',retry=null;
 const id=()=>cloud.user?.id||'';
 function endpoint(path,params={}){
  return '/api/cloud/templates'+path+'?'+new URLSearchParams({owner,...params});
 }
 async function request(url,init={}){
  const r=await fetch(url,{...init,cache:'no-store',signal:AbortSignal.timeout(120000)});
  if(!r.ok)throw Error((await r.json().catch(()=>null))?.error||'模板服务暂时不可用');
  return r;
 }
 function draw(){
  const box=$('cvShelf');if(!box)return;
  box.replaceChildren();
  const header=document.createElement('h3');header.textContent='我的课件模板';box.append(header);
  const line=document.createElement('p');line.setAttribute('role','status');
  line.textContent=message||(owner?(items.length?'仅当前账号可见，选择模板即可套用。':'导入后将自动存入当前账号。'):'登录后可保存并在其他设备使用。');
  box.append(line);
  function buttonAt(parent,text,action){
   const b=document.createElement('button');b.className='btn small';b.type='button';b.textContent=text;b.disabled=loading||saving;b.onclick=action;parent.append(b);
  }
  buttonAt(box,'导入新模板',()=>{
   const file=$('cvFile');file.closest('details').open=true;
   file.scrollIntoView({block:'center'});file.click();
  });
  if(!owner){buttonAt(box,'登录账号',()=>go('account'));return}
  if(retry&&!saving)buttonAt(box,'重试保存',retry);
  if(!loading&&!saving)buttonAt(box,'刷新列表',()=>sync(true));
  for(const item of items){
   const row=document.createElement('div');row.className='cv-row';
   const title=document.createElement('strong');title.textContent=item.name+' · '+item.pages+' 页';row.append(title);
   buttonAt(row,item.id===savedId?'已选用':'使用模板',async()=>{
    const start=++token;
    if(loading)return;
    loading=true;message='正在读取模板…';draw();
    try{
     const res=await request(endpoint('/file',{id:item.id}));
     let data;
     if(item.kind==='converted')data=await res.json();
     else{const buffer=await res.arrayBuffer();data={...readCanvaFile(buffer),buffer}}
     if(start!==token||owner!==id())return;
     savedId=item.id;message='已选用 '+item.name;retry=null;
     use(data,item.name);
    }catch(e){if(start===token)message='读取失败。'+e.message}
    finally{if(start===token){loading=false;draw()}}
   });
   buttonAt(row,'删除',async()=>{
    if(!confirm('从个人教学资源库中删除「'+item.name+'」？'))return;
    const start=token;
    try{
     const res=await (await request(endpoint('/delete',{id:item.id}),{method:'POST'})).json();
     if(start!==token)return;
     items=res.items;message='已从当前账号移除。';
     if(savedId===item.id){savedId='';clear();changed()}
    }catch(e){if(start===token)message=e.message}
    draw();
   });
   box.append(row);
  }
 }
 async function sync(force=false){
  if(!force&&owner===id()){draw();return}
  if(owner!==id()){
   if(owner){clear();changed()}
   token++;owner=id();items=[];message='';saving=loading=false;retry=null;savedId='';
  }
  if(!owner){draw();return}
  const start=token;message='正在读取个人资源库…';draw();
  try{
   const data=await (await request(endpoint(''))).json();
   if(start!==token||owner!==id()||saving)return;
   items=data.items;message='';
  }catch(e){if(start===token&&!saving)message='列表读取失败，请刷新列表。'}
  draw();
 }
 async function save(data,name){
  if(!owner||owner!==id()||saving)return;
  const start=++token;
  retry=null;savedId='';saving=true;loading=false;message='正在保存到个人教学资源库…';draw();
  try{
   const body=data.converted?new Blob([JSON.stringify(data)]):data.buffer;
   const res=await request(endpoint('/file',{kind:data.converted?'converted':'pptx',pages:data.slides.length,name}),{method:'POST',body});
   const result=await res.json();
   if(start!==token||owner!==id())return;
   savedId=result.id;items=result.items;message='已存入当前账号的教学资源库。';toast(message);return true;
  }catch(e){
   if(start!==token)return;
   retry=()=>save(data,name);message='保存失败，当前页面仍可使用。'+e.message;toast(message);
  }finally{if(start===token){saving=false;draw()}}
 }
 window.addEventListener('qz-account',()=>sync());
 return {sync,save,reset(){savedId='';retry=null;draw()}};
}

export function templateScene(src,page,layout,n,serif){
 const scale=Math.min(1280/src.width,720/src.height);
 const w=src.width*scale,h=src.height*scale,x=(1280-w)/2,y=(720-h)/2;
 const nodes=[{x,y,w,h,photo:src.data}];
 for(const box of templateRegions(src,page,layout,n,serif)){
  const pos={x:x+box.x*scale,y:y+box.y*scale,w:box.w*scale,h:box.h*scale};
  if(!src.lines.length)nodes.push({...pos,c:'FFFFFF'});
  nodes.push({...box,...pos,size:box.size*scale,tracking:box.tracking*scale});
 }
 return {bg:'FFFFFF',font:'Microsoft YaHei',nodes};
}
