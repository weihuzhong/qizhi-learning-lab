export function classroomScript(lesson,pages){
 const sentence=s=>s.trim().replace(/([^。？！?!])$/,'$1。');
 return pages.map(({title,body,layout,notes,shortened},i)=>{
  const text=shortened&&body.endsWith('…')&&notes?.includes('完整内容　')?notes.split('完整内容　').pop().split('\n').slice(1).join('\n'):body;
  const lines=text.split('\n').filter(Boolean).map(x=>sentence(x.replace(/_{2,}/g,'空格').replace(/^学生(?:能够|能|需要)?/,'我们来')));
  if(!i&&layout==='封面'){
   const intro=/分钟$/.test(body)?lesson.objectives?.[0]?.replace(/^(?:学生)?(?:能够|能|可以)/,'我们来'):text;
   return '同学们好，今天我们一起学习'+sentence(title)+(intro&&intro!==title?'\n'+sentence(intro):'');
  }
  const phase=lesson.phases?.find(x=>x.name===title);
  const explanation=phase?.teacher?.match(/[“「]([^”」]{4,90}[。！？])[”」]/)?.[1];
  if(explanation&&!text.includes(explanation))lines.unshift(explanation);
  if(/[？?]$/.test(title)&&!text.includes(title))lines.unshift(title);
  if(notes&&pages[i].art&&notes.includes('观察依据　')){
   const facts=notes.split('\n')[1]?.split(/(?<=[。！？])/).filter(x=>/表示|记录|等于|相等|越多|大于|不能只看|可能排开|没有平均分/.test(x)&&!/^请|学生|示范|追问/.test(x))||[];
   for(const fact of facts)if(!text.includes(fact))lines.push(fact);
  }
  if(i===pages.length-1&&layout==='提问')lines.unshift('最后，请你独立试一试。');
  return lines.join('\n')||sentence(title);
 });
}

