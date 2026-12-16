export function installHome(){
 const arrow='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
 const cards=[
 ['science','小学科学','纸桥为什么能承重？','预测、折叠、测试，用两组记录解释纸桥的变化。','#dcefe3',0],
 ['reading','语文阅读','用文本证据理解人物','从故事里的对话和动作出发，讲清自己的判断。','#f9eacb',1],
 ['math','小学数学','分数的初步认识','同样长的纸带，为什么分的份数越多，每份反而越短？','#ffefd9',4],
 ['meeting','主题班会','让每个人都有声音','练习轮流表达，让每一位同学都有发言的机会。','#e4eafa',2],
 ['float','小学科学','物体的沉与浮','改变同一块橡皮泥的形状，观察并修正猜想。','#dceef4',3],
 ['craft','劳动实践','一张纸的实用书签','用折纸设计一枚不会掉落的书签。','#fde6df',1],
 ['interest','综合实践','设计一张友好的校园导览图','从来访者的角度出发，测试校园里的路线。','#e0eddb',0]
 ];
 function illustration(i){
  const art=[
   '<path d="M6 78h108v12H6z" fill="#81b496"/><path d="M15 55h26v30H15zm65 0h26v30H80z" fill="#227856"/><path d="M7 53 23 40l15 13 15-13 15 13 15-13 15 13 13-12v13H7" fill="#fffdf0" stroke="#195744" stroke-width="2.6"/><rect x="48" y="19" rx="3" width="23" height="23" fill="#efaa42" transform="rotate(-10 59 30)"/>',
   '<g transform="rotate(-12 60 55)"><path d="M9 28h102v57H9z" fill="#974424"/><path d="M14 18q24-3 46 11 22-14 46-11v58q-21-3-46 8-23-12-46-8" fill="#fffdf4"/><path d="M60 29v55M24 35l26 5M24 46l26 5M24 57l26 5M70 40l26-5M70 52l26-5" fill="none" stroke="#bf8a58" stroke-width="2.5"/><path d="M78 22l12-3v26l-6-4-6 6" fill="#ec7650"/></g>',
   '<path d="M8 35q0-20 28-20h22q23 0 23 20v7q0 21-23 21H39L20 76V60Q8 55 8 35" fill="#526aa0"/><path d="M46 60q0-19 22-19h26q20 0 20 19t-15 19v14L82 81H68Q46 81 46 60" fill="#fff"/><g fill="#51699c"><circle cx="67" cy="61" r="4"/><circle cx="81" cy="61" r="4"/><circle cx="95" cy="61" r="4"/></g><path stroke="#fff" stroke-width="4" d="M24 34h35m-35 10h14"/>',
   '<path d="M7 52h106L91 74H30z" fill="#e79641"/><path d="M59 6v41H22z" fill="#247990"/><path d="M65 19v28h31z" fill="#fff"/><path d="M3 76q14-12 28 0t28 0 28 0 28 0" stroke="#408fa3" stroke-width="6" fill="none"/>'
   ,'<path fill="#fffcf1" d="M6 22h108v20H6zM6 54h108v20H6z"/><path fill="#d88635" d="M6 22h54v20H6zM6 54h27v20H6z"/><path d="M6 22h108v20H6zM6 54h108v20H6zM60 22v20M33 54v20M60 54v20M87 54v20" stroke="#7b4a27" fill="none" stroke-width="2"/>'
  ];
  return '<svg viewBox="0 0 120 100" aria-hidden="true">'+art[i]+'</svg>';
 }
 function gallery(list){return '<div class="q-gallery">'+list.map(([id,tag,title,desc,color,i])=>'<button class="q-example" data-case="'+id+'" style="--tile:'+color+'"><small>'+tag+'　·　40 分钟</small><b>'+title+'</b><span>'+desc+'</span>'+illustration(i)+'<em>查看教案 '+arrow+'</em></button>').join('')+'</div>'}
 const brand='<img src="/media/book.svg" width="40" height="40" alt="">启知未来';
 let slide=1,topic='',menu=false;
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
  if(id==='science'){
   p.phases[0].teacher='投影纸桥照片，问怎样改变纸的形状。架起平纸桥，轻放一块积木。';
   p.phases[3].student='展示小组记录，用“本次条件下……”表达结论。';
  }
  loadPackage({brief,lesson:p},'原创教学示例');
 }
 home=()=>`<div class="q-public">
 <a href="#create" class="q-skip">跳到备课</a>
 <div class="q-header"><div class="q-wrap"><button class="q-brand" data-backhome>${brand}</button>
 <nav id="qMenu"><a href="#cases">教学案例</a><button data-route="templates">资源库</button><button data-route="online">团队空间</button><a href="#guide">使用指南</a></nav>
 <button class="q-enter" data-route="account">${cloud.user?'我的空间':'登录'} ${arrow}</button><button id="qHamb" aria-expanded="false" aria-controls="qMenu">菜单</button></div></div>
 <section class="q-hero q-wrap"><div class="q-intro">
 <div class="q-eyebrow"><i></i> 教师与支教团队的 AI 备课助手</div>
 <h1>让每一位老师，<br>都能备好<mark>一堂课</mark>。</h1>
 <p>输入课题，结合学生基础和教室条件，<br>把教案、可编辑 PPT 和学生学习单一起带走。</p>
 <form id="create"><input id="qTopic" aria-label="课题" placeholder="今天想教什么？" maxlength="100" value="${esc(topic)}"><button>开始备课 ${arrow}</button></form>
 <div class="q-quick">${T().brief.topic?'<button data-route="prep">继续上次备课 →</button>':'<span>试一试</span><button data-case="science">纸桥承重</button><button data-case="float">物体的沉与浮</button>'}</div></div>
 <div class="q-start"><div class="q-stage"><div class="q-top"><span><i></i>课堂课件预览</span><a download="纸桥为什么能承重.pptx" href="/media/bridge.pptx">下载 PPTX ↓</a></div>
 <img alt="纸桥为什么能承重 · 课堂课件" id="qSlide" src="/media/slide-${slide}.png" width="800" height="450" fetchpriority="high">
 <div class="q-shift"><button aria-label="上一页" id="qPrev">${arrow}</button><div id="qDots"></div><button aria-label="下一页" id="qNext">${arrow}</button><span id="qNum" aria-live="polite"></span></div></div>
 <div class="q-note"><span>免登录体验</span><button data-case="science">查看配套教案 ${arrow}</button></div></div>
 </section>
 <section class="q-wrap q-cases" id="cases"><div class="q-line"><h2>从一节好课开始</h2><button data-route="templates">全部教学资源 ${arrow}</button></div>${gallery(cards.slice(0,3))}</section>
 <section class="q-story"><div class="q-wrap"><div><small>支教课堂　/　资源适配</small><h2>换一间教室，<br>也能讲好同一节课。</h2><p>没有投影时，把展示换成实物和板书。只带一套材料时，安排小组轮换。</p><button data-case="science">用纸桥课试一试 ${arrow}</button></div>
 <div class="q-spec"><b>课堂条件变化时</b><p>有投影　　展示纸桥照片，请学生预测。</p><p>仅有黑板　画出两种折法，现场搭起纸桥。</p><p>保留目标　用记录解释不同折法的承重表现。</p></div></div></section>
 <section class="q-wrap q-guide" id="guide"><h2>备课指南</h2>${[
 ['第一次备课从哪里开始？','输入课题，选好学科和年级，先用本机框架起草，或用 AI 生成大纲。确认各环节后再制作课件。'],
 ['需要注册吗？','示例、手动编辑、本机课件和教学包免登录。在线 AI 功能需登录并绑定个人 DeepSeek 密钥，费用从个人额度扣除。'],
 ['没有网络可以使用吗？','联网打开并缓存完成后，在同一浏览器中可重新访问首页、使用本机模板并导出文件。云端同步、AI、首次文字识别需要网络。'],
 ['怎样检查教学内容？','在课前检查中查看时间、资源和评价提醒。部分小学科学课题附课标原文，教师需核对教材和实际学情。'],
 ['怎样交接给下一位老师？','在课后交接里保存去标识的反思，核对内容后分享至教研组，或把教学包交给同伴。'],
 ['PPT 可以修改吗？','本机课件支持逐页调版、更换图片，导出后可以在 PowerPoint 中继续编辑文本。']
 ].map(([a,b])=>'<details><summary>'+a+'</summary><p>'+b+'</p></details>').join('')}</section>
 <footer class="q-wrap"><span id="qOffline">启知未来　·　协同备课工作台</span><a id="qDownloadOffline" href="/downloads/portable.zip" download="启知未来离线版.zip">下载离线版 ↓</a><button id="qPrivacy">隐私说明</button><button id="qTerms">使用条款</button><a href="#create">开始备课 ↑</a></footer></div>`;
 const baseRender=render;
 render=function(){
  document.body.classList.toggle('q-home',active==='home');
  baseRender();
  const jump=(selector)=>document.querySelectorAll(selector).forEach(b=>b.onclick=()=>go(b.dataset.route));
  if(active==='home'){
   document.querySelector('[data-backhome]').onclick=()=>window.scrollTo(0,0);
   bindId('qHamb',()=>{menu=!$('qMenu').classList.contains('shown');$('qMenu').classList.toggle('shown',menu);$('qHamb').setAttribute('aria-expanded',String(menu));$('qHamb').textContent=menu?'关闭':'菜单'});
   $('qMenu').onclick=()=>{if($('qMenu')?.classList.contains('shown'))$('qHamb').click()};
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
   const show=n=>{
    slide=(n+7)%8+1;$('qSlide').src='/media/slide-'+slide+'.png';$('qNum').textContent='0'+slide+' / 08';
    $('qDots').innerHTML=Array.from({length:8},(_,i)=>'<button aria-label="第 '+(i+1)+' 页" aria-current="'+(i+1===slide)+'"></button>').join('');
    [...$('qDots').children].forEach((b,i)=>b.onclick=()=>show(i+1));
   };
   show(slide);bindId('qPrev',()=>show(slide-1));bindId('qNext',()=>show(slide+1));
   bindId('qPrivacy',()=>infoPanel('隐私说明','本机草稿保存在当前浏览器。登录后主动同步或分享的内容会传到云端。调用 AI 会把当前教学材料发给 DeepSeek。图片文字识别在浏览器中完成。请勿填写学生姓名、联系方式或其他敏感信息。在公用设备上请导出后退出并清理站点数据。'));
   bindId('qTerms',()=>infoPanel('使用条款','仅导入有权使用的资料。在线生成使用个人 API 额度。请在上课前检查事实、版权、课堂条件和活动安全。平台示例用于备课参考，未代表真实课堂成效。'));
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
