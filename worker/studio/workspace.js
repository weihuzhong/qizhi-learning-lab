export function installStudio({showPack,pilot}){
 const action=(id,text)=>'<button type="button" class="btn small" id="'+id+'">'+text+'</button>';
 const options=classroomOptions();
 let mode={},scope='',review=null,lastVersion='',offlineReady=false;
 function scopeKey(){return lessonScope(T().brief)}
 function modal(title,body,apply,fn){
  const dialog=document.createElement('dialog');dialog.className='q-modal';
  dialog.innerHTML='<h2>'+esc(title)+'</h2>'+body+'<div class="q-actions">'+(apply?button('qAccept',apply,true):'')+button('qCancel','关闭')+'</div><small id="qError" role="status"></small>';
  document.body.appendChild(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal();
  dialog.querySelector('#qCancel').onclick=()=>dialog.close();
  if(apply)dialog.querySelector('#qAccept').onclick=async e=>{
   e.target.disabled=true;
   try{await fn(dialog);dialog.close()}catch(err){dialog.querySelector('#qError').textContent=err.message}finally{e.target.disabled=false}
  };
  return dialog;
 }
 function mappedBrief(b){
  const copy=clone(b);
  const tag='【课堂配置】';
  for(const [key,keys]of Object.entries({resources:['network','screen','supplies'],learners:['size','level'],context:['scene','experience']})){
   const selected=keys.map(k=>mode[k]).filter(Boolean);
   if(!selected.length)continue;
   let original=(copy[key]||'').split(tag)[0].trim();
   if(mode.screen&&key==='resources')original=original.replace(/无投影|有投影|仅黑板|没有投影仪/g,'');
   if(mode.network&&key==='resources')original=original.replace(/网络稳定|弱网|无网络/g,'');
   copy[key]=(original.replace(/^[，、；\s]+|[，、；\s]+$/g,'')+' '+tag+selected.join('、')).trim();
  }
  return copy;
 }
 function updateBrief(){
  syncBrief();const b=mappedBrief(T().brief);
  for(const key of ['resources','learners','context']){
   const el=$('brief-'+key);if(el&&el.value!==b[key]){el.value=b[key];syncBrief({target:el})}
  }
 }
 const reference=lessonReferenceContext;
 lessonReferenceContext=function(b){
  const current=sameLessonScope(b,T().lessonBrief)?[...(T().lesson?.reflection||[])].reverse():[];
  const earlier=S().lessons.filter(x=>sameLessonScope(b,x.brief)).flatMap(x=>[...(x.lesson.reflection||[])].reverse());
  const history=Array.from(new Set([...current,...earlier].filter(x=>x.startsWith('交接记录｜')))).slice(0,2);
  return [matchContext(b),$('qUseNotes')?.checked&&history.length?'教师确认参考的历史记录，仅供调整活动：'+history.join('\n').slice(0,550):'',reference(b)].filter(Boolean).join('\n').slice(0,5000);
 };
 function sourceBox(){
  const list=standardsFor(T().brief);
  if(!list.length)return '';
  return '<details class="q-sub"><summary>科学课标线索 · '+list.length+' 条</summary><small>按学段与课题关键词检索，覆盖部分小学科学。请核对原文，不代表已达标。</small>'+list.map(x=>'<p>“'+esc(x.quote)+'”</p><a target="_blank" rel="noopener" href="'+x.url+'">'+x.ages+' · '+x.id+' · 第 '+x.page+' 页 ↗</a>').join('')+(list.length?'<p>教育部《义务教育科学课程标准（2022年版）》</p>':'<p>暂未命中，请补充对应教材或课标。</p>')+'</details>';
 }
 function envBox(){
  if(scope!==scopeKey()){mode={};scope=scopeKey()}
  return '<details class="q-sub" id="qConditions"><summary>选择课堂环境</summary>'+Object.entries(options).map(([k,[name,...values]])=>'<label>'+name+'<select class="input" data-mode-key="'+k+'"><option value="">按已填条件</option>'+values.map(x=>'<option '+(mode[k]===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label>').join('')+'<small>用于起草和在线生成。已有教案可先对比再应用。</small>'+action('qAdaptChosen','预览适配方案')+'</details>';
 }
 function confirmLesson(p,b,label){
  if(generating)throw Error('请等待当前步骤完成');
  validateClientLesson(p);
  archiveCurrent();snapshot(label+'前');T().brief=clone(b);T().lessonBrief=clone(b);T().lesson=p;T().origin=label;T().version++;T().draft=null;T().job=null;
  prepTab='preview';saveTeaching();render();toast('已保存，可在版本记录中恢复');
 }
 function adapt(selected){
  syncBrief();const lesson=lessonForBrief();if(!lesson)return toast('请先完成教案');
  if(T().draft||prepTab==='edit')return toast('请先保存编辑内容');
  mode={...mode,...selected};
  const next=adaptLesson(lesson,mode),b=mappedBrief(T().brief);
  modal('课堂适配 · 修改前后','<p>'+esc(Object.values(mode).filter(Boolean).join(' · '))+'　保留教学目标和各环节时长。</p>'+next.changes.map(x=>'<div class="q-diff"><b>'+esc(sectionNames[x.label]||x.label)+'</b><br>原　'+esc(x.from)+'<br>改　'+esc(x.to)+'</div>').join('')+(next.changes.length?'':'<p>未识别出需要自动替换的内容，请核对课堂条件。</p>')+'<p>本机规则建议，请核对用语、材料与教学安全。</p>','应用并保存新版',()=>confirmLesson(next.lesson,b,'课堂条件适配'));
 }
 function compare(){
  const versions=T().revisions.filter(x=>sameLessonScope(x.brief,T().lessonBrief));
  if(!versions.length)return toast('本课还没有历史版本');
  const panel=modal('对比本课历史版本','<select class="input">'+versions.map((x,i)=>'<option value="'+i+'">v'+Number(x.version)+'　'+esc(x.label)+'</option>').join('')+'</select><div data-diff></div>','恢复这一版',d=>{
   const prev=versions[d.querySelector('select').value];confirmLesson(clone(prev.lesson),clone(prev.brief),'历史版本恢复')
  });
  const show=()=>{
   const prev=versions[panel.querySelector('select').value].lesson;
   const rows=l=>[l.title,...l.phases.map(x=>[x.name,x.minutes+' 分钟',x.teacher,x.student,x.check].join(' · ')),...Object.keys(sectionNames).map(k=>(l[k]||[]).join(' '))];
   const a=rows(prev),b=rows(T().lesson);
   panel.querySelector('[data-diff]').innerHTML=Array.from({length:Math.max(a.length,b.length)},(_,i)=>a[i]===b[i]?'':'<div class="q-diff">旧　'+esc(a[i]||'空')+'<br>现　'+esc(b[i]||'空')+'</div>').join('')||'<p>教案内容相同。</p>';
  };panel.querySelector('select').onchange=show;show();
 }
 function handoff(){
  const qs=['学生参与最好的环节','理解困难或常见误区','时间和材料的实际限制','下一次如何调整'];
  const notes=T().lesson.reflection.filter(x=>x.startsWith('交接记录｜')).reverse();
  modal('课后反思与交接','<p>仅记录课堂情况，请勿填写学生或教师身份。记录会写入教案，之后可手动分享给教研组。也可在「开始授课」的课末记录中，按实际作答情况下载 3 分钟复习课。</p>'+notes.map(x=>'<p class="q-diff">'+esc(x)+'</p>').join('')+qs.map(q=>'<label>'+q+'<textarea rows="2" maxlength="200"></textarea></label>').join(''),'写入教案',d=>{
   const text=[...d.querySelectorAll('textarea')].flatMap((x,i)=>x.value.trim()?[qs[i]+'：'+x.value.trim()]:[]).join('。');
   if(!text)throw Error('请填写至少一条实际记录');
   const p=clone(T().lesson);p.reflection.push('交接记录｜'+text);confirmLesson(p,T().lessonBrief,'课后交接');
  });
 }
 function assess(p){
  const list=diagnose(p,T().brief),n=list.filter(x=>x.ok).length;
  const key=JSON.stringify(p);if(lastVersion!==key){review=null;lastVersion=key}
  return '<section class="q-box"><h3>课前检查 · '+(list.length-n?list.length-n+' 项需核对':'未发现结构缺项')+'</h3><progress max="'+list.length+'" value="'+n+'"></progress><small>依据教案结构、时间合计和关键词。结果仅提示可检查项，不能证明知识正确或学生已经掌握。</small>'+list.map(x=>'<p><b class="'+(x.ok?'q-pass':'q-warn')+'">'+(x.ok?'✓ ':'待查　')+x.name+'</b>　'+esc(x.detail)+'</p>').join('')+sourceBox()+'<div class="q-actions">'+action('qFixTime','按比例调整课时')+action('qAdjust','改为无投影')+action('qAudit','AI 复核教案')+'</div><small>复核会将当前教案文字发送至 DeepSeek，使用个人额度。请先删除个人信息。</small><div id="qResults">'+reviewBody()+'</div></section>';
 }
 function reviewBody(){return review?'<h3>语义复核 · 请核实</h3><p>'+esc(review.summary)+'</p>'+[...review.strengths,...review.risks].map(x=>'<p><b>'+esc(x.point)+'</b><br>原文　'+esc(x.evidence)+'<br>'+esc(x.suggestion||'')+'</p>').join(''):''}
 qualityHtml=assess;
 function fixTime(){
  const p=clone(T().lesson),n=Number(T().brief.minutes),sum=p.phases.reduce((a,x)=>a+x.minutes,0);
  if(n===sum)return toast('环节时长与课时已一致');
  if(!Number.isInteger(n)||n<15||n>120||n<p.phases.length||sum<=0)return toast('请检查课时和环节数');
  let left=n;
  p.phases.forEach((x,i)=>{x.minutes=i===p.phases.length-1?left:Math.min(left-(p.phases.length-1-i),Math.max(1,Math.round(n*x.minutes/sum)));left-=x.minutes});
  modal('调整课时',p.phases.map((x,i)=>'<p>'+esc(x.name)+'　'+T().lesson.phases[i].minutes+' → '+x.minutes+' 分钟</p>').join(''),'应用调整',()=>confirmLesson(p,T().brief,'课时调整'));
 }
 async function audit(){
  if(!ready)return toast('请在我的空间绑定个人密钥');
  const p=T().lesson,el=$('qAudit'),b={...T().brief};el.disabled=true;el.textContent='复核中…';
  for(const k of ['learners','prior','resources'])if(!b[k])b[k]='待核对';
  const documentText=[p.title,...p.objectives,...p.phases.flatMap(x=>[x.name,x.teacher,x.student,x.check]),...p.assessment].join('\n').slice(0,18000);
  try{const r=await api('lesson/review',{brief:b,documentText});if(T().lesson===p){review=r.result;if($('qResults'))$('qResults').innerHTML=reviewBody()}}
  catch(e){toast(e.message)}finally{el.disabled=false;el.textContent='AI 复核教案'}
 }
 async function ocr(file){
  if(!file)return;
  const state=$('qOcrMsg'),scopeAtStart=scopeKey();
  let worker;
  try{
   if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>8e6)throw Error('请选择 8 MB 以内的 PNG、JPEG 或 WebP');
   state.textContent='正在本机识别，首次使用需加载中文字库…';
   if(!window.Tesseract)await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='/vendor/ocr.js';script.onload=resolve;script.onerror=reject;document.head.appendChild(script)});
   worker=await window.Tesseract.createWorker('chi_sim',1,{workerPath:location.origin+'/vendor/ocr-worker.js',corePath:location.origin+'/vendor/ocr-core.wasm.js',langPath:location.origin+'/vendor',workerBlobURL:false});
   const r=await worker.recognize(file);
   if(!r.data.text.trim())throw Error('未识别到文字，请换一张清晰的图片');
   if(scopeAtStart!==scopeKey()||!state.isConnected)return;
   const d=modal('核对图片文字','<p>确认后作为本课参考材料，使用在线生成时会发送所选文字。</p><textarea rows="10" maxlength="3000"></textarea>','加入参考资料',dialog=>{
    if(!T().brief.topic)throw Error('请先填写课题');
    if(S().references.lesson.length>=3)throw Error('本课程参考资料已达 3 份');
    const text=dialog.querySelector('textarea').value.trim();if(!text)throw Error('请填写参考内容');
    S().references.lesson.push({scope:referenceTopic(T().brief),name:'图片文字.txt',text,style:''});saveTeaching();render()
   });
   d.querySelector('textarea').value=r.data.text.replace(/([\u3400-\u9fff]) +(?=[\u3400-\u9fff])/g,'$1').slice(0,3000);state.textContent='识别完成，请核对';
  }catch(e){state.textContent=e.message||'识别失败，请联网重试'}finally{await worker?.terminate()}
 }
 const old=render;
 render=function(){
  old();
  if(active==='home'&&offlineReady&&$('qOffline'))$('qOffline').textContent='本机备课已可离线使用';
  if(active==='settings'){
   $('content').insertAdjacentHTML('afterbegin','<section class="q-box"><h3>课前连接检查</h3><p>分别验证网站、云端存储和在线课件服务。首次唤醒可能需要一分钟。</p>'+action('qHealth','检查三项连接')+'<div id="qServices" aria-live="polite"></div></section>');
   bindId('qHealth',async()=>{
    const btn=$('qHealth'),status=$('qServices');btn.disabled=true;status.replaceChildren();
    await Promise.all([['网站','/healthz'],['云端存储','/readyz'],['在线课件','/ppt-readyz']].map(async([name,path])=>{
     const line=document.createElement('p');status.append(line);line.textContent=name+'　检查中…';
     for(let i=0;i<3;i++){
      try{const r=await fetch(path,{cache:'no-store',signal:AbortSignal.timeout(16000)});if(r.ok&&(await r.json()).ok){line.textContent=name+'　连接正常';return}}catch{}
      if(i<2){line.textContent=name+'　正在重试…';await new Promise(resolve=>setTimeout(resolve,4000))}
     }
     line.textContent=name+'　暂未就绪，可先使用本机备课和课件导出。';
    }));btn.disabled=false;
   });
  }
  if(active==='account'&&S().lessons.length){
   $('content').insertAdjacentHTML('beforeend','<section class="q-box"><h3>本机备课记录</h3>'+S().lessons.map((x,i)=>'<div class="q-actions"><button class="btn small" data-archive="'+i+'">载入副本</button>'+esc(x.lesson.title)+' · '+esc(x.brief.grade)+' · v'+Number(x.version||1)+'</div>').join('')+'</section>');
   document.querySelectorAll('[data-archive]').forEach(b=>b.onclick=()=>loadPackage(clone(S().lessons[b.dataset.archive]),'本机备课记录'));
  }
  if(active==='online'){
   $('content').insertAdjacentHTML('beforeend','<section class="q-box"><h3>支教交接与试用</h3><p>在教案页写入课后记录，通过教研组分享。接手人载入副本后，可在再次生成时选择参考记录。</p>'+button('qPilot','下载匿名试用表与盲评指南')+'</section>');
   bindId('qPilot',()=>pilot().catch(e=>toast(e.message)));
   trialPanel();
  }
  if(active==='memory'){
   const has=rx=>S().preferences.some(x=>rx.test(x));
   const conflicts=[[ /无投影|不用投影|仅用黑板/,/播放视频|必须投影/,'投影条件'],[/独立完成|禁止分组/,/分组讨论|合作优先/,'活动组织'],[/不布置作业/,/必须布置作业/,'课后任务']].filter(([a,b])=>has(a)&&has(b)).map(x=>x[2]);
   if(conflicts.length)$('content').insertAdjacentHTML('afterbegin','<div class="s2-warn">以下偏好可能互相冲突，请对照原文核实：'+conflicts.join('、')+'</div>');
   const categories=['分组|小组|讨论|合作','基础|分层|差异','实验|探究|实践','无投影|材料|设备|黑板','反馈|评价|提问'];
   $('content').insertAdjacentHTML('afterbegin','<section class="q-box"><h3>教学偏好档案</h3><small>按已确认规则的关键词归类。只在你确认后用于生成。</small><div class="q-map">'+categories.map((k,i)=>'<div><b>'+['课堂组织','学情支持','教学方式','课堂资源','评价方式'][i]+'</b><p>'+esc(S().preferences.filter(x=>new RegExp(k).test(x)).join('。')||'未设置')+'</p></div>').join('')+'</div></section>');
  }
  if(active!=='prep'||!$('brief-topic'))return;
  const stage=document.querySelector('.stagebar');
  if(stage){
   const selected=prepTab==='slides'?3:lessonForBrief()?2:jobForBrief()?.outline?1:0;
   stage.querySelectorAll('span').forEach((el,i)=>{el.classList.toggle('done',i<=selected);el.setAttribute('aria-current',i===selected?'step':'false')});
  }
  let p=lessonForBrief();
  const left=document.querySelector('.prepform');
  left.querySelector('.brieffields').insertAdjacentHTML('afterend',envBox()+'<div id="qRefs">'+sourceBox()+'</div><details class="q-sub"><summary>图片文字识别</summary><input class="input" id="qOcr" type="file" accept="image/png,image/jpeg,image/webp"><small id="qOcrMsg">本机识别中文，确认后加入本课参考资料。</small></details><label class="q-sub"><input id="qUseNotes" type="checkbox"> 参考本课已保存的交接记录</label>');
  $('qOcr').onchange=e=>ocr(e.target.files[0]);
  const local=document.createElement('details');local.className='q-sub';local.id='qLocalText';
  local.innerHTML='<summary>用短材料起草 · 免联网</summary><p>粘贴 2 至 4 句已核实的原文，每句不超过 60 字。将按原文组织阅读、提问与举证，优先于本机模板。</p><textarea id="qExcerpt" class="input" rows="5" maxlength="300" placeholder="可换行分句，请勿填写个人信息" aria-label="本课短材料"></textarea><small>仅用于本机起草。生成后原句会出现在教案和课件中。</small>';
  left.querySelector('#qConditions').after(local);
  const input=$('qExcerpt');
  const restored=T().excerpt;
  if(restored&&restored.scope===scopeKey()){input.value=restored.text;local.open=!!input.value}
  input.oninput=()=>{T().excerpt={scope:scopeKey(),text:input.value};saveTeaching();syncDraftHint()};
  const imported=referencesForTopic('lesson',T().brief).find(x=>x.text.trim());
  if(imported){
   const pick=document.createElement('button');pick.type='button';pick.className='btn small';pick.textContent='从本课参考资料选取';
   pick.onclick=()=>{
    if(referenceTopic(T().brief)!==imported.scope)return toast('请先检查参考资料对应的课题');
    const box=modal('选取课堂短材料','<p>删去无关文字，只保留可以直接给学生阅读的 2 至 4 句。</p><textarea rows="8"></textarea>','使用选段',d=>{
     const value=d.querySelector('textarea').value.trim();sourceCourse(value);input.value=value;input.oninput();
    });
    box.querySelector('textarea').value=imported.text;
   };
   local.append(pick);
  }
  left.querySelectorAll('[data-mode-key]').forEach(el=>el.onchange=()=>{mode[el.dataset.modeKey]=el.value});
  function syncDraftHint(){
   if(!$('qDraftTitle'))return;
   const value=key=>$('brief-'+key).value.trim();
   const missing=['topic','grade','subject'].filter(k=>!value(k)).map(k=>({topic:'课题',grade:'年级',subject:'学科'})[k]);
   $('qDraftTitle').textContent=value('topic')||'准备教案';
   const brief={topic:value('topic'),grade:value('grade'),subject:value('subject'),minutes:Number(value('minutes'))};
   const readyLocal=courseByTopic(brief)||fractionLesson(brief)||templateCatalog.find(x=>[x.title,x.title.split('：')[0]].includes(brief.topic)&&x.subject===brief.subject)||(['沉与浮','物体的沉与浮'].includes(brief.topic)&&brief.subject==='科学');
   const state=missing.length?'请补充'+missing.join('、')+'，再开始起草。':input.value.trim()?'将用你选取的材料组织阅读、讨论与独立举证。':readyLocal?'已匹配本机教学活动。起草后可修改教案、制作 PPT 或直接上课。':'本机可先搭建框架。加入短材料可生成原文研读课，也可用 AI 按课题设计。';
   $('qDraftHint').textContent=state;
   if($('qStartHere')){
    $('qStartHere').textContent=missing.length?'补全备课信息':input.value.trim()?'用短材料起草':readyLocal?'本机起草 · 免登录':'起草基础框架';
    $('qAddText').hidden=!!missing.length||!!input.value.trim()||!!readyLocal;
   }
  }
  if($('qDraftHint')){
   $('qDraftHint').insertAdjacentHTML('afterend','<div class="q-start-actions">'+button('qStartHere','本机起草',true)+button('qAddText','加入短材料')+'</div>');
   bindId('qStartHere',()=>{const missing=['topic','subject','grade'].find(x=>!$('brief-'+x).value.trim());if(missing)$('brief-'+missing).focus();else $('qQuick').click()});
   bindId('qAddText',()=>{local.open=true;input.focus()});
  }
  syncDraftHint();
  for(const key of ['topic','grade','subject'])$('brief-'+key).addEventListener('input',()=>{
   if(scope!==scopeKey()){
    const next=scopeKey();
    const original=T().excerpt?.scope?.split('\n');
    const fields=next.split('\n');
    input.value=original&&original.every((v,i)=>!v||v===fields[i])?T().excerpt.text:'';
    scope=next;
   }
   syncDraftHint();$('qRefs').innerHTML=sourceBox();
  });
  $('generateLesson').addEventListener('click',updateBrief,{capture:true});
  $('generateLesson').insertAdjacentHTML('beforebegin','<button class="btn" id="qQuick" '+(generating?'disabled':'')+'>本机起草 · 免登录</button>');
  $('qQuick').insertAdjacentHTML('afterend','<button class="btn" id="qTrial" '+(window.qizhiTrial?'':'hidden')+'>平台试用 · 一次教案</button>');
  bindId('qTrial',async()=>{
   if(generating)return;
   try{
    updateBrief();const brief=cleanLessonBrief();checkBrief(brief);
    if(!confirm('发送当前备课条件到 DeepSeek，使用平台一次试用额度？即使生成失败也计入限额。现有完整教案会备份，未完成草稿将关闭。'))return;
    generating=true;render();
    const {lesson}=await api('lesson/trial',{brief});
    generating=false;
    if(!sameLessonScope(brief,T().brief))return toast('课题已切换，已保留当前内容');
    confirmLesson(normaliseLesson(lesson),brief,'平台试用 · 待核对');meter.free('使用平台试用 1 次');
   }catch(e){toast(e.message)}finally{generating=false;render()}
  });
  bindId('qQuick',()=>{
   try{
    updateBrief();checkBrief(T().brief);
    if((T().lesson||T().job)&&!confirm('使用本机起草新教案？现有完整教案将备份。'))return;
    const b=cleanLessonBrief(),t=templateCatalog.find(x=>[x.title,x.title.split('：')[0]].includes(b.topic.replace(/[？?。]/g,''))&&x.subject===b.subject);
    const isFloat=b.subject==='科学'&&['物体的沉与浮','沉与浮'].includes(b.topic);
    if(isFloat&&!input.value.trim()&&!b.resources)b.resources=exampleBrief.resources;
    if(t&&!input.value.trim()&&!b.resources)b.resources=t.materials;
    const fraction=fractionLesson(b);
    const excerpt=input.value.trim(),unit=excerpt?sourceCourse(excerpt):courseByTopic(b);
    const initial=unit?makeCourse(b,unit):isFloat?clone(sample):t?templateLesson(t):fraction||quickLesson(b);
    if(!unit&&(t||isFloat)&&b.minutes!==40){
     let sum=0,used=0;
     for(const phase of initial.phases){
      sum+=phase.minutes;const end=Math.round(sum*b.minutes/40);
      phase.minutes=end-used;used=end;
     }
    }
    confirmLesson(adaptLesson(initial,mode).lesson,b,excerpt?'本机研读 · 教师选材':unit?'本机活动课 · 请核对教材':t||isFloat||fraction?'本机原创模板':'本机通用框架 · 请补充教材案例');meter.free('本机起草');
    requestAnimationFrame(()=>document.querySelector('.preptabs')?.scrollIntoView({block:'start'}));
   }catch(e){toast(e.message)}
  });
  bindId('qAdaptChosen',()=>adapt({}));
  if(!p||generating)return;
  const tabs=document.querySelector('.preptabs');
  if(!tabs)return;
  const move=()=>{if(window.innerWidth<850)tabs.scrollIntoView({block:'start'})};
  if(window.innerWidth<850){
   const jump=document.createElement('button');jump.className='btn primary';jump.textContent='查看教案与课件 ↓';jump.onclick=move;
   document.querySelector('.stagebar')?.after(jump);
  }
  if(['preview','slides'].includes(prepTab)){
   const gaps=courseGaps(p);
   tabs.insertAdjacentHTML('afterend','<section class="q-room-entry'+(gaps.length?' q-incomplete':'')+'"><div><b>'+(gaps.length?'授课前还有内容需核对':'课堂授课')+'</b><small>'+esc(gaps[0]||p.phases.length+' 个环节 · '+p.phases.reduce((sum,x)=>sum+x.minutes,0)+' 分钟 · 投屏、计时与课末检测')+'</small></div>'+button('qRoomOpen','开始授课',true)+button('qRoomSave','下载离线课堂')+'</section>');
   function currentRoom(){
    if(!lessonForBrief()||T().lesson!==p||generating)throw Error('教案已改变，请重新打开授课。');
    if(T().draft)throw Error('请先保存编辑内容，再开始授课。');
    return roomData(p,T().lessonBrief||T().brief);
   }
   const video=$('vcOpen'),downloads=document.querySelector('.previewaction .row');
   if(video&&downloads){
    const banner=video.closest('.vc-entry');
    video.className='btn small';video.textContent='制作动画微课';video.title='虚拟课堂 · 在本机制作视频或选择付费镜头';
    downloads.append(video);banner?.remove();
   }
   if(prepTab==='slides')downloads?.querySelector('[data-next-slides]')?.remove();
   bindId('qRoomSave',()=>{try{
    exportBlob(new Blob([portableRoom(currentRoom())],{type:'text/html;charset=utf-8'}),safeName(p.title)+'_离线课堂.html');
    toast('用浏览器打开即可断网上课。文件含教师提示和答案，请妥善保管。');
   }catch(e){toast(e.message)}});
   bindId('qRoomOpen',()=>{try{
    const data=currentRoom(),owner=cloud.user?.id;
    const dialog=document.createElement('dialog');dialog.id='qRoom';dialog.setAttribute('aria-label','课堂授课');
    document.body.appendChild(dialog);dialog.showModal();
    mountRoom(dialog,data,text=>{
     if(owner!==cloud.user?.id||roomIdentity(currentRoom())!==roomIdentity(data))throw Error('教案或账号已变更。请导出记录后在原教案下重新载入。');
     const note='交接记录｜'+new Date().toLocaleDateString('zh-CN')+'\n'+text;
     if(p.reflection.includes(note))throw Error('这条交接记录已经写入教案。');
     const next=clone(p);next.reflection.push(note);confirmLesson(next,T().lessonBrief,'课堂检测交接');p=next;
    },String(owner||'guest'));
   }catch(e){$('qRoom')?.remove();toast(e.message)}});
  }
  if(prepTab==='preview'){
   document.querySelector('.q-room-entry').insertAdjacentHTML('afterend','<div class="q-tools">'+button('qPack','下载教学包')+action('qSimple','改为黑板授课')+action('qCompare','版本对比')+action('qHandoff','课后交接')+'</div>');
   const tools=document.querySelector('.q-tools'),bar=document.querySelector('.previewaction');
   if(bar?.querySelector('.row')){
    bar.querySelector('.row').prepend($('qPack'));
    tools.prepend(bar.querySelector('.versionnote'));
    bar.after(tools);bar.classList.add('q-output-row');
   }
   const page=document.querySelector('.lessonpage');
   if(page){
    const sections=[...page.querySelectorAll('.lessonsection')];sections.forEach((s,i)=>s.id='q-section-'+i);
    left.insertAdjacentHTML('beforeend','<details class="q-sub"><summary>教案目录</summary>'+sections.map((s,i)=>'<p><a href="#q-section-'+i+'">'+esc(s.querySelector('h3')?.textContent||'环节')+'</a></p>').join('')+'</details>');
    const wrapper=document.createElement('div');wrapper.className='q-split';page.before(wrapper);wrapper.append(page);
    const diagnostics=diagnose(p,T().brief);
    wrapper.insertAdjacentHTML('beforeend','<aside class="q-box"><h3>教学助手</h3><p>'+(diagnostics.every(x=>x.ok)?'未发现结构缺项，知识点需核实。':'有 '+diagnostics.filter(x=>!x.ok).length+' 项需核对')+'</p>'+diagnostics.filter(x=>!x.ok).map(x=>'<p>'+esc(x.detail)+'</p>').join('')+'<div class="q-actions">'+action('qInspect','查看诊断')+action('qDiscuss','问问 AI')+'</div>'+sourceBox()+'<small>教学环节可单独修改，保存后可对比版本。</small>'+p.phases.map((x,i)=>'<p><button class="btn small" data-phase-edit="'+i+'">'+esc(x.name)+'　编辑</button></p>').join('')+'</aside>');
    wrapper.querySelectorAll('[data-phase-edit]').forEach(btn=>btn.onclick=()=>{
     const i=Number(btn.dataset.phaseEdit),x=p.phases[i];
     modal(x.name,'<p>教师行动中用中文引号标出问题。检查依据以「核对｜」开头时，可在课堂上单独揭示这句话，后面只写给学生看的内容。</p>'+['教师行动','学生活动','检查依据'].map((title,j)=>'<label>'+title+'<textarea maxlength="1500" rows="3">'+esc(x[['teacher','student','check'][j]])+'</textarea></label>').join(''),'仅保存此环节',d=>{
      const next=clone(p);[...d.querySelectorAll('textarea')].forEach((a,j)=>next.phases[i][['teacher','student','check'][j]]=a.value.trim());confirmLesson(next,T().lessonBrief,'局部编辑')
     })
    });
    bindId('qInspect',()=>document.querySelector('[data-preptab="quality"]').click());
    bindId('qDiscuss',()=>document.querySelector('[data-preptab="dialogue"]').click());
   }
   bindId('qPack',showPack);bindId('qSimple',()=>adapt({network:'无网络',screen:'仅黑板'}));bindId('qCompare',compare);bindId('qHandoff',handoff);
  }
  bindId('qFixTime',fixTime);bindId('qAdjust',()=>adapt({network:'无网络',screen:'仅黑板'}));bindId('qAudit',audit);
 };
 if('serviceWorker'in navigator&&location.pathname==='/')navigator.serviceWorker.register('/sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{offlineReady=true;if($('qOffline'))$('qOffline').textContent='本机备课已可离线使用'}).catch(()=>{});
 window.addEventListener('online',()=>refreshModelStatus());
}