export function createClassroom(snapshot,paint){
 let draft;
 function open(){
  const {lesson,pages,scenes}=snapshot();
  const key=JSON.stringify([lesson,pages]);
  if(draft?.key!==key)draft={key,scripts:classroomScript(lesson,pages)};
  const scripts=draft.scripts;
  let index=0,url,job;
  const dialog=document.createElement('dialog');dialog.className='vc';dialog.setAttribute('aria-label','虚拟课堂');
  dialog.innerHTML=`<div class="vc-row"><h2>虚拟课堂</h2><button class="btn" id="vcClose">关闭</button></div>
   <p>根据当前课件逐页讲授。请先核对讲稿，公式和外语建议写成中文读音。问句后会自动留出思考时间。</p>
   <fieldset><div class="vc-grid"><div><div id="vcMini" class="q-mini"></div>
   <div class="vc-row"><button id="vcPrev" class="btn">上一页</button><span id="vcPage"></span><button id="vcNext" class="btn">下一页</button></div></div>
   <div><label for="vcText" id="vcTitle"></label><textarea id="vcText" maxlength="800"></textarea>
   <div class="vc-row"><button class="btn" id="vcAi">AI 讲解本页</button>
   <label>语速 <select id="vcSpeed"><option value=".85">舒缓</option><option value="1" selected>自然</option><option value="1.15">稍快</option></select></label></div></div></div>
   <button class="btn" id="vcAiAll">AI 编写整课讲稿</button> <small>AI 编写会使用已绑定的模型额度</small><p>普通话配音 · 同步字幕 · 1080p MP4<br>本机合成不扣额度，首次约需下载 65 MB。建议使用电脑 Chrome 或 Edge，整课可能需数分钟，请保持页面打开。</p>
   <div class="vc-row"><button class="btn" id="vcOne">试制本页</button><button class="btn primary" id="vcAll">生成整课视频</button></div></fieldset>
   <div id="vcBusy" hidden><progress></progress> <button id="vcStop" class="btn">取消</button></div>
   <p role="status" id="vcStatus"></p>
   <div hidden id="vcResult"><video controls playsinline></video><a class="btn primary">下载 MP4</a></div>`;
  document.body.append(dialog);
  const field=dialog.querySelector('fieldset'),video=dialog.querySelector('video'),link=dialog.querySelector('a'),bar=dialog.querySelector('progress');
  const status=$('vcStatus'),input=$('vcText'),busy=$('vcBusy'),result=$('vcResult');
  function show(n){
   index=n;paint($('vcMini'),scenes[n]);
   $('vcTitle').textContent='讲稿 · '+pages[n].title;
   $('vcPage').textContent=(n+1)+' / '+pages.length;
   $('vcPrev').disabled=!n;$('vcNext').disabled=n===pages.length-1;
   input.value=scripts[n];
  }
  input.oninput=()=>{scripts[index]=input.value};
  $('vcPrev').onclick=()=>show(index-1);$('vcNext').onclick=()=>show(index+1);
  $('vcAiAll').onclick=async()=>{
   field.disabled=true;
   const before=scripts.slice(),next=[];
   try{
    for(let start=0;start<pages.length;start+=6){
     status.textContent='正在编写第 '+(start+1)+' 至 '+Math.min(start+6,pages.length)+' 页讲稿…';
     const batch=pages.slice(start,start+6).map(({title,body,notes},i)=>({页:start+i+1,title,body,notes:notes?.slice(0,650),讲稿:before[start+i]}));
     const response=await api('chat',{mode:'prep',context:JSON.stringify({课题:lesson.title,目标:lesson.objectives,重点:lesson.keypoints,目录:pages.map(p=>p.title),上页:next.at(-1),待讲:batch}),messages:[{role:'user',content:'只为待讲的每一页写一段对学生说的普通话讲稿，按页码顺序返回纯JSON字符串数组，每页一项。每项40至90字，不写页码、教学指令和时长。以课件正文为准，结合教案备注，讲解原理和因果，给问题留思考机会，保留安全提醒。不得编造数据或未展示的画面。公式写成中文读音。'}]});
     if(!dialog.open)return;
     const items=JSON.parse(response.answer.trim().replace(/^```(?:json)?|```$/gi,''));
     if(!Array.isArray(items)||items.length!==batch.length||items.some(x=>typeof x!=='string'||!x.trim()||x.length>800))throw Error('页数或内容不匹配');
     next.push(...items);
    }
    scripts.splice(0,scripts.length,...next);show(index);
    status.textContent='已生成整课讲稿，请逐页核对。';
    const undo=document.createElement('button');undo.className='btn';undo.textContent='恢复全部原稿';
    undo.onclick=()=>{scripts.splice(0,scripts.length,...before);show(index);status.textContent='已恢复'};status.append(undo);
   }catch(e){status.textContent='整课讲稿未替换。'+(e instanceof SyntaxError?'模型格式有误，请重试。':e.message)}
   finally{field.disabled=false}
  };
  $('vcAi').onclick=async()=>{
   field.disabled=true;status.textContent='正在结合教案撰写本页讲解…';
   try{
    const p=pages[index];
    const response=await api('chat',{mode:'prep',context:JSON.stringify({课题:lesson.title,教学目标:lesson.objectives,当前页:p,讲稿:scripts[index]}),messages:[{role:'user',content:'根据提供的教案和本页课件撰写一段直接对学生说的普通话讲解。用具体证据讲清知识点或操作的原因，衔接提问，保留安全提醒。以当前页为准，不能编造事实或未展示的图片。不说教师指令、时间安排或页码。仅输出60至120字口语正文，公式写成读音。'}]});
    if(!dialog.open)return;
    const value=response.answer?.trim();
    if(!value||value.length>800)throw Error('未得到合适的讲稿，请重试。');
    const old=input.value;
    input.value=scripts[index]=value;status.textContent='已改写，请核对知识点和读音。';
    const undo=document.createElement('button');undo.className='btn';undo.textContent='撤销改写';
    const n=index;
    undo.onclick=()=>{scripts[n]=old;show(n);status.textContent='已恢复原稿'};status.append(undo);
   }catch(e){status.textContent=e.message}finally{field.disabled=false}
  };
  async function make(single){
   const entries=scripts.map((text,index)=>({text,index})).filter(p=>!single||p.index===index);
   const empty=entries.find(p=>!p.text.trim());
   if(empty){show(empty.index);status.textContent='请填写本页讲稿。';return}
   field.disabled=true;busy.hidden=false;bar.removeAttribute('value');video.pause();
   job=new AbortController();const signal=job.signal;
   status.textContent='正在准备视频编码器…';
   try{
    const {generate}=await import('/vendor/voice/video.js');
    signal.throwIfAborted();
    const blob=await generate({pages:entries,speed:Number($('vcSpeed').value),signal,raster:n=>rasterSlide(scenes[n],paint,n),
     progress:(done,total,n,text)=>{
      bar.max=total;bar.value=done;
      status.textContent=done===total?'正在封装 MP4…':'正在合成第 '+(n+1)+' 页 · 第 '+(done+1)+' / '+total+' 句　'+text;
     }});
    if(url)URL.revokeObjectURL(url);
    url=URL.createObjectURL(blob);video.src=link.href=url;
    link.download=lesson.title+'-虚拟课堂'+(single?'-第'+(index+1)+'页':'')+'.mp4';
    result.hidden=false;status.textContent=link.download+' 已生成，请在关闭前下载。';
    result.scrollIntoView({block:'nearest'});
   }catch(e){status.textContent=signal.aborted?'已取消，讲稿已保留。':'制作失败。'+e.message}
   finally{job=null;field.disabled=false;busy.hidden=true}
  }
  $('vcStop').onclick=()=>job?.abort();$('vcClose').onclick=()=>dialog.close();
  $('vcOne').onclick=()=>make(true);$('vcAll').onclick=()=>make(false);
  dialog.onclose=()=>{job?.abort();video.pause();if(url)URL.revokeObjectURL(url);dialog.remove()};
  dialog.showModal();show(0);
 }
 return ()=>{
  if(location.protocol==='file:'||active!=='prep'||!['slides','preview'].includes(prepTab)||!lessonForBrief()||generating)return;
  document.querySelector('.preptabs')?.insertAdjacentHTML('afterend','<div class="vc-entry"><strong>虚拟课堂</strong><span>将本课制作成带讲解和字幕的视频</span><button id="vcOpen" class="btn primary">制作视频</button></div>');
  bindId('vcOpen',open);
 };
}
