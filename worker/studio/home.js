export function installHome(){
 const arrow='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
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
 let topic='',menu=false;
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
 home=()=>`<div class="q-public">
 <a href="#create" class="q-skip">跳到备课</a>
 <div class="q-header"><div class="q-wrap"><button class="q-brand" data-backhome>${brand}</button>
 <nav id="qMenu"><a href="#workflow">备课流程</a><button data-route="templates">资源库</button><button data-route="online">团队空间</button><a href="#guide">使用指南</a></nav>
 <button class="q-enter" data-route="account">${cloud.user?'我的空间':'登录'} ${arrow}</button><button id="qHamb" aria-expanded="false" aria-controls="qMenu">菜单</button></div></div>
 <section class="q-hero q-wrap"><div class="q-intro">
 <div class="q-eyebrow"><i></i> 教师与支教团队的 AI 备课助手</div>
 <h1>从一个课题，<wbr>备好<mark>一堂课</mark></h1>
 <p>根据年级、学情和教室条件设计教案，<wbr>导出可编辑的 PPT 和学生学习单。</p>
 <form id="create"><input id="qTopic" aria-label="课题" placeholder="今天想教什么？" maxlength="100" value="${esc(topic)}"><button>开始备课 ${arrow}</button></form>
 <div class="q-quick">${T().brief.topic?'<button data-route="prep">继续上次备课 →</button>':'本机备课免登录，草稿自动保存在当前浏览器'}</div></div>
 </section>
 <section class="q-wrap q-workflow" id="workflow" aria-label="备课流程">
 <ol>
 <li><span>01</span><h2>填写课题</h2><p>选择年级、学科和课时，补充学生基础与可用材料。</p></li>
 <li><span>02</span><h2>完善教案</h2><p>确认教学目标，调整课堂活动和时间，检查现有条件是否够用。</p></li>
 <li><span>03</span><h2>制作课件</h2><p>调整每页内容和备注，直接放映或下载可编辑的 PPT。</p></li>
 </ol>
 </section>
 <section class="q-story"><div class="q-wrap"><div><small>支教与团队协作</small><h2><span>换</span><span>一间</span><span>教室，</span><br><span>也能</span><span>接着</span><span>上课。</span></h2><p>按教室条件调整教学活动，把教案、课件和学习单打包交给下一位老师。</p><a href="#create">开始备课 ${arrow}</a></div>
 <div class="q-spec"><p><b>没有投影</b>将屏幕展示改为板书或实物演示。</p><p><b>网络不稳</b>提前下载离线版，在本机编辑和导出。</p><p><b>材料有限</b>安排小组轮换，让每位学生都能参与。</p></div></div></section>
 <section class="q-wrap q-guide" id="guide"><h2>备课指南</h2>${[
 ['第一次备课从哪里开始？','输入课题，选好学科和年级，先用本机框架起草，或用 AI 生成大纲。确认各环节后再制作课件。'],
 ['需要注册吗？','手动编辑、本机课件和教学包免登录。在线 AI 功能需登录并绑定个人 DeepSeek 密钥，费用从个人额度扣除。'],
 ['没有网络可以使用吗？','联网打开并缓存完成后，在同一浏览器中可重新访问首页、使用本机模板并导出文件。云端同步、AI、首次文字识别需要网络。'],
 ['怎样检查教学内容？','在课前检查中查看时间、资源和评价提醒。部分小学科学课题附课标原文，教师需核对教材和实际学情。'],
 ['怎样交接给下一位老师？','在课后交接里保存去标识的反思，核对内容后分享至教研组，或把教学包交给同伴。'],
 ['PPT 可以修改吗？','本机课件支持逐页调版、更换图片，导出后可以在 PowerPoint 中继续编辑文本。']
 ].map(([a,b])=>'<details><summary>'+a+'</summary><p>'+b+'</p></details>').join('')}</section>
 <footer class="q-wrap"><span id="qOffline">启知未来　·　协同备课工作台</span><a id="qDownloadOffline" href="/downloads/portable.zip" download="启知未来离线版.zip">下载离线版 ↓</a><button id="qPrivacy">隐私说明</button><button id="qTerms">使用条款</button><a href="#create">开始备课 ↑</a></footer></div>`;
 let reveal;
 const baseRender=render;
 render=function(){
  reveal?.disconnect();
  document.body.classList.toggle('q-home',active==='home');
  baseRender();
  const jump=(selector)=>document.querySelectorAll(selector).forEach(b=>b.onclick=()=>go(b.dataset.route));
  if(active==='home'){
   document.querySelector('[data-backhome]').onclick=()=>window.scrollTo(0,0);
   bindId('qHamb',()=>{menu=!$('qMenu').classList.contains('shown');$('qMenu').classList.toggle('shown',menu);$('qHamb').setAttribute('aria-expanded',String(menu));$('qHamb').textContent=menu?'关闭':'菜单'});
   $('qMenu').onclick=()=>{if($('qMenu')?.classList.contains('shown'))$('qHamb').click()};
   if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    reveal=new IntersectionObserver((entries,observer)=>entries.forEach(e=>{
     if(e.isIntersecting){e.target.classList.add('q-visible');observer.unobserve(e.target)}
    }));
    document.querySelectorAll('.q-story h2 span').forEach((part,i)=>{
     part.classList.add('q-reveal');part.style.transitionDelay=i*85+'ms';reveal.observe(part);
    });
   }
   $('qTopic').oninput=e=>topic=e.target.value;
   $('create').onsubmit=e=>{
    e.preventDefault();
    const v=$('qTopic').value.trim();
    if(v&&v!==T().brief.topic){
     if(generating)return toast('请先完成当前生成步骤');
     if((T().job&&!T().job.complete||T().brief.topic||T().lesson)&&!confirm('开始新课题？现有完整教案将备份，未完成的草稿会关闭。'))return;
     archiveCurrent();snapshot('新建课题前');
     const match=templateCatalog.find(x=>x.title===v.replace(/[？?。]/g,''));
     const defaults=match?{grade:match.grade,subject:match.subject}:['物体的沉与浮','沉与浮'].includes(v)?{grade:exampleBrief.grade,subject:'科学'}:fractionLesson({topic:v,subject:'数学',minutes:40})?{grade:'小学三年级',subject:'数学'}:{};
     Object.assign(T(),{brief:{...emptyBrief(),...defaults,topic:v},briefEdits:[],lesson:null,lessonBrief:null,draft:null,baseline:null,job:null,slideIndex:0});
     editing=false;prepTab='preview';saveTeaching();topic='';
    }
    go('prep');if(!v)$('brief-topic')?.focus();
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
