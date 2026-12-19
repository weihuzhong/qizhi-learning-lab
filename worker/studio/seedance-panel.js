export function seedancePanel(host,course){
 const owner=cloud.user?.id;
 host.innerHTML=`<details class="kl"><summary>${course?'Seedance 动画 · 为当前页添加实景或绘本镜头':'我的 Seedance 镜头库'}<small>个人 API · 可选付费</small></summary>
 <div class="kl-body">
 <p>本机动画免费。Seedance 按镜头单独计费，使用 Replicate API Key，与 DeepSeek 额度分开。</p>
 <div data-k="account"></div>
 <div data-k="bindBox" hidden>
 <div class="vc-row">
 <input data-k="apiKey" placeholder="Replicate API Key（r8_ 开头）" aria-label="视频 API Key" type="password" autocomplete="new-password" spellcheck="false">
 <button type="button" class="btn" data-k="bind">验证并绑定</button></div>
 <p>使用 <a href="https://replicate.com/account/api-tokens" target="_blank" rel="noopener noreferrer">Replicate API Key ↗</a> 调用字节跳动 Seedance。由 Replicate 处理画面描述并计费。</p>
 <p>验证免费，密钥加密保存在当前账号。请勿填写 DeepSeek 密钥。</p></div>
 <div data-k="editor" hidden>
 <div class="vc-row"><label>生成规格 <select data-k="preset" aria-label="Seedance 生成规格"></select></label>
 <label>时长 <select data-k="duration"><option value="5">5 秒</option><option value="10">10 秒</option><option value="15">15 秒</option></select></label>
 <a data-k="pricing" target="_blank" rel="noopener noreferrer">查看模型价格 ↗</a></div>
 <div class="vc-row"><strong data-k="title"></strong><select aria-label="镜头风格" data-k="style"><option>温暖的儿童绘本动画</option><option>自然纪录片</option><option>立体卡通动画</option><option>水彩手绘动画</option></select>
 <button type="button" data-k="reset" class="btn">按讲稿重填</button></div>
 <textarea aria-label="发送给 Seedance 的画面描述" data-k="prompt" maxlength="4000"></textarea>
 <p>仅将上方画面描述提交给已绑定的视频服务商。请删去师生个人信息，避免让模型生成公式、文字或精确实验数据。</p>
 <div class="vc-row"><label>本课镜头上限 <input type="number" min="1" max="100" step="1" data-k="limit" value="3"></label>
 <button type="button" class="btn primary" data-k="create">核对费用并提交本页</button></div>
 <p data-k="cost"></p></div>
 <div class="vc-row"><strong>个人镜头库</strong><button type="button" data-k="list" class="btn">刷新列表</button></div>
 <p data-k="note" role="status"></p>
 <div data-k="items"></div>
 <div data-k="watch" hidden><video controls playsinline></video><a class="btn" download>下载原片</a></div>
 <p>打开面板时自动查询排队任务。关闭后服务商会继续处理，请及时回来查询并保存到个人镜头库。Replicate 的临时文件通常只保留 1 小时。删除或解绑不会退款。</p>
 </div></details><div data-k="used" hidden></div>`;
 const el=k=>host.querySelector('[data-k="'+k+'"]'),panel=host.querySelector('details');
 const watch=el('watch'),preview=watch.querySelector('video'),download=watch.querySelector('a');
 const note=el('note'),prompts=[],chosen=course?.chosen||{};
 let items=[],state={},page=0,lesson='',busy=false,objectURL,timer,initialized=false;
 const valid=()=>host.isConnected&&owner===cloud.user?.id;
 const current=()=>items.filter(x=>x.lesson===lesson);
 const count=()=>current().filter(x=>x.state!=='failed').length;
 const preset=()=>state.presets?.find(x=>x.id===el('preset').value);
 const duration=()=>Number(el('duration').value);
 const modelName=m=>m==='seedance-2.0-fast'?'Seedance 2.0 Fast':'Seedance 2.0';
 const spec=()=>modelName(preset().model)+' · '+preset().resolution+' · '+duration()+' 秒';
 const price=()=>'$'+(duration()*preset().rate/100).toFixed(2);
 async function apiCall(op,data={},signal){
  if(!owner||!valid())throw Error('请先登录启知未来，再打开镜头库。');
  const response=await fetch('/api/cloud/seedance/'+op,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({owner,...data}),signal});
  if(!valid())throw Error('账号已变化，请重新打开。');
  if(op==='file'&&response.ok)return response.blob();
  const json=await response.json().catch(()=>null);
  if(!response.ok||!json)throw Error(json?.error||'网络异常，请刷新任务列表。');
  return json;
 }
 function stopVideo(){
  if(objectURL){preview.pause();preview.removeAttribute('src');preview.load();download.removeAttribute('href');URL.revokeObjectURL(objectURL);objectURL=null}
  watch.hidden=true;
 }
 function button(parent,text,fn){
  const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=text;b.onclick=()=>run(fn);parent.append(b);
 }
 function schedule(){
  clearTimeout(timer);
  if(valid()&&panel.open&&state.bound&&items.some(j=>j.state==='pending')){
   timer=setTimeout(()=>run(async()=>{
    const jobs=items.filter(j=>j.state==='pending');
    if(jobs.length){const job=jobs[0];items.splice(items.indexOf(job),1);items.push(job);await poll(job)}
   }),15000);
  }
 }
 async function run(fn){
  if(busy||!valid())return;
  busy=true;note.textContent='正在处理…';clearTimeout(timer);
  panel.setAttribute('aria-busy','true');
  try{await fn();if(note.textContent==='正在处理…')note.textContent=''}
  catch(e){note.textContent=e.message}
  finally{busy=false;panel.removeAttribute('aria-busy');schedule()}
 }
 function costs(){
  if(!preset())return;
  const limit=Number(el('limit').value);
  el('pricing').href='https://replicate.com/bytedance/'+preset().model;
  el('cost').textContent=spec()+' · 16:9 无声。参考价 '+price()+' / 条。按当前规格生成 '+limit+' 条约 $'+(limit*preset().rate*duration()/100).toFixed(2)+'。本课库内已有 '+count()+' 条，删除会释放名额。以 Replicate 账单为准。讲稿较短时导出会截短镜头，仍按生成时长计费。';
 }
 function update(){
  el('title').textContent='第 '+(page+1)+' 页画面描述';
  el('prompt').value=prompts[page]??'';
  const used=Object.keys(chosen);
  el('used').hidden=!used.length;
  el('used').textContent='已选镜头用于第 '+used.map(n=>+n+1).join('、')+' 页，每页开场播放所选片段，随后接本机动画。短讲稿会截短镜头，仅动画微课模式生效。';
  costs();
  const list=el('items');list.replaceChildren();
  if(!items.length)list.textContent='暂无镜头';
  const ordered=course?[...current(),...items.filter(x=>x.lesson!==lesson)]:items;
  for(const job of ordered){
   const row=document.createElement('div');row.className='vc-row';
   const label=document.createElement('span');label.textContent=(job.model?modelName(job.model)+' · '+job.resolution+' · '+job.duration+' 秒':'历史镜头')+' · '+job.title+' · 第 '+(job.page+1)+' 页 · '+new Date(job.created).toLocaleString('zh-CN')+' · '+({pending:'等待结果',saved:'已保存',failed:'失败',unknown:'提交结果未知，请先到 Replicate 核对'})[job.state];
   row.append(label);
   if(job.state==='pending'){
    const task=document.createElement('small');task.textContent='查询编号 '+(job.providerId||job.id);row.append(task);
    button(row,'查询并保存',()=>poll(job));
   }
   if(job.state==='saved'){
    button(row,'预览',async()=>{
     const blob=await apiCall('file',{id:job.id});stopVideo();
     objectURL=URL.createObjectURL(blob);preview.src=download.href=objectURL;
     download.download=job.title+'-镜头'+(job.page+1)+'.mp4';watch.hidden=false;watch.scrollIntoView({block:'nearest'});
    });
    if(course)button(row,chosen[page]===job.id?'取消选用':'用于当前页',()=>{
     if(chosen[page]===job.id)delete chosen[page];else chosen[page]=job.id;
     update();
    });
   }
   if(job.state!=='pending')button(row,'删除',async()=>{
    if(!confirm(job.state==='unknown'?'请先核对 Replicate 账单。删除记录不会取消任务或退款，确认删除？':'永久删除此镜头记录和已保存的原片？'))return;
    await apiCall('remove',{id:job.id});stopVideo();
    for(const n in chosen)if(chosen[n]===job.id)delete chosen[n];
    await listJobs();
   });
   list.append(row);
  }
 }
 async function listJobs(){
  state=await apiCall('list');items=state.items;
  const account=el('account');account.replaceChildren();
  const usable=state.bound&&state.region==='replicate';
  el('bindBox').hidden=usable;
  el('editor').hidden=!course||!usable;
  const selected=el('preset').value;
  el('preset').replaceChildren();
  for(const option of state.presets)el('preset').add(new Option(modelName(option.model)+' · '+option.resolution,option.id));
  if(state.presets.some(p=>p.id===selected))el('preset').value=selected;
  if(state.bound){
   account.textContent=usable?'已绑定 · Replicate　':'旧账号仅可查询原有任务，生成新镜头请绑定 Replicate。　';
   button(account,'解除绑定',async()=>{
    if(confirm('解除视频密钥绑定？已提交的任务会继续处理，重新绑定原账号后可查询。')){await apiCall('unbind');await listJobs()}
   });
  }
  initialized=true;update();
 }
 async function poll(job){
  const result=await apiCall('poll',{id:job.id});
  items=items.filter(j=>j.id!==job.id);items.push(result);update();
  note.textContent=result.state==='saved'?'已保存到个人镜头库。请预览后选择使用。':result.state==='failed'?'任务失败，请在对应服务商控制台核对。':'服务商正在处理，稍后自动查询。';
 }
 el('list').onclick=()=>run(listJobs);
 el('preset').onchange=el('duration').onchange=costs;
 el('bind').onclick=()=>run(async()=>{
  const apiKey=el('apiKey').value.trim();
  el('apiKey').value='';
  await apiCall('bind',{apiKey});await listJobs();
 });
 function populate(){
  if(!course)return;
  prompts[page]=[el('style').value+'。面向学生的原创科普短片，单个连贯镜头，主体清晰，动作自然。','课题《'+course.title+'》',course.scripts[page],'仅用画面展示，避免文字、标志、字幕和真人肖像。'].join('\n').slice(0,4000);
  el('prompt').value=prompts[page];
 }
 el('reset').onclick=populate;el('style').onchange=populate;
 el('limit').oninput=costs;
 el('prompt').oninput=()=>{prompts[page]=el('prompt').value};
 el('create').onclick=()=>run(async()=>{
  const prompt=el('prompt').value.trim(),limit=Number(el('limit').value);
  if(!prompt||!el('limit').checkValidity()||!limit)throw Error('请填写镜头说明和 1 到 100 的数量上限。');
  if(current().some(j=>j.page===page&&j.state==='pending'))throw Error('本页已有任务，请先查询结果。');
  if(count()>=limit)throw Error('已达到本课镜头数量上限。');
  if(!confirm('将本页画面描述提交至 Replicate，生成 '+spec()+' 无声镜头。参考价 '+price()+'，实际按该服务商账单扣费，提交后不能撤销。确认付费生成第 '+(page+1)+' 页镜头？'))return;
  try{
   await apiCall('create',{prompt,lesson,title:course.title.slice(0,120),page,version:state.version,limit,id:crypto.randomUUID(),price:preset().rate*duration(),duration:duration(),preset:preset().id,confirm:['replicate',preset().model,preset().resolution,duration(),'off'].join(':')});
   note.textContent='已提交，等待服务商处理。';
  }finally{await listJobs()}
 });
 panel.ontoggle=()=>{
  if(!panel.open){el('apiKey').value='';stopVideo();clearTimeout(timer);return}
  if(!owner){note.textContent='请先登录启知未来，再使用个人镜头库。';el('list').hidden=true;return}
  run(async()=>{
   if(course){
    const data=new TextEncoder().encode(course.key);
    lesson=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
    if(prompts[page]==null)populate();
   }
   await listJobs();
  });
 };
 return {
  show(n){page=n;if(initialized&&prompts[n]==null)populate();update()},
  clip:n=>chosen[n],
  load:(id,signal)=>apiCall('file',{id},signal),
  close(){stopVideo();clearTimeout(timer)}
 };
}
