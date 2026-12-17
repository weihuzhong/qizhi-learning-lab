// Public Canva China detail pages only. Template files stay in the teacher's browser.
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
  return /^ppt\/(?:presentation\.xml|_rels\/presentation\.xml\.rels|slides\/(?:_rels\/)?slide\d+\.xml(?:\.rels)?|media\/[\w.-]+\.(?:png|jpe?g))$/i.test(f.name);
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
 if(!width||!height||Math.abs(width/height-16/9)>.04)throw Error('请选择 16∶9 横版演示文稿。');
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
   const font=Number(all(sp,'rPr')[0]?.getAttribute('sz'))||1800;
   return {sp,text,area:area||1,font};
  }).filter(b=>b.text);
  const title=boxes.find(b=>b.text.includes('{{标题}}'))||boxes.filter(b=>!/{{(?:正文[12]?|页码)}}/.test(b.text)).sort((a,b)=>b.font-a.font||b.area-a.area)[0];
  const body=boxes.filter(b=>b!==title).sort((a,b)=>b.area-a.area);
  const main=body.find(b=>b.text.includes('{{正文}}'))||body.find(b=>b.text.includes('{{正文1}}'))||body.find(b=>!b.text.includes('{{页码}}'));
  return {i,path,root,boxes,title,main};
 });
 if(!slides.some(s=>s.main))throw Error('没有找到同时含标题和正文的页面。请在可画添加两个独立文本框后重新导出。');
 return {slides,width,height,files,xml,all,relNS};
}

// Rebuild the package with fresh presentation relationships and speaker notes.
// Retain native drawing objects and embedded PNG/JPEG assets from chosen pages.
export async function mergeCanva(source,pages,slots){
 const {slides,width,height,files,xml,all,relNS}=source;
 const ppt=new window.PptxGenJS(),zip=window.fflate;
 ppt.defineLayout({name:'CLASS',width:width/914400,height:height/914400});ppt.layout='CLASS';
 ppt.title=pages[0].title;ppt.author='启知未来';
 for(const p of pages)ppt.addSlide().addNotes(p.notes||'');
 const out=zip.unzipSync(new Uint8Array(await ppt.write({outputType:'arraybuffer'})));
 const parse=key=>new DOMParser().parseFromString(zip.strFromU8(out[key]),'application/xml');
 const save=(key,doc)=>{out[key]=zip.strToU8(new XMLSerializer().serializeToString(doc))};
 const draw='http://schemas.openxmlformats.org/drawingml/2006/main';
 const types=parse('[Content_Types].xml');
 const embedded=new Map();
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
  const kind=i===0?'cover':p.layout==='提问'?'question':p.layout==='对照'?'compare':'body';
  const src=slides[slots[kind]??slots.body];
  if(!src?.main)throw Error('请选择包含标题和正文两个文本框的模板页。');
  const key='ppt/slides/slide'+(i+1)+'.xml',rk='ppt/slides/_rels/slide'+(i+1)+'.xml.rels';
  const doc=parse(key),rels=parse(rk);
  const content=doc.importNode(all(src.root,'cSld')[0],true);
  const shapes=all(content,'sp').filter(s=>all(s,'t').some(t=>t.textContent.trim()));
  for(const [j,sp] of shapes.entries()){
   const b=src.boxes[j];
   const numbered=src.boxes.find(x=>x.text.includes('{{正文2}}'))&&src.main.text.includes('{{正文1}}');
   const lines=p.body.split('\n');
   let val='';
   if(b===src.title)val=p.title;
   else if(b?.text.includes('{{页码}}'))val=String(i+1);
   else if(numbered&&b?.text.includes('{{正文2}}'))val=lines.slice(1).join('\n');
   else if(b===src.main)val=numbered?lines[0]:p.body;
   fill(sp,val);
  }
  for(const tag of ['graphicFrame','oleObj','contentPart','controls','extLst','hlinkClick','hlinkHover','audioFile','videoFile','custDataLst','ph','fld'])all(content,tag).forEach(x=>x.remove());
  const path='ppt/slides/_rels/'+src.path+'.rels';
  const refs=files[path]?all(xml(path),'Relationship'):[];
  for(const node of all(content,'*'))for(const attr of Array.from(node.attributes)){
   if(attr.namespaceURI!==relNS)continue;
   const ref=refs.find(r=>r.getAttribute('Id')===attr.value);
   const filename=ref?.getAttribute('Target')?.match(/^(?:\.\.\/|\/ppt\/)media\/([\w.-]+\.(?:png|jpe?g))$/i)?.[1];
   const data=files['ppt/media/'+filename];
   if(attr.localName!=='embed'||!data||ref.getAttribute('TargetMode')==='External')throw Error('此页包含不支持的媒体。请选择只含文字、形状、PNG 或 JPG 的模板页。');
   if(!embedded.has(filename)){
    const ext=filename.split('.').pop().toLowerCase();
    const name='lesson'+(embedded.size+1)+'.'+ext;
    embedded.set(filename,name);out['ppt/media/'+name]=data;
    if(!all(types,'Default').some(el=>el.getAttribute('Extension')===ext)){
     const el=types.createElementNS(types.documentElement.namespaceURI,'Default');
     el.setAttribute('Extension',ext);el.setAttribute('ContentType',ext==='png'?'image/png':'image/jpeg');types.documentElement.append(el);
    }
   }
   const link=rels.createElementNS(rels.documentElement.namespaceURI,'Relationship');
   const id='tpl'+rels.documentElement.childElementCount;
   link.setAttribute('Id',id);link.setAttribute('Type',relNS+'/image');link.setAttribute('Target','../media/'+embedded.get(filename));
   rels.documentElement.append(link);node.setAttributeNS(relNS,'r:embed',id);
  }
  all(doc,'cSld')[0].replaceWith(content);save(key,doc);save(rk,rels);
 }
 save('[Content_Types].xml',types);
 return new Blob([zip.zipSync(out,{level:3})],{type:'application/vnd.openxmlformats-officedocument.presentationml.presentation'});
}

