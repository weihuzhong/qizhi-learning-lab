export function lessonPages(p,b){
 const base=[
  [p.title,b.grade+' · '+b.subject+'\n'+b.minutes+' 分钟',p.preparation.join('\n'),'封面'],
  ['今天的目标',p.objectives.join('\n'),p.keypoints.join('\n'),'要点'],
  ...p.phases.map(x=>{
   const question=x.teacher.match(/[“「]([^”」]*？)[”」]/)?.[1];
   const type=question?'提问':/对照|比较|区分/.test(x.name)?'对照':/操作|实验|步骤|制作|测试/.test(x.name)?'步骤':/提问|交流|讨论|导入|猜想|预测/.test(x.name)?'提问':'要点';
   let body=question||x.student;
   if(/保持两端距离、纸张大小/.test(x.teacher))body='保持不变：两端距离、纸张大小和积木规格。\n只改变：纸张的折法。';
   if(/平纸、折扇形纸/.test(x.teacher))body='分别测试平纸和折扇形纸。\n逐个轻放积木，注意掉落。\n重复两次，记录结果和倒塌条件。';
   return [x.name,body,[x.teacher,x.student,'观察依据　'+x.check].join('\n'),type];
  }),
  ['带着问题离开',p.homework.join('\n')||'哪一条证据改变了你的想法？',p.assessment.join('\n'),'提问']
 ];
 return base.map(([title,body,notes,layout])=>({title:title.slice(0,24),body:body.slice(0,95),notes:notes+(title.length>24||body.length>95?'\n完整内容　'+title+'\n'+body:''),layout,shortened:title.length>24||body.length>95}));
}
export function installDeck(){
 const themes=[
  ['自然探索','123F36','F4F6EC','E5A847','D8EADC','Microsoft YaHei'],
  ['童趣课堂','63391B','FFFAEC','F49651','FFE3A0','Microsoft YaHei'],
  ['东方书韵','493528','FAF4E8','A23A26','EFDFC6','SimSun'],
  ['未来实验室','DFEEFF','102545','55D5D0','203B5B','Microsoft YaHei'],
  ['温暖成长','792F47','FFF6F1','DE7E79','F6DFDB','Microsoft YaHei'],
  ['极简学术','182842','FFFFFF','375992','E9EFF7','Microsoft YaHei']
 ];
 let current=0,assetCache={},images={},sessionId='',online=new URLSearchParams(location.search).has('ppt');
 const id=()=>JSON.stringify([T().lesson?.title,T().lesson?.phases,T().lesson?.objectives,T().lesson?.homework,T().lessonBrief?.grade,T().lessonBrief?.subject]);
 function deck(){
  const key=id();
  if(sessionId!==key){current=0;images={};sessionId=key}
  const saved=T().quickDeck;
  if(saved?.key!==key||!Array.isArray(saved.pages))T().quickDeck={key,pages:lessonPages(T().lesson,T().lessonBrief||T().brief),theme:0};
  return T().quickDeck;
 }
 function compose(d,n){
  const page=d.pages[n],t=themes[d.theme]||themes[0];
  const [,ink,paper,pop,wash,font]=t,photo=images[n]||(!n&&/纸桥/.test(T().lesson.title)?'/media/paper-bridge.jpg':null);
  const dark=page.layout==='提问',bg=dark?ink:paper,fg=dark?paper:ink;
  const nodes=[];
  const text=(value,x,y,w,h,size,bold=false,c=fg)=>nodes.push({value,x,y,w,h,size,bold,c});
  const rect=(x,y,w,h,c)=>nodes.push({x,y,w,h,c});
  const alt=dark?(d.theme===3?'B5C8E1':'FFFFFF'):wash;
  const titleSize=page.title.length>15?37:page.title.length>9?44:55;
  const total=d.pages.length;
  const cap=page.layout==='封面'?'课堂导入':page.layout;
  if(d.theme===1){rect(0,0,1280,20,pop);rect(1120,45,66,66,pop)}
  if(d.theme===2){rect(56,46,6,577,pop);rect(77,50,32,32,pop)}
  if(d.theme===3){for(let i=0;i<10;i++)rect(900+i*30,50,16,5,pop)}
  if(d.theme===4){rect(0,0,28,720,pop);rect(32,0,8,720,wash)}
  if(d.theme===5)rect(80,110,1120,3,fg);
  text('启知未来    /    '+cap,120,48,550,43,23,true);
  text(String(n+1).padStart(2,'0')+'    /    '+String(total).padStart(2,'0'),1080,634,150,43,22);
  if(photo){
   nodes.push({x:682,y:142,w:520,h:390,photo});
   text(page.title,96,142,550,175,Math.min(titleSize,50),true);
   text(page.body,98,350,540,260,page.body.length>60?26:32);
  }else if(page.layout==='封面'){
   rect(100,190,92,10,pop);text(page.title,100,240,1090,202,page.title.length<14?74:58,true);
   text(page.body,105,486,1060,130,31);
  }else{
   text(page.title,100,135,1080,125,titleSize,true);
   const bits=page.body.split(/[\n；。]+/).map(s=>s.trim()).filter(Boolean);
   if((page.layout==='步骤'||page.layout==='对照')&&bits.length>1&&bits.every(x=>x.length<=34)&&bits.length<=(page.layout==='对照'?2:3)){
    const k=page.layout==='对照'?2:3;
    const lines=bits.length<2?[page.body]:bits.slice(0,k-1).concat(bits.slice(k-1).join('。')).filter(Boolean);
    const w=1090/lines.length;
    lines.forEach((line,i)=>{
     const x=98+i*w;
     rect(x,291,w-15,285,alt);rect(x,291,w-15,7,pop);
     text(String(i+1).padStart(2,'0'),x+20,315,w-54,52,28,true);
     text(line,x+20,378,w-54,182,Math.min(32,Math.max(22,Math.floor(Math.sqrt((w-54)*120/line.length)))));
    });
   }else{
    rect(102,278,88,8,pop);
    text(page.body,102,328,1085,270,page.body.length<39?46:page.body.length<70?36:30,dark);
   }
  }
  return {nodes,font,bg};
 }
 function issues(scene){
  const result=[];
  scene.nodes.forEach((a,i)=>{
   if(a.x<0||a.y<0||a.x+a.w>1280||a.y+a.h>720)result.push('元素超出页面');
   if(a.value==null)return;
   const rows=a.value.split('\n').reduce((s,v)=>s+Math.max(1,Math.ceil(Array.from(v).length*a.size/a.w)),0);
   if(rows*a.size*1.27>a.h)result.push('请缩短文字或改用要点版式');
   if(a.size<22)result.push('投影字号偏小');
   scene.nodes.slice(i+1).filter(b=>b.value!=null||b.photo).forEach(b=>{
    if(a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y)result.push('图文区域重叠');
   });
  });
  return [...new Set(result)];
 }
 function preview(){
  const container=$('qCanvas');if(!container)return;
  const d=deck(),scene=compose(d,current);
  container.style.background='#'+scene.bg;container.style.fontFamily=scene.font;
  container.replaceChildren();
  scene.nodes.forEach(a=>{
   const el=document.createElement(a.photo?'img':'div');
   Object.assign(el.style,{left:a.x/12.8+'%',top:a.y/7.2+'%',width:a.w/12.8+'%',height:a.h/7.2+'%'});
   if(a.photo){el.src=a.photo;el.alt='课件配图'}
   else if(a.value!=null){el.textContent=a.value;Object.assign(el.style,{fontSize:a.size/12.8+'cqw',color:'#'+a.c,fontWeight:a.bold?'700':'400'})}
   else el.style.background='#'+a.c;
   container.append(el);
  });
  const messages=d.pages.flatMap((p,i)=>{
   const list=issues(compose(d,i));if(p.shortened)list.push('长文已缩短，原文在备注中');
   if(i>=3&&d.pages.slice(i-3,i).every(x=>x.layout===p.layout))list.push('连续四页相同版式');
   return list.length?['第 '+(i+1)+' 页 '+list.join('、')]:[];
  });
  $('qProof').textContent=messages.join('。')||'初检未发现越界、重叠或小字号。请核对图文和课堂答案。';
 }
 async function picture(path){
  if(path.startsWith('data:'))return path;
  if(!assetCache[path]){
   const r=await fetch(path);if(!r.ok)throw Error('配图未加载，请联网后重试');
   assetCache[path]=await dataUri(await r.blob());
  }
  return assetCache[path];
 }
 function dataUri(blob){return new Promise((resolve,reject)=>{const r=new FileReader;r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(blob)})}
 async function pptBlob(){
  const d=deck(),ppt=new window.PptxGenJS();
  ppt.layout='LAYOUT_WIDE';ppt.author='启知未来';ppt.title=T().lesson.title;
  for(const [n,page]of d.pages.entries()){
   const slide=ppt.addSlide(),scene=compose(d,n);
   slide.background={color:scene.bg};
   for(const a of scene.nodes){
    const pos={x:a.x/96,y:a.y/96,w:a.w/96,h:a.h/96};
    if(a.photo)slide.addImage({...pos,data:await picture(a.photo)});
    else if(a.value!=null)slide.addText(a.value,{...pos,margin:0,fontFace:scene.font==='SimSun'?'Noto Serif CJK SC':'Noto Sans CJK SC',lang:'zh-CN',fontSize:Math.floor(a.size*.75),bold:a.bold,color:a.c,fit:'shrink',valign:'top',paraSpaceAfter:0});
    else slide.addShape(ppt.ShapeType.rect,{...pos,fill:{color:a.c},line:{transparency:100}});
   }
   slide.addNotes(page.notes||'请结合教材核对。');
  }
  return ppt.write({outputType:'blob'});
 }
 const old=slidesHtml;
 slidesHtml=function(){
  const d=deck(),p=d.pages[current];
  const header='<div class="q-tabs"><button class="btn '+(!online?'primary':'')+'" id="qLocal">本机制作</button><button class="btn '+(online?'primary':'')+'" id="qOnline">在线 PPTMaster</button></div>';
  if(online)return header+old();
  return header+`<section class="q-box"><h3>课堂课件 · 本机编辑</h3><small>无需密钥。修改自动保存在本机，更换的图片只在本次打开时有效。请在离开前导出。</small>
  <div class="q-grid"><label>整份风格<select id="qTheme" class="input">${themes.map(([name],i)=>'<option value="'+i+'" '+(i===d.theme?'selected':'')+'>'+name+'</option>').join('')}</select></label>
  <label>本页版式<select id="qLayout" class="input">${['封面','要点','提问','步骤','对照'].map(name=>'<option '+(name===p.layout?'selected':'')+'>'+name+'</option>').join('')}</select></label></div>
  <div class="q-mini" id="qCanvas"></div>
  <div class="q-pages">${d.pages.map((_,i)=>'<button aria-current="'+(i===current)+'" data-pg="'+i+'">'+(i+1)+'</button>').join('')}</div>
  <div class="q-review" id="qProof"></div>
  <div class="q-actions">${button('qPpt','下载可编辑 PPTX',true)}${button('qRestore','按教案重建本页')}${button('qShorten','精简本页')}${button('qQuestion','增加追问')}</div>
  <label>标题<input class="input" id="qTitle" maxlength="24" value="${esc(p.title)}"></label>
  <label>学生看到的内容<textarea rows="3" id="qBody" maxlength="95">${esc(p.body)}</textarea></label>
  <label>教师备注<textarea rows="3" id="qNotes" maxlength="3000">${esc(p.notes)}</textarea></label>
  <div class="q-actions">${button('qEasy','简化用语')}${button('qRewrite','AI 改写本页')}</div><div id="qRewriteResult" aria-live="polite"></div>
  <label>更换本页配图（将使用图文布局）<input type="file" class="input" id="qPic" accept="image/png,image/jpeg,image/webp"></label>
  <small>本页改写使用已绑定的个人 DeepSeek 额度，确认采纳后才会替换学生内容。原蓝金风格可在在线初稿的风格栏填写“蓝金讲义”。</small></section>`;
 };
 const prior=render;
 render=function(){
  prior();
  bindId('qOnline',()=>{online=true;render()});bindId('qLocal',()=>{online=false;render()});
  if(!$('qCanvas'))return;
  const d=deck(),p=d.pages[current];preview();
  document.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{current=Number(b.dataset.pg);render()});
  const update=()=>{saveTeaching();preview()};
  $('qTheme').onchange=e=>{d.theme=Number(e.target.value);update()};
  $('qLayout').onchange=e=>{p.layout=e.target.value;update()};
  for(const k of ['title','body','notes'])$('q'+k[0].toUpperCase()+k.slice(1)).oninput=e=>{p[k]=e.target.value;update()};
  bindId('qPpt',async()=>{try{exportBlob(await pptBlob(),safeName(T().lesson.title)+'.pptx')}catch(e){toast(e.message)}});
  bindId('qRestore',()=>{if(!confirm('用教案内容替换本页修改？'))return;delete images[current];d.pages[current]=lessonPages(T().lesson,T().brief)[current];saveTeaching();render()});
  bindId('qShorten',()=>{const first=p.body.split(/[。！；\n]/)[0];if(first.length===p.body.length&&first.length<=40)return toast('本页已是短句');p.notes+='\n原稿　'+p.body;p.body=first.length>40?first.slice(0,39)+'…':first;p.shortened=true;saveTeaching();render()});
  bindId('qQuestion',()=>{if(p.body.length>75)return toast('请先精简文字');p.body+='\n你的依据是什么？';p.layout='提问';saveTeaching();render()});
  bindId('qEasy',()=>{
   const simpler=p.body.replaceAll('阐述','说说').replaceAll('依据','理由').replaceAll('提出假设','先猜一猜').replaceAll('预测','猜一猜').replaceAll('比较','比一比').replaceAll('解释','说清楚').replaceAll('记录','记下');
   if(simpler===p.body)return toast('未发现可直接替换的词，请手动调整');
   p.notes+='\n调整前　'+p.body;p.body=simpler;saveTeaching();render()
  });
  bindId('qRewrite',async()=>{
   if(!ready)return toast('请先在我的空间绑定个人 DeepSeek 密钥');
   const result=$('qRewriteResult'),trigger=$('qRewrite'),original=p.body;
   trigger.disabled=true;result.textContent='正在改写这一页…';
   try{
    const response=await api('chat',{mode:'prep',context:JSON.stringify({grade:T().brief.grade,subject:T().brief.subject,topic:T().brief.topic,title:p.title,content:original}),
     messages:[{role:'user',content:'请仅改写本页学生看到的内容，使用符合学段的简短中文和一个具体活动。保留原意和安全提示，不透露答案，不添加说明或格式，不超过90字。'}]});
    const value=response.answer.trim();
    if(value.length>95||!value)throw Error('建议太长或为空，请手动调整或重试。');
    result.textContent=value;
    const accept=document.createElement('button');accept.className='btn';accept.textContent='采纳改写';
    accept.onclick=()=>{if(p.body!==original)return toast('内容已变，请重新改写');p.notes+='\n改写前　'+original;p.body=value;saveTeaching();render()};
    result.append(accept);
   }catch(e){result.textContent=e.message}finally{trigger.disabled=false}
  });
  $('qPic').onchange=async e=>{
   const f=e.target.files[0];if(!f)return;
   if(f.size>8e6||!/^image\/(jpeg|png|webp)$/.test(f.type))return toast('请选择 8 MB 以内的照片');
   const index=current;
   try{
    const im=await createImageBitmap(f),canvas=document.createElement('canvas');canvas.width=960;canvas.height=720;
    const z=Math.max(960/im.width,720/im.height);canvas.getContext('2d').drawImage(im,(960-im.width*z)/2,(720-im.height*z)/2,im.width*z,im.height*z);im.close();
    if(deck()===d){images[index]=canvas.toDataURL('image/jpeg',.9);preview()}
   }catch{toast('图片读取失败，请更换图片')}
  };
 };
 return pptBlob;
}
