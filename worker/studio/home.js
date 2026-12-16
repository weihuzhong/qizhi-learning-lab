export function installHome(){
 const arrow=landingIcon('arrow-right');
 const cards=[
 ['reading','语文阅读','用文本证据理解人物','从故事的细节出发，为人物判断寻找依据。'],
 ['math','小学数学','分数的初步认识','对齐纸带，比较平均分后每一份的长度。'],
 ['meeting','主题班会','让每个人都有声音','练习轮流发言和复述同伴的想法。'],
 ['float','小学科学','物体的沉与浮','观察同一块橡皮泥改变形状后的沉浮变化。'],
 ['craft','劳动实践','一张纸的实用书签','通过折叠和测试，改进书签的设计。'],
 ['interest','综合实践','设计一张友好的校园导览图','从来访者的角度出发，测试校园里的路线。']
 ];
 function gallery(list){return '<div class="q-gallery">'+list.map(([id,tag,title,desc])=>'<button class="q-example" data-case="'+id+'"><small>'+tag+'　·　40 分钟</small><b>'+title+'</b><span>'+desc+'</span><em>查看教案 '+arrow+'</em></button>').join('')+'</div>'}
 const brand='<img src="/media/book.svg" width="40" height="40" alt="">启知未来';
 let topic='',selection={},cleanHome;
 const oldNav=nav;
 nav=function(){
  oldNav();
  const n=$('navigation');document.querySelector('.brand').innerHTML='<button class="q-brand" data-home>'+brand+'</button>';
  document.querySelector('[data-home]').onclick=()=>go('home');
  const groups=[['home','home','首页'],['prep','edit','备课与课件'],['templates','book','教学资源库'],['online','team','团队空间',['team','schedule','review']],['account','settings','我的空间',['memory','settings']]];
  n.innerHTML=groups.map(([id,icon,label,children=[]])=>'<button class="nav '+([id,...children].includes(active)?'active':'')+'" aria-current="'+(active===id?'page':'false')+'" data-qnav="'+id+'">'+uiIcon(icon)+'<span>'+label+'</span></button>').join('');
  n.querySelectorAll('[data-qnav]').forEach(b=>b.onclick=()=>go(b.dataset.qnav));
  const foot=document.querySelector('.sidefoot');foot.innerHTML='<small>本机草稿自动保存</small><small>跨设备使用请主动同步</small>';
 };
 function sampleLesson(id){
  if(generating)return toast('请等待当前生成步骤完成');
  if(T().job&&!T().job.complete&&!confirm('将结束尚未完成的大纲，继续载入示例吗？'))return;
  if(id==='math'){
   const brief={...emptyBrief(),topic:'分数的初步认识',grade:'小学三年级',subject:'数学',minutes:40,resources:'同样长的纸带、铅笔和直尺'};
   return loadPackage({brief,lesson:fractionLesson(brief)},'原创教学示例');
  }
  if(id==='float')return loadPackage({brief:clone(exampleBrief),lesson:clone(sample)},'教学示例 · 待教师核对');
  const t=templateCatalog.find(x=>x.id===id);
  if(!t)return;
  const brief={...emptyBrief(),topic:t.title,subject:t.subject,grade:t.grade,resources:t.materials};
  const p=templateLesson(t);
  loadPackage({brief,lesson:p},'原创教学示例');
 }
 const options={
  grade:['幼儿园','小学一年级','小学二年级','小学三年级','小学四年级','小学五年级','小学六年级','初中一年级','初中二年级','初中三年级','高中一年级','高中二年级','高中三年级','混龄班'],
  subject:['语文','数学','英语','科学','物理','化学','生物','历史','地理','道德与法治','音乐','美术','体育','劳动','信息科技','综合实践','班会','安全教育'],
  minutes:[15,20,25,30,35,40,45,50,60,75,90,120]
 };
 function choice(key,label,symbol){
  const values=options[key],current=selection[key]??(key==='minutes'?40:'');
  const display=v=>key==='minutes'?v+' 分钟':v;
  return `<label class="q-choice title-4" data-type="${key}">${landingIcon(symbol)}
   <span>${current?display(current):label}</span>${landingIcon('caret-down')}
   <select aria-label="${label}" id="q-${key}">${key==='minutes'?'':'<option value="">'+label+'</option>'}${values.map(v=>'<option value="'+v+'" '+(String(v)===String(current)?'selected':'')+'>'+display(v)+'</option>').join('')}</select>
  </label>`;
 }
 const steps=[
  ['pencil-line','填写课题','选好年级、学科和课时，','补充学生基础和可用材料。'],
  ['notebook','完善教案','确认教学目标和课堂活动，','按教学节奏调整各环节时间。'],
  ['presentation-chart','制作课件','逐页修改课件和讲解备注，','直接放映或导出可编辑的 PPT。']
 ];
 const questions=[
  ['第一次备课从哪里开始？','填好课题，点“开始备课”。年级、学科和课时可以在首页选择，也可以稍后补充。用“本机起草”生成框架，或用 AI 生成教案。确认各环节后，点“制作 PPT”。'],
  ['哪些功能可以免登录使用？','本机起草、编辑教案、制作课件和导出教学包都免登录。在线 AI 功能使用个人 DeepSeek 额度，需登录并绑定密钥。平台试用以页面提示为准。'],
  ['教室没有网络怎么办？','课前下载离线版并解压，用 Chrome 或 Edge 打开其中的 HTML 文件，即可在本机备课和导出。云端同步、在线 AI 和首次文字识别需要网络。'],
  ['如何检查教学内容？','打开“课前检查”，查看时间、资源和评价提醒。部分小学科学课题附有课标线索，请结合教材和真实学情核对。'],
  ['导出的 PPT 还能修改吗？','可以。文字和图形可以在 PowerPoint 里继续编辑，讲解提示保存在演讲者备注中。上传的照片可以替换。'],
  ['怎样把备好的课交给同伴？','导出课堂教学包，把教案、课件、学习单和教师参考资料一起交给同伴。也可以在团队空间分享教案。交接前请移除学生个人信息。']
 ];
 home=()=>`<div class="q-public">
 <a href="#create" class="q-skip">跳到课题输入框</a>
 <header class="q-header"><div class="q-bar">
  <button class="q-brand" data-backhome aria-label="启知未来首页">${brand}</button>
  <nav id="qMenu" aria-label="首页导航">
   <a href="#workflow">备课流程</a><button data-route="templates">教学资源库</button><button data-route="online">团队空间</button><a href="#guide">使用指南</a>
  </nav>
  <button class="q-enter button-sm" data-route="account">${cloud.user?'我的空间':'登录'} ${landingIcon('arrow-up-right')}</button>
  <button id="qHamb" aria-label="打开菜单" aria-expanded="false" aria-controls="qMenu"><i></i><i></i></button>
 </div></header>
 <section class="q-hero q-wrap" aria-labelledby="qMainHeading">
  <div class="q-eyebrow title-4">${landingIcon('sparkle')}教师与支教团队的 AI 备课助手</div>
  <h1 id="qMainHeading" class="heading-1"><span>从一个课题，</span><span>备好<mark>一堂课</mark></span></h1>
  <p class="q-lead title-2"><span>根据学情和教室条件设计教案，</span><span>导出可编辑的 PPT 和学生学习单。</span></p>
  <form id="create" novalidate>
   <input class="title-1" id="qTopic" placeholder="今天想教什么？输入课题开始备课" aria-label="课题" required maxlength="100" value="${esc(topic)}" aria-describedby="qTopicError">
   <div class="q-controls-row">
    <div class="q-choices">${choice('grade','年级','graduation-cap')}${choice('subject','学科','book-open')}${choice('minutes','课时','clock')}</div>
    <button type="submit" class="q-primary button-md">开始备课 ${arrow}</button>
   </div>
  </form>
  <p id="qTopicError" role="alert" class="body-5" hidden></p>
  <div class="q-quick caption-2">${T().brief.topic?'<button data-route="prep">继续上次备课 '+arrow+'</button>':landingIcon('check-circle')+'本机备课免登录<span aria-hidden="true">·</span>草稿自动保存在本机'}</div>
 </section>
 <section class="q-wrap q-workflow" id="workflow" aria-label="备课流程">
  <ol>${steps.map(([symbol,title,first,second],i)=>`<li>
   <div class="q-stage-icon">${landingIcon(symbol)}</div><h2 class="heading-6">${title}</h2><p class="body-3"><span>${first}</span>${second}</p>
   ${i<2?'<span class="q-connector">'+arrow+'</span>':''}
  </li>`).join('')}</ol>
 </section>
 <section class="q-story">
  <div class="q-wrap">
   <div class="q-story-copy">
    <div class="q-kicker title-4">支教与团队协作</div>
    <h2 class="heading-2"><span>换</span><span>一间</span><span>教室，</span><br><span>也能</span><span>接着</span><span>上课。</span></h2>
    <p class="body-3">按教室条件调整教学活动，把教案、课件和学习单打包交给下一位老师。</p>
    <a id="qDownloadOffline" class="button-md" href="/downloads/portable.zip" download="启知未来离线版.zip">${landingIcon('download-simple')}下载离线版</a>
   </div>
   <dl class="q-conditions">${[
    ['chalkboard','没有投影','把屏幕展示改成板书或实物演示，保留原来的教学目标。'],
    ['wifi-slash','网络不稳','提前下载离线版，断网后依然可以编辑教案、放映和导出课件。'],
    ['users-three','材料有限','让小组轮流操作，等待的同学先画出方案，再对照实际结果。']
   ].map(([symbol,title,detail])=>`<div><dt class="heading-6">${landingIcon(symbol)}${title}</dt><dd class="body-3">${detail}</dd></div>`).join('')}</dl>
  </div>
 </section>
 <section class="q-wrap q-guide" id="guide">
  <div><h2 class="heading-3">备课指南</h2><p class="body-3">从第一次备课到交接教学材料</p></div>
  <div class="q-questions">${questions.map(([a,b])=>'<details><summary class="title-3">'+a+landingIcon('plus')+'</summary><p class="body-3">'+b+'</p></details>').join('')}</div>
 </section>
 <div class="q-last"><h2 class="heading-4">准备好下一堂课了吗？</h2><a class="q-primary button-md" href="#create">开始备课 ${arrow}</a></div>
 <footer class="q-wrap"><button class="q-brand" data-backhome>${brand}</button><span id="qOffline" class="caption-2">协同备课工作台</span><button id="qPrivacy">隐私说明</button><button id="qTerms">使用条款</button></footer>
 </div>`;

 const baseRender=render;
 render=function(){
  cleanHome?.();
  document.body.classList.toggle('q-home',active==='home');
  baseRender();
  const jump=(selector)=>document.querySelectorAll(selector).forEach(b=>b.onclick=()=>go(b.dataset.route));
  if(active==='home'){
   const header=document.querySelector('.q-header'),toggle=$('qHamb'),panel=$('qMenu');
   const mobile=matchMedia('(max-width: 760px)');
   const setMenu=visible=>{
    const open=visible&&mobile.matches;
    header.classList.toggle('q-open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'关闭菜单':'打开菜单');
    document.querySelectorAll('.q-public > :not(.q-header),.q-bar > .q-brand,.q-bar > .q-enter').forEach(el=>el.inert=open);
    if(open)panel.firstElementChild.focus({preventScroll:true});
   };
   toggle.onclick=()=>setMenu(!header.classList.contains('q-open'));
   header.onkeydown=e=>{
    if(!header.classList.contains('q-open'))return;
    if(e.key==='Escape'){setMenu(false);toggle.focus();return}
    if(e.key==='Tab'&&((e.shiftKey&&e.target===panel.firstElementChild)||(!e.shiftKey&&e.target===toggle))){
     e.preventDefault();(e.shiftKey?toggle:panel.firstElementChild).focus();
    }
   };
   const events=new AbortController(),signal=events.signal;
   cleanHome=()=>events.abort();
   mobile.addEventListener('change',()=>setMenu(false),{signal});
   panel.onclick=()=>{if(header.classList.contains('q-open')){setMenu(false);toggle.focus()}};
   const motion=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const scroll=motion?'instant':'smooth';
   document.querySelectorAll('[data-backhome]').forEach(el=>el.onclick=()=>window.scrollTo({top:0,behavior:scroll}));
   const input=$('qTopic'),error=$('qTopicError');
   const clearError=()=>{input.removeAttribute('aria-invalid');error.hidden=true;error.textContent=''};
   document.querySelectorAll('.q-public a[href^="#"]').forEach(link=>link.onclick=()=>{
    const target=$(link.hash.slice(1));
    if(!target)return;
    if(target.id==='create')input.focus({preventScroll:true});
    target.scrollIntoView({behavior:scroll,block:target.id==='create'?'center':'start'});
    return false;
   });
   if('IntersectionObserver' in window){
    const links=[...panel.querySelectorAll('a')];
    const currentSection=new IntersectionObserver(entries=>entries.forEach(e=>{
     const link=links.find(x=>x.hash==='#'+e.target.id);
     if(e.isIntersecting)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
    }),{rootMargin:'-96px 0px -160px'});
    links.forEach(link=>currentSection.observe($(link.hash.slice(1))));
    signal.addEventListener('abort',()=>currentSection.disconnect());
    if(!motion){
     const reveal=new IntersectionObserver((entries,observer)=>entries.forEach(e=>{
      if(e.isIntersecting){e.target.classList.add('q-visible');observer.unobserve(e.target)}
     }));
     document.querySelectorAll('.q-story h2 span').forEach((part,i)=>{
      part.classList.add('q-reveal');part.style.transitionDelay=i*85+'ms';reveal.observe(part);
     });
     document.querySelectorAll('.q-story .q-wrap,.q-guide,.q-last').forEach(section=>{
      section.classList.add('q-rise');reveal.observe(section);
     });
     signal.addEventListener('abort',()=>reveal.disconnect());
    }
   }
   input.oninput=()=>{topic=input.value;clearError()};
   for(const key of Object.keys(options)){
    const el=$('q-'+key);
    el.onchange=()=>{
     selection[key]=key==='minutes'?Number(el.value):el.value;
     el.parentElement.querySelector('span').textContent=el.selectedOptions[0].textContent;
    };
   }
   $('create').onsubmit=e=>{
    e.preventDefault();
    const v=input.value.trim();
    if(!v){
     error.textContent='请先填写课题，年级和学科可以稍后补充。';error.hidden=false;
     input.setAttribute('aria-invalid','true');input.focus();return;
    }
    const current=T().brief;
    const changed=v!==current.topic||Object.entries(selection).some(([key,val])=>val&&current[key]!==val);
    if(changed){
     if(generating)return toast('请先完成当前生成步骤');
     if((T().job&&!T().job.complete||current.topic||T().lesson)&&!confirm('开始新课题？现有完整教案将备份，未完成的草稿会关闭。'))return;
     archiveCurrent();snapshot('新建课题前');
     const match=templateCatalog.find(x=>x.title===v.replace(/[？?。]/g,''));
     const defaults=match?{grade:match.grade,subject:match.subject}:['物体的沉与浮','沉与浮'].includes(v)?{grade:exampleBrief.grade,subject:'科学'}:fractionLesson({topic:v,subject:'数学',minutes:40})?{grade:'小学三年级',subject:'数学'}:{};
     const base=v===current.topic?current:defaults;
     const brief={...emptyBrief(),...base,topic:v};
     for(const [key,val] of Object.entries(selection))if(val)brief[key]=val;
     Object.assign(T(),{brief,briefEdits:[],lesson:null,lessonBrief:null,draft:null,baseline:null,job:null,slideIndex:0});
     editing=false;prepTab='preview';saveTeaching();
    }
    topic='';selection={};go('prep');
   };

   bindId('qPrivacy',()=>infoPanel('隐私说明','本机草稿保存在当前浏览器。登录后主动同步或分享的内容会传到云端。调用 AI 会把当前教学材料发给 DeepSeek。图片文字识别在浏览器中完成。请勿填写学生姓名、联系方式或其他敏感信息。在公用设备上请导出后退出并清理站点数据。'));
   bindId('qTerms',()=>infoPanel('使用条款','仅导入有权使用的资料。在线生成使用个人 API 额度。请在上课前检查事实、版权、课堂条件和活动安全。'));
  }else{
   const sub=['team','review','online','schedule'].includes(active)?[['online','在线教研组'],['team','分工与版本'],['schedule','排课'],['review','文档教研']]:['account','memory','settings'].includes(active)?[['account','账号与同步'],['memory','教学偏好'],['settings','连接设置']]:[];
   if(sub.length)$('content').insertAdjacentHTML('afterbegin','<nav class="q-tabs">'+sub.map(([r,t])=>'<button class="btn '+(r===active?'primary':'')+'" data-route="'+r+'">'+t+'</button>').join('')+'</nav>');
   if(active==='templates')$('content').insertAdjacentHTML('afterbegin','<section class="q-resources"><h1>教学资源库</h1><p>选一节课，打开可修改的本机副本。</p>'+gallery(cards)+'</section>');
  }
  jump('[data-route]');
  document.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>sampleLesson(b.dataset.case));
 };
 function infoPanel(title,detail){
  const modal=document.createElement('dialog');modal.className='q-modal';
  modal.innerHTML='<h2>'+title+'</h2><p>'+detail+'</p><form method="dialog"><button class="btn primary">关闭</button></form>';
  document.body.appendChild(modal);modal.onclose=()=>modal.remove();modal.showModal();
 }
}