export function createCanvaLibrary(){
 const groups=canvaCatalog(),fields={cover:'封面',body:'正文',question:'提问',compare:'对照'};
 let group=0,source,slots,filename='',busy=false;
 function markup(){
  return `<section class="q-box cv-library" aria-label="可画 PPT 模板库">
   <h3>可画 PPT 模板库</h3>
   <p>从可画下载 PDF 或 PPTX，也可直接导入图片。文件在本机处理，不消耗 AI 额度。</p>
   <div class="cv-tabs">${groups.map(([name],i)=>'<button type="button" data-cvgroup="'+i+'" aria-pressed="'+(group===i)+'">'+name+'</button>').join('')}</div>
   <div class="cv-list"></div>
   <small>模板在可画官网打开，登录、费用和使用范围以<a href="https://www.canva.cn/policies/content-license-agreement/" target="_blank" rel="noopener noreferrer">可画授权</a>为准。</small>
   <label class="cv-scan"><input id="cvScan" type="checkbox"> PDF 有文字漏识别时，勾选后重新导入，按图片识别整页</label>
   <div class="cv-file"><label class="btn" for="cvFile">导入模板<input type="file" id="cvFile" multiple accept=".pptx,.pdf,.png,.jpg,.jpeg,.webp"></label>
   <span id="cvName"></span><button type="button" class="btn small" id="cvClear">移除</button></div>
   <small>PDF、16∶9 PPTX 或多张 PNG / JPG / JPEG / WebP。PDF 和图片最多 30 页，总计 30 MB。扫描件会自动识别中英文，请核对文字。纸张比例以首页为准。</small><div id="cvOptions"></div><p id="cvStatus" role="status"></p>
  </section>`;
 }
 function bind(getPages){
  const root=document.querySelector('.cv-library');
  if(!root)return;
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
   $('cvName').textContent=source?filename+' · '+source.slides.length+' 页':'模板仅保留到本次刷新。';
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
      const row=document.createElement('input');row.className='input';row.maxLength=2000;row.value=l.text;row.setAttribute('aria-label','文本框 '+(i+1));row.oninput=()=>{l.text=row.value};fields.append(row);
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
   const grid=document.createElement('div');grid.className='q-grid';options.append(grid);
   for(const [k,name] of Object.entries(fields)){
    const label=document.createElement('label');label.textContent=name+'取自';
    const select=document.createElement('select');select.className='input';select.id='cv-'+k;
    for(const slide of source.slides){
     const option=new Option('第 '+(slide.i+1)+' 页 · '+(slide.main?slide.title.text.slice(0,18):'缺少独立文本框'),slide.i);
     option.disabled=!slide.main;select.add(option);
    }
    select.value=String(slots[k]);select.onchange=()=>{slots[k]=Number(select.value);status.textContent=''};
    label.append(select);grid.append(label);
   }
   const hint=document.createElement('small');
   hint.textContent='默认识别标题和一个正文框，其余示例文字会清空。可用 {{标题}}、{{正文}}、{{页码}} 指定位置。双栏页可写 {{正文1}} 和 {{正文2}}，分别放首行和其余内容。仅保留所选页的普通图形及 PNG、JPG 图片，不含母版背景、图表、动画和视频。';
   if(source.converted)hint.textContent='下载原稿可保留当前文字。套用教案时，按所选页的背景和文字风格重新排列标题与正文。';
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
   if(!getPages){
    action(lessonForBrief()?'用当前教案制作 PPT':'前往备课','cvGo',()=>{prepTab=lessonForBrief()?'slides':'preview';go('prep')});
    status.textContent='导入成功。确认教案后进入“制作 PPT”，即可预览并下载套版课件。';return;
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
   status.textContent='使用下方课件的最新标题、正文与教师备注。请核对图片与文字位置，常规下载仍使用本机版式。';
  }
  input.onchange=async()=>{
   const files=Array.from(input.files);if(!files.length||busy)return;
   const file=files[0];busy=true;input.disabled=true;$('cvClear').disabled=true;
   try{
    const kind=templateInput(files);
    status.textContent='正在识别可编辑文本框…';
    let data;
    if(kind==='pptx'){
     const buffer=await file.arrayBuffer();
     data={...readCanvaFile(buffer),buffer};
    }else{
     data=await convertTemplate(files,kind,message=>{
      if(!root.isConnected)throw Error('页面已切换，请重新导入。');
      status.textContent=message;
     },$('cvScan').checked);
    }
    if(!root.isConnected)return;
    const valid=data.slides.filter(s=>s.main),body=valid.slice(1).sort((a,b)=>b.main.area-a.main.area)[0]||valid[0];
    source=data;filename=data.converted?safeName(file.name.replace(/\.[^.]+$/,''))+'_可编辑.pptx':file.name;
    slots={cover:valid[0].i,body:body.i,question:body.i,compare:body.i};
    controls();
   }catch(e){status.textContent=(e.message?.includes('请')?e.message:'无法识别文件，请检查格式和文件内容。')+(source?' 已保留上一份模板。':'')}
   finally{busy=false;input.value='';input.disabled=false;if(root.isConnected)$('cvClear').disabled=false}
  };
  $('cvClear').onclick=()=>{source=null;slots=null;filename='';controls()};
  controls();
 }
 return {markup,bind};
}
