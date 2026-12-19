import {coursePages} from './course.js';
import {classroomSequence,classroomScene} from './classroom-scenes.js';
export function lessonPages(p,b){
 const sequence=coursePages(p,b)||classroomSequence(p,b);
 if(sequence)return sequence;
 const topic=p.title.replace(/[？?。]$/,'');
 const examples={
 '让每个人都有声音：合作班会':['小禾才说了一半，两名同学就抢着说自己的点子。\n到最后，小禾的想法有人能复述吗？','一个人说个不停，另一个人一直没开口。\n你观察到了什么？先不评价谁对谁错。','规则甲　大家要合作。\n规则乙　每人先说 30 秒，下一位先复述。','设计一种课间安静游戏。\n分好主持、计时、记录和观察的角色。\n按规则试一轮，记下被漏掉的想法。','哪一步让人没机会说话？\n改两条约定，写清什么时候、谁来做、怎么检查。','有人想写下来，暂时不想发言。\n下次讨论你会怎么做，才能让大家听到他的想法？'],
 '一张纸的实用书签':['书一合上，纸条就从书里滑出来了。\n怎样让它留在原来那一页？','合上书，轻轻翻两页。\n怎样判断一枚书签好不好用？','方纸对角折成三角形，顶角朝上。\n把上层顶角折向底边中点，形成口袋。\n左右两角折向顶点，再把尖角塞入口袋。','套住书页的一角。\n合书，再轻翻两页。\n检查书签是否掉落、书页是否压皱。','我发现____，所以我调整了____。\n再用同一本书、同样的动作试一次。','哪一个改动最有效？拿两次测试作比较。\n收好纸屑和剩余材料。'],
 '设计一张友好的校园导览图':['第一次来学校，想从校门走到饮水处。\n一张有用的图至少要告诉你什么？','画出起点和终点。\n沿途哪个路口最需要一个提示？','一张图用水滴表示饮水处。\n另一张图有三个水滴，却没有图例。','画出一条公共区域路线，标好方向。\n交换地图，只看图说出走法。\n在纸上圈出第一次犹豫的地方。','在哪里迷了路？\n只改一处提示，再让一位同伴试读。','这张图是给谁看的？\n指出一处改动，说说它解决了什么问题。'],
 '遇到陌生请求，怎样保护自己':['虚构故事里，有熟人让小安独自去偏僻处拿礼物，还说要保密。\n只谈故事，可以选择旁听。','哪些话让你觉得不安心？\n在故事里圈出来，不用分享自己的经历。','可以和同学一起帮忙搬书，也能先问老师。\n必须单独离开，还不能告诉家长。','可以说“不，我要先告诉老师”。\n离开，走到安全、有人的地方。\n向可信任的成年人求助，也可以写下来。','如果第一个大人没有回应，接下来可以找谁？\n写下两条求助途径。','熟人要你保密，跟他离开学校。\n画出或写出两步保护自己的行动。']
 };
 const ex=p.sources?.some(s=>s.includes('原创教学框架'))&&aSource(p)?examples[p.title]:null;
 function aSource(lesson){return lesson.phases.length===5&&/熟人要求小安|抢话和沉默|普通纸条易滑落|来访者找饮水处/.test(lesson.phases[0].teacher)}
 const board=(p.board||[]).find(s=>/[？?]$/.test(s))?.replace(/^核心问题[：:]/,'');
 const opening=ex?.[0]||board||p.objectives[0]?.replace(/^学生能|^能够|^能(?=[^量源力])/,'')||topic;
 const base=[
  [topic,b.grade+' · '+b.subject+'\n'+b.minutes+' 分钟',p.preparation.join('\n'),'封面'],
  [ex?'先看一个情境':board?'从这个问题出发':'今天试着做到',opening,[...p.objectives,...p.keypoints].join('\n'),'要点'],
  ...p.phases.map((x,i)=>{
   const qs=Array.from(x.teacher.matchAll(/[“「"]([^”」"]{2,65}[？?])[”」"]/g),m=>m[1]);
   const type=x.name==='合作验证'&&/比较表/.test(x.student)?'记录表':qs.length?'提问':/对照|比较|区分/.test(x.name)?'对照':/操作|实验|步骤|制作|测试|试行|演练/.test(x.name)?'步骤':/提问|交流|讨论|导入|猜想|预测|出口题|已有经验|设问/.test(x.name)?'提问':'要点';
   const task=x.student.replace(/^(?:学生|同学们)(?:能够|需要|可以|能|将)?/,'');
   let body=ex?.[i+1]||[...qs,task].join('\n');
   if(type==='记录表')body='两个例子有哪些相同点和不同点？写下依据。\n例子一\n例子二';
   if(type==='步骤'&&!body.includes('\n'))body=body.replace(/([。；])(?=.)/g,'$1\n');
   return [x.name,body,[x.name+' · '+x.minutes+' 分钟',x.teacher,x.student,'观察依据　'+x.check].join('\n'),type];
  }),
  ['换个情境试一试',p.homework.join('\n')||'哪一条证据改变了你的想法？',p.assessment.join('\n'),'提问']
 ];
 return base.map(([title,body,notes,layout])=>{
  const shortened=title.length>24||body.length>95;
  return {title:title.slice(0,24),body:body.length<=95?body:body.slice(0,93)+'…',notes:(notes||p.title)+(shortened?'\n完整内容　'+title+'\n'+body:''),layout,shortened};
 });
}
export function installDeck(){
 const library=createCanvaLibrary(()=>{
  if(library.active())online=false;
  if($('cvPanel')&&library.active())$('cvPanel').open=true;
  syncTemplate();
  if($('qCanvas'))preview();
  if(library.active())toast('已选用模板 · '+library.name());
 });
 function syncTemplate(){
  const activeTemplate=library.active();
  const select=$('qTheme');
  if(select){
   select.querySelector('[value="custom"]')?.remove();
   if(activeTemplate)select.add(new Option('我的模板 · '+library.name(),'custom',true,true));
   else select.value=deck().theme;
  }
  document.querySelectorAll('[data-instant]').forEach(btn=>btn.setAttribute('aria-pressed',String(!activeTemplate&&Number(btn.dataset.instant)===(lessonForBrief()?deck().theme:T().pptTemplate??6))));
  const holder=$('cvApplied');
  if(!holder)return;
  holder.replaceChildren();holder.hidden=!activeTemplate;
  if(!activeTemplate)return;
  const text=document.createElement('strong');text.textContent='已选用 · '+library.name();holder.append(text);
  const page=lessonForBrief()?deck().pages[0]:{title:'课程标题',body:'年级 · 学科'};
  const scene=library.scene(page,0);
  if(scene){
   const mini=document.createElement('div');mini.className='q-mini';holder.append(mini);paint(mini,scene);
  }else{
   const hint=document.createElement('p');hint.textContent='PPTX 原生版式请使用「预览套版效果」查看。';holder.append(hint);
  }
  if(active==='templates'){
   const use=document.createElement('button');use.className='btn primary';use.textContent=lessonForBrief()?'用当前教案制作 PPT':'前往备课';
   use.onclick=()=>{online=false;prepTab=lessonForBrief()?'slides':'preview';go('prep')};holder.append(use);
  }
 }
 if(['#ppt-templates','#import-template'].includes(location.hash))active='templates';
 const themes=[
  ['自然探索','123F36','F4F6EC','E5A847','D8EADC','Microsoft YaHei'],
  ['童趣课堂','63391B','FFFAEC','F49651','FFE3A0','Microsoft YaHei'],
  ['东方书韵','493528','FAF4E8','A23A26','EFDFC6','SimSun'],
  ['未来实验室','DFEEFF','102545','55D5D0','203B5B','Microsoft YaHei'],
  ['温暖成长','792F47','FFF6F1','DE7E79','F6DFDB','Microsoft YaHei'],
  ['极简学术','182842','FFFFFF','375992','E9EFF7','Microsoft YaHei'],
  ['杂志排版','272321','FFF9EE','BD412B','F4DDCC','SimSun','folio'],
  ['现代公开课','183D88','F8FBFF','D7ED69','B2D2FF','Microsoft YaHei','lecture'],
  ['国风人文','214D48','FAF6EA','C55037','C4D8CA','SimSun','landscape'],
  ['明快小学','203558','FFFEF7','FFC64D','FFF0BF','Microsoft YaHei','primary'],
  ['课堂手记','174638','FBF8EE','EFAD52','E3EDDF','SimSun','journal']
 ];
 let current=0,assetCache={},images={},sessionId='',online=new URLSearchParams(location.search).has('ppt');
 const id=()=>JSON.stringify([T().lesson?.title,T().lesson?.phases,T().lesson?.objectives,T().lesson?.homework,T().lessonBrief?.grade,T().lessonBrief?.subject]);
 function deck(){
  const key=id();
  if(sessionId!==key){current=0;images={};sessionId=key}
  const saved=T().quickDeck;
  if(saved?.key!==key||!Array.isArray(saved.pages)){
   // Preserve the teacher's local text edits across topic switches and version restores.
   // Do not copy template files, photos or histories into lesson or team payloads.
   const history=Array.isArray(T().previousDecks)?T().previousDecks:[];
   const recovered=history.find(d=>d.key===key&&d.pages?.length);
   if(saved?.pages?.length&&saved.key){
    let chars=0;
    T().previousDecks=[saved,...history.filter(d=>d.key!==saved.key&&d.key!==key)]
     .slice(0,8).filter(d=>(chars+=JSON.stringify(d).length)<=350000);
   }
   const preset=T().lesson.phases.some(x=>readPhase(x).answer)?10:6;
   T().quickDeck=recovered||{key,pages:lessonPages(T().lesson,T().lessonBrief||T().brief),theme:T().pptTemplate??preset,edition:3};
  }
  return T().quickDeck;
 }
 function compose(d,n){
  const page=d.pages[n],t=themes[d.theme]||themes[0];
  const photo=images[n];
  return library.scene(page,n,d.pages)||classroomScene(page,n,d.pages.length,t,photo);
 }
 function issues(scene){
  const result=[];
  scene.nodes.forEach((a,i)=>{
   if(a.x<0||a.y<0||a.x+a.w>1280||a.y+a.h>720)result.push('元素超出页面');
   if(a.value==null)return;
   const rows=a.value.split('\n').reduce((s,v)=>s+Math.max(1,Math.ceil(Array.from(v).reduce((u,c)=>u+(/[ -~]/.test(c)?.58:1),0)*a.size/a.w)),0);
   if(rows*a.size*1.27>a.h)result.push('请缩短文字或改用要点版式');
   if(a.size<22)result.push('投影字号偏小');
   scene.nodes.slice(i+1).filter(b=>b.value!=null||b.photo).forEach(b=>{
    if(a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y)result.push('图文区域重叠');
   });
  });
  return [...new Set(result)];
 }
 function paint(container,scene){
  container.style.background='#'+scene.bg;container.style.fontFamily=scene.font;
  container.replaceChildren();
  scene.nodes.forEach(a=>{
   const el=document.createElement(a.photo?'img':'div');
   Object.assign(el.style,{left:a.x/12.8+'%',top:a.y/7.2+'%',width:a.w/12.8+'%',height:a.h/7.2+'%'});
   if(a.photo){el.src=a.photo;el.alt='课件配图'}
   else if(a.value!=null){el.textContent=a.value;Object.assign(el.style,{fontSize:a.size/12.8+'cqw',color:'#'+a.c,fontWeight:a.bold?'700':'400'});
    if(a.face){
     const family=templateCssFont(a.face);
     Object.assign(el.style,{fontFamily:family,fontStyle:a.italic?'italic':'normal',textAlign:a.align,display:'flex',flexDirection:'column',justifyContent:'center',lineHeight:'1.22',letterSpacing:a.tracking/12.8+'cqw'});
    }
   }
   else {
    el.style.background='#'+a.c;
    if(a.circle)el.style.borderRadius='50%';
    if(a.points)el.style.clipPath='polygon('+a.points.map(([x,y])=>(x-a.x)/a.w*100+'% '+(y-a.y)/a.h*100+'%').join(',')+')';
   }
   container.append(el);
  });
 }
 function preview(){
  const container=$('qCanvas');if(!container)return;
  const d=deck();paint(container,compose(d,current));library.picker(d.pages,current,paint,preview);
  library.check(d.pages,current,paint,compose(d,current));
  const messages=d.pages.flatMap((p,i)=>{
   const list=issues(compose(d,i));if(p.shortened)list.push('长文已缩短，原文在备注中');
   const fault=projectionFault(p.title,p.body);if(fault)list.push(fault);
   if(p.layout==='推理图'&&(p.body.split('\n').length!==3||p.body.split('\n').some(x=>!x.trim()||x.length>15)))list.push('推理图请写三行，每行不超过15字，当前使用文字版式');
   if(p.layout==='记录表'&&(p.body.split('\n').length!==3||p.body.split('\n').some((x,j)=>!x.trim()||x.length>(j?12:32))))list.push('记录表请写一行问题和两行对象名称，当前使用文字版式');
   if(i>=3&&d.pages.slice(i-3,i).every(x=>x.layout===p.layout))list.push('连续四页相同版式');
   return list.length?['第 '+(i+1)+' 页 '+list.join('、')]:[];
  });
  if(T().lesson.sources?.some(s=>s.includes('本机通用框架'))&&!d.undo)messages.unshift('这是通用初稿，请补入教材例题或原文，也可用 DeepSeek 设计整课');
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
  const d=deck();if(library.active())return library.export(d.pages);
  const ppt=new window.PptxGenJS();
  ppt.layout='LAYOUT_WIDE';ppt.author='启知未来';ppt.title=T().lesson.title;
  for(const [n,page]of d.pages.entries()){
   const slide=ppt.addSlide(),scene=compose(d,n);
   slide.background={color:scene.bg};
   for(const a of scene.nodes){
    const pos={x:a.x/96,y:a.y/96,w:a.w/96,h:a.h/96};
    if(a.photo)slide.addImage({...pos,data:await picture(a.photo)});
    else if(a.value!=null)slide.addText(a.value,{...pos,margin:0,fontFace:scene.font==='SimSun'?'Noto Serif CJK SC':'Noto Sans CJK SC',lang:'zh-CN',fontSize:Math.floor(a.size*.75),bold:a.bold,color:a.c,fit:'shrink',valign:'top',paraSpaceAfter:0});
    else slide.addShape(a.points?ppt.ShapeType.custGeom:a.circle?ppt.ShapeType.ellipse:ppt.ShapeType.rect,{...pos,
     ...(a.points?{points:[...a.points.map(([x,y])=>({x:(x-a.x)/96,y:(y-a.y)/96})),{close:true}]}:{}),fill:{color:a.c},line:{transparency:100}});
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
  ${d.edition?'':'<p class="q-review">已保留原有课件。选择“重建整份”可按新课堂版式更新。</p>'}
  <div class="q-actions"><span id="qDesignPanel">${button('qDesign','DeepSeek 设计整课')} <small>使用个人额度，预览后再采用</small></span>${d.undo?button('qUndoDesign','恢复设计前的整稿'):''}</div>
  <div id="qDesignResult" aria-live="polite"></div>
  <details class="cv-open" id="cvPanel"><summary>导入 PDF、图片或 PPTX · 套用教案</summary>${library.markup()}</details>
  <div class="q-grid"><label>整份风格<select id="qTheme" class="input">${themes.map(([name],i)=>'<option value="'+i+'" '+(i===d.theme?'selected':'')+'>'+name+'</option>').join('')}</select></label>
  <label>本页版式<select id="qLayout" class="input">${['封面','要点','提问','步骤','对照','推理图','记录表'].map(name=>'<option '+(name===p.layout?'selected':'')+'>'+name+'</option>').join('')}</select></label></div>
  <section id="cvFidelity" hidden></section><details id="cvLayouts" hidden></details><div class="q-mini" id="qCanvas"></div>
  <div class="q-pages">${d.pages.map((_,i)=>'<button aria-current="'+(i===current)+'" data-pg="'+i+'">'+(i+1)+'</button>').join('')}</div>
  <div class="q-review" id="qProof"></div>
  <div class="q-actions">${button('qPpt','下载可编辑 PPTX',true)}<button type="button" id="cvFixed" class="btn" hidden>下载固定放映版 PPTX</button>${button('qPresent','从本页放映')}${button('qRestore','按教案重建本页')}${button('qRebuild','重建整份')}${button('qShorten','精简本页')}${button('qQuestion','增加追问')}</div>
  <label>标题<input class="input" id="qTitle" maxlength="24" value="${esc(p.title)}"></label>
  <label>学生看到的内容<textarea rows="3" id="qBody" maxlength="95">${esc(p.body)}</textarea></label>
  <label>教师备注<textarea rows="3" id="qNotes" maxlength="3000">${esc(p.notes)}</textarea></label>
  <div class="q-actions">${button('qEasy','简化用语')}${button('qRewrite','AI 改写本页')}</div><div id="qRewriteResult" aria-live="polite"></div>
  <label>更换本页配图（将使用图文布局）<input type="file" class="input" id="qPic" accept="image/png,image/jpeg,image/webp"></label>
  <small>本页改写使用已绑定的个人 DeepSeek 额度，确认采纳后才会替换学生内容。原蓝金风格可在在线初稿的风格栏填写“蓝金讲义”。</small></section>`;
 };
 function gallery(){
  const selected=lessonForBrief()?deck().theme:T().pptTemplate??6;
  return '<section class="instant-gallery"><h3>内置课件模板</h3><p>启知未来原创 · '+(lessonForBrief()?'点击即可套用当前教案，保留已编辑内容。':'先选风格，完成教案后自动套用。')+'</p><div>'+themes.slice(6).map(([name],i)=>'<button type="button" data-instant="'+(i+6)+'" aria-pressed="'+(selected===i+6)+'"><div class="q-mini" aria-hidden="true"></div>'+name+'</button>').join('')+'</div></section>';
 }
 function bindGallery(){
  const cover=lessonForBrief()?deck().pages[0]:{title:'课程标题',body:'年级 · 学科'};
  document.querySelectorAll('[data-instant]').forEach(btn=>{
   const i=Number(btn.dataset.instant);
   btn.setAttribute('aria-pressed',String(!library.active()&&i===(lessonForBrief()?deck().theme:T().pptTemplate??6)));
   paint(btn.firstChild,classroomScene({...cover,layout:'封面'},0,1,themes[i]));
   btn.onclick=()=>{
    library.disable();T().pptTemplate=i;
    if(lessonForBrief()){
     deck().theme=i;online=false;prepTab='slides';saveTeaching();
     if(active!=='prep')go('prep');
     else { syncTemplate();preview();bindGallery() }
     $('qCanvas')?.scrollIntoView({block:'center'});
    }else{saveTeaching();go('prep');toast('已选择'+themes[i][0]+'，完成教案后可在课件中查看')}
   };
  });
 }
 const bindClassroom=createClassroom(()=>{const d=deck();return {lesson:T().lesson,pages:d.pages,scenes:d.pages.map((_,n)=>compose(d,n))}},paint);
 const prior=render;
 render=function(){
  prior();
  bindClassroom();
  bindId('qOnline',()=>{online=true;render()});bindId('qLocal',()=>{online=false;render()});
  if(active==='templates'){
   const container=document.querySelector('.q-resources');
   container?.querySelector('h1')?.insertAdjacentHTML('afterend',gallery()+'<details class="cv-open"><summary>导入 PDF、图片或 PPTX · 可画模板库</summary>'+library.markup()+'</details>');
   bindGallery();
   library.bind();syncTemplate();
   if(location.hash==='#import-template'&&container){
    const details=container.querySelector('.cv-open');
    if(details){details.open=true;requestAnimationFrame(()=>$('cvFile')?.scrollIntoView({block:'center'}))}
   }
  }
  if(!$('qCanvas'))return;
  $('cvPanel').insertAdjacentHTML('beforebegin',gallery());bindGallery();
  library.bind(()=>deck().pages);syncTemplate();
  if(!$('cvClear').hidden)$('cvPanel').open=true;
  const d=deck(),p=d.pages[current];preview();
  document.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{current=Number(b.dataset.pg);render()});
  const update=()=>{saveTeaching();preview()};
  $('qTheme').onchange=e=>{if(e.target.value==='custom')return;library.disable();T().pptTemplate=d.theme=Number(e.target.value);syncTemplate();update();bindGallery()};
  $('qLayout').onchange=e=>{p.layout=e.target.value;delete p.art;update()};
  for(const k of ['title','body','notes'])$('q'+k[0].toUpperCase()+k.slice(1)).oninput=e=>{p[k]=e.target.value;if(k==='body'&&['area43','area54','cycle','vibrate'].includes(p.art))p.art='explain';update()};
  bindId('qPresent',()=>{
   const dialog=document.createElement('dialog');
   dialog.className='q-projector';
   dialog.innerHTML='<div class="q-mini"></div><div class="q-controls"><button>上一页</button><button>下一页</button><button>退出放映</button></div>';
   document.body.append(dialog);
   let position=current;
   const [prev,next,close]=dialog.querySelectorAll('button');
   const show=i=>{
    if(i<0||i>=d.pages.length)return;
    position=i;prev.disabled=!position;next.disabled=position===d.pages.length-1;
    paint(dialog.firstChild,compose(d,position));
   };
   prev.onclick=()=>show(position-1);next.onclick=()=>show(position+1);close.onclick=()=>dialog.close();
   dialog.firstChild.onclick=()=>show(position+1);
   dialog.onkeydown=e=>{
    if(['ArrowRight','PageDown',' ','ArrowLeft','PageUp','Home','End'].includes(e.key)){
     e.preventDefault();show(e.key==='Home'?0:e.key==='End'?d.pages.length-1:position+(['ArrowLeft','PageUp'].includes(e.key)?-1:1));
    }
   };
   dialog.onclose=()=>{dialog.remove();if($('qCanvas')&&deck()===d){current=position;render()}};
   show(position);dialog.showModal();
  });
  bindId('cvFixed',async()=>{
   const btn=$('cvFixed');btn.disabled=true;
   const pages=clone(d.pages),scenes=d.pages.map((_,i)=>library.scene(d.pages[i],i,d.pages));
   const name=safeName(T().lesson.title);
   try{
    const blob=await fixedTemplateDeck(pages,scenes,paint,(i,n)=>{btn.textContent='固定版式 '+i+' / '+n});
    exportBlob(blob,name+'_固定放映版.pptx');
   }catch(e){toast(e.message||'放映版生成失败，请检查模板。')}
   finally{btn.disabled=false;btn.textContent='下载固定放映版 PPTX'}
  });
  bindId('qPpt',async()=>{try{exportBlob(await pptBlob(),safeName(T().lesson.title)+'.pptx')}catch(e){toast(e.message)}});
  bindId('qRestore',()=>{if(!confirm('用教案内容替换本页修改？'))return;const base=lessonPages(T().lesson,T().lessonBrief||T().brief)[current];if(!base)return toast('当前页在新版教案中已不存在，请先导出旧稿，再重建整份。');delete images[current];d.pages[current]=base;saveTeaching();render()});
  bindId('qShorten',()=>{const first=p.body.split(/[。！；\n]/)[0];if(first.length===p.body.length&&first.length<=40)return toast('本页已是短句');p.notes+='\n原稿　'+p.body;p.body=first.length>40?first.slice(0,39)+'…':first;p.shortened=true;saveTeaching();render()});
  bindId('qQuestion',()=>{if(p.body.length>75)return toast('请先精简文字');p.body+='\n你的依据是什么？';p.layout='提问';delete p.art;saveTeaching();render()});
  bindId('qEasy',()=>{
   const simpler=p.body.replaceAll('阐述','说说').replaceAll('依据','理由').replaceAll('提出假设','先猜一猜').replaceAll('预测','猜一猜').replaceAll('比较','比一比').replaceAll('解释','说清楚').replaceAll('记录','记下');
   if(simpler===p.body)return toast('未发现可直接替换的词，请手动调整');
   p.notes+='\n调整前　'+p.body;p.body=simpler;saveTeaching();render()
  });
  bindId('qRebuild',()=>{
   if(!confirm('按当前教案重建全部页面？本机修改和自选配图将被替换。'))return;
   d.pages=lessonPages(T().lesson,T().lessonBrief||T().brief);delete d.undo;d.edition=2;current=0;images={};saveTeaching();render();
  });
  bindId('qDesign',async()=>{
   if(!ready)return toast('请先在我的空间绑定个人 DeepSeek 密钥');
   const result=$('qDesignResult'),trigger=$('qDesign'),snapshot=JSON.stringify(d.pages);
   const lesson=T().lesson,b=T().lessonBrief||T().brief;
   const context=JSON.stringify({grade:b.grade,subject:b.subject,resources:b.resources,topic:lesson.title,objectives:lesson.objectives,preparation:lesson.preparation,phases:lesson.phases,homework:lesson.homework});
   if(context.length>18000)return toast('教案较长，请使用在线 PPTMaster 或精简后重试');
   trigger.disabled=true;result.textContent='正在设计课堂问题、图文顺序和讲解提示…';
   try{
    const r=await api('chat',{mode:'story',subject:b.subject,context,messages:[{role:'user',content:'请设计恰好 '+d.pages.length+' 页。按封面、环节任务、迁移检查的顺序。根据页数为关键环节安排先问后答，先让学生独立尝试，再用下一页核对推理。只返回 JSON。'}]});
    const candidates=parseStory(r.answer,d.pages.length);
    if(!result.isConnected)return;
    result.replaceChildren();
    const msg=document.createElement('p');msg.textContent='请核对事实、答案与安全条件。采用后整份替换为文字和可编辑版式，自选照片保留，原有示意图会移除。';result.append(msg);
    for(const [i,v] of candidates.entries()){
     const detail=document.createElement('details'),summary=document.createElement('summary'),desc=document.createElement('p');
     summary.textContent=(i+1)+'　'+v.title;desc.style.whiteSpace='pre-wrap';desc.textContent=v.body+'\n\n教师备注　'+v.notes;
     detail.append(summary,desc);result.append(detail);
    }
    const apply=document.createElement('button');apply.className='btn primary';apply.textContent='采用这份设计';
    apply.onclick=()=>{
     if(deck()!==d||JSON.stringify(d.pages)!==snapshot)return toast('原稿已更改，请重新设计');
     d.undo=d.pages;d.edition=2;d.pages=candidates;current=0;saveTeaching();render();
    };
    result.append(apply);
   }catch(e){result.textContent='原稿已保留。'+(e instanceof SyntaxError?'返回的整稿不完整，请重试。':e.message)}
   finally{trigger.disabled=false}
  });
  bindId('qUndoDesign',()=>{if(!d.undo||!confirm('恢复采用整课设计前的内容？'))return;d.pages=d.undo;delete d.undo;current=0;saveTeaching();render()});
  bindId('qRewrite',async()=>{
   if(!ready)return toast('请先在我的空间绑定个人 DeepSeek 密钥');
   const result=$('qRewriteResult'),trigger=$('qRewrite'),original=p.body;
   trigger.disabled=true;result.textContent='正在改写这一页…';
   try{
    const response=await api('chat',{mode:'prep',context:JSON.stringify({grade:T().brief.grade,subject:T().brief.subject,topic:T().brief.topic,title:p.title,content:original}),
     messages:[{role:'user',content:'如果本页是探究或练习，保留完整条件，明确学生要交出的判断、图画或算式。不要写教师指令。请仅改写本页学生看到的内容，使用符合学段的简短中文和一个具体活动。保留原意和安全提示，不透露答案，不添加说明或格式，不超过90字。'}]});
    const value=response.answer.trim();
    if(projectionFault(p.title,value))throw Error(projectionFault(p.title,value));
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
