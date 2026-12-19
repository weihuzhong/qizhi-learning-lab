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
  const check=['explain','area43','area54','cycle','vibrate'].includes(pages[i].art);
  if(explanation&&!check&&!text.includes(explanation))lines.unshift(explanation);
  if(/[？?]$/.test(title)&&!text.includes(title))lines.unshift(title);
  if(!check&&notes&&pages[i].art&&notes.includes('观察依据　')){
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
  const key=JSON.stringify([cloud.user?.id,lesson,pages]);
  if(draft?.key!==key)draft={key,chosen:{},scripts:classroomScript(lesson,pages),plans:pages.map(()=>({kind:"auto"}))};
  const scripts=draft.scripts;
  let index=0,url,job;
  const dialog=document.createElement('dialog');dialog.className='vc';dialog.setAttribute('aria-label','虚拟课堂');
  dialog.innerHTML=`<div class="vc-row"><h2>虚拟课堂</h2><button class="btn" id="vcClose">关闭</button></div>
   <p>先看无声分镜，再生成带配音的微课。可用 AI 根据教案设计情境、动作和讲稿。请核对画面与知识点。</p>
   <fieldset><div class="vc-row vc-mode"><label>视频形式 <select id="vcMode"><option value="film">动画微课</option><option value="slides">课件讲解</option></select></label>
   <label id="vcKindWrap">本页画面 <select id="vcKind"></select></label><button class="btn" id="vcPlay">暂停预览</button></div>
   <div class="vc-grid"><div><canvas id="vcFilm" width="960" height="540" aria-label="动画分镜预览"></canvas><div id="vcMini" class="q-mini" hidden></div>
   <input aria-label="拖动预览本页分镜" type="range" id="vcSeek" min="0" max="1000" value="0">
   <div class="vc-row"><button id="vcPrev" class="btn">上一页</button><span id="vcPage"></span><button id="vcNext" class="btn">下一页</button></div></div>
   <div><label for="vcText" id="vcTitle"></label><textarea id="vcText" maxlength="800"></textarea>
   <div class="vc-row"><button class="btn" id="vcAi">AI 设计本页</button>
   <label>语速 <select id="vcSpeed"><option value=".85">舒缓</option><option value="1" selected>自然</option><option value="1.15">稍快</option></select></label></div></div></div>
   <div id="vcSeedance"></div>
   <button class="btn" id="vcAiAll">AI 设计整课动画与讲稿</button> <small>AI 编写会使用已绑定的模型额度</small><p>普通话配音 · 同步字幕 · 1080p MP4 · 问句自动停顿<br>动画为示意演示，未匹配的内容会用角色对话呈现。公式、外语建议改成中文读音。<br>本机合成不扣额度，首次约需下载 65 MB。建议使用电脑 Chrome 或 Edge，整课可能需数分钟，请保持页面打开。</p>
   <div class="vc-row"><button class="btn" id="vcOne">试制本页</button><button class="btn primary" id="vcAll">生成整课视频</button></div></fieldset>
   <div id="vcBusy" hidden><progress></progress> <button id="vcStop" class="btn">取消</button></div>
   <p role="status" id="vcStatus"></p>
   <div hidden id="vcResult"><video controls playsinline></video><a class="btn primary">下载 MP4</a></div>`;
  document.body.append(dialog);
  const field=dialog.querySelector('fieldset'),video=dialog.querySelector('video'),link=dialog.querySelector('a'),bar=dialog.querySelector('progress');
  const status=$('vcStatus'),input=$('vcText'),busy=$('vcBusy'),result=$('vcResult');
  const mode=$('vcMode'),canvas=$('vcFilm'),kind=$('vcKind'),play=$('vcPlay'),wrap=$('vcKindWrap');
  const seek=$('vcSeek');
  const seedance=seedancePanel($('vcSeedance'),{key:JSON.stringify([lesson.title,lesson.phases]),title:lesson.title,scripts,chosen:draft.chosen});
  const context=canvas.getContext('2d'),plans=draft.plans;
  let film,raf,start=0,paused=false,pausedAt=0,plan=[],lastFrame=0;
  const entry=(text,i)=>({text,index:i,title:pages[i].title,body:pages[i].body,topic:lesson.title,scene:plans[i]});
  function tick(now){
   if(!dialog.open||paused||job||mode.value!=='film'||!plan.length)return;
   raf=requestAnimationFrame(tick);
   if(now-lastFrame<40)return;
   lastFrame=now;
   const elapsed=Math.max(0,now-start)/1000,at=elapsed/3.8,j=Math.floor(at)%plan.length;
   seek.value=(j+at%1)/plan.length*1000;
   film.frame(context,plan[j],at%1,elapsed,at%1<.82);
  }
  function refresh(){
   cancelAnimationFrame(raf);
   const on=mode.value==='film';
   $('vcSeedance').hidden=!on;
   canvas.hidden=wrap.hidden=play.hidden=seek.hidden=!on;$('vcMini').hidden=on;
   $('vcAiAll').textContent=on?'AI 设计整课动画与讲稿':'AI 编写整课讲稿';
   if(!film||!on)return;
   for(const option of kind.options)if(option.value==='sketch')option.hidden=!plans[index].paths?.length;
   kind.value=plans[index].kind;
   seek.value=paused?650:0;
   plan=film.shots(entry(input.value,index));
   start=performance.now();pausedAt=start;
   if(plan.length){const at=paused ? .65*plan.length : .02;film.frame(context,plan[Math.floor(at)],at%1,at*3.8)}
   else context.clearRect(0,0,canvas.width,canvas.height);
   raf=requestAnimationFrame(tick);
  }
  seek.oninput=()=>{
   if(!plan.length)return;
   paused=true;play.textContent='播放预览';cancelAnimationFrame(raf);
   const at=Math.min(.99999,seek.value/1000)*plan.length;
   pausedAt=performance.now();start=pausedAt-at*3800;
   film.frame(context,plan[Math.floor(at)],at%1,at*3.8,at%1<.82);
  };
  play.onclick=()=>{
   paused=!paused;play.textContent=paused?'播放预览':'暂停预览';
   if(paused)pausedAt=performance.now();
   else{start+=performance.now()-pausedAt;raf=requestAnimationFrame(tick)}
  };
  kind.onchange=()=>{plans[index]={...plans[index],kind:kind.value};refresh()};
  mode.onchange=refresh;
  const readyFilm=import('/vendor/voice/film.js').then(m=>{
   if(!dialog.open)return;
   film=m;
   for(const [id,name] of Object.entries(m.kinds))kind.add(new Option(name,id));
   refresh();
  }).catch(()=>{if(dialog.open){mode.value='slides';refresh();status.textContent='动画模块加载失败，请刷新后重试。'}});
  function show(n){
   index=n;seedance.show(n);paint($('vcMini'),scenes[n]);
   $('vcTitle').textContent='讲稿 · '+pages[n].title;
   $('vcPage').textContent=(n+1)+' / '+pages.length;
   $('vcPrev').disabled=!n;$('vcNext').disabled=n===pages.length-1;
   input.value=scripts[n];refresh();
  }
  input.oninput=()=>{scripts[index]=input.value;refresh()};
  $('vcPrev').onclick=()=>show(index-1);$('vcNext').onclick=()=>show(index+1);
  async function direct(all){
   field.disabled=true;
   const old=plans.slice(),prior=scripts.slice(),next=[];
   const first=all?0:index,end=all?pages.length:index+1;
   try{
    await readyFilm;
    if(!dialog.open)return;
    if(!film)throw Error('动画模块未就绪');
    const prompt='为待讲的每一页创作原创儿童科普动画，严禁照搬现成作品、知名角色或真人形象，按页序输出严格 JSON 对象 {"scenes":[...]}，数组每项 {"kind":"story","focus":"短问题","text":"讲稿","actors":[["苹果",20,10,50,75,55,"苹果","#f97956",0]]}。每页一个镜头，40至80字口语，专用场景必须与讲稿具体对象完全相符，不合适就用图解或情境。用生活中的小困惑开场，先预测再演示、解释和迁移。讲稿紧扣本页和教案，不照念投影，不编造数据，保留安全提醒。画面只描述可实际绘制的动作。可用 kind 为 '+JSON.stringify(film.kinds)+'。strip 只用于纸带真分数，讲稿写出具体分数如 1/3；tank 仅演示木块和石块或泥团与泥船；其他专用场景按名称匹配。涉及几何、物理、结构、路线、因果过程的课程优先用 sketch 自由绘制动态图解，增加 paths 数组，至多8个图元。每个图元为 [类型,坐标数组,颜色,末端标注,延时比例,水平位移,垂直位移]。类型只可选线、面、箭头、点，坐标数组为平铺的[x1,y1,x2,y2,...]，每个数0到100，左上为原点，画板宽高比20比9。面至少三点，线或箭头至少两点，点仅一对坐标。颜色写6位十六进制带井号。位移为0则逐笔画出。延时0到0.7，末端标注不超过6字。用坐标确保比例、方向和结论正确，避免标注相互遮挡。示例 {"kind":"sketch","text":"水沿斜坡流下。","focus":"水往哪儿流","paths":[["线",[10,20,85,88],"#315470","",0,0,0],["点",[12,17],"#1A99EB","水滴",0.35,68,62]]}。其他课程用 story 为每页设计不同动作，actors 数组中每项为 [物件,起点横坐标,起点纵坐标,终点横坐标,终点纵坐标,半径像素,简短标注,颜色,延时比例]。坐标范围0到100，左上为原点，舞台宽670高320像素，半径20到85，延时0到0.7。线和箭头从起点画到终点。最多6项，物件只可用 '+film.props.join('、')+'。可组合几何形状和标注解释抽象概念。不要用无关物件。read 可用于关键句。专用场景的actors为空数组。只返回 JSON。';
    for(let n=first;n<end;n+=3){
     status.textContent='正在编排第 '+(n+1)+' 至 '+Math.min(n+3,end)+' 页动画…';
     const batch=pages.slice(n,Math.min(n+3,end)).map(({title,body,notes},j)=>({页:n+j+1,title,body,notes:notes?.slice(0,700),讲稿:prior[n+j]}));
     const response=await api('chat',{mode:'animation',context:JSON.stringify({课题:lesson.title,目标:lesson.objectives,重点:lesson.keypoints,教案:lesson.phases?.slice(0,12).map(p=>[p.name,p.teacher?.slice(0,180),p.student?.slice(0,100)]),目录:pages.map(p=>p.title),上页:next.at(-1)?.text,待讲:batch}),messages:[{role:'user',content:prompt}]});
     if(!dialog.open)return;
     const result=JSON.parse(response.answer.trim().replace(/^```(?:json)?|```$/gi,''));
     const data=result?.scenes;
     if(!Array.isArray(data)||data.length!==batch.length)throw Error('分镜页数不匹配');
     next.push(...data.map(film.validateShot));
    }
    next.forEach((scene,j)=>{plans[first+j]=scene;scripts[first+j]=scene.text});
    show(first);status.textContent='动画和讲稿已更新，请逐页预览。';
    const undo=document.createElement('button');undo.className='btn';undo.textContent='恢复原稿与分镜';
    undo.onclick=()=>{for(let n=first;n<end;n++){scripts[n]=prior[n];plans[n]=old[n]}show(first);status.textContent='已恢复'};
    status.append(undo);
   }catch(e){status.textContent='已保留原稿。'+(e instanceof SyntaxError?'分镜格式异常，请重试。':e.message)}
   finally{field.disabled=false}
  }
  $('vcAiAll').onclick=async()=>{
   if(mode.value==='film')return direct(true);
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
   if(mode.value==='film')return direct(false);
   field.disabled=true;status.textContent='正在结合教案撰写本页讲解…';
   try{
    const p=pages[index];
    const response=await api('chat',{mode:'prep',context:JSON.stringify({课题:lesson.title,教学目标:lesson.objectives,当前页:p,讲稿:scripts[index]}),messages:[{role:'user',content:'根据提供的教案和本页课件撰写一段直接对学生说的普通话讲解。用具体证据讲清知识点或操作的原因，衔接提问，保留安全提醒。以当前页为准，不能编造事实或未展示的图片。不说教师指令、时间安排或页码。仅输出60至120字口语正文，公式写成读音。'}]});
    if(!dialog.open)return;
    const value=response.answer?.trim();
    if(!value||value.length>800)throw Error('未得到合适的讲稿，请重试。');
    const old=input.value;
    input.value=scripts[index]=value;refresh();status.textContent='已改写，请核对知识点和读音。';
    const undo=document.createElement('button');undo.className='btn';undo.textContent='撤销改写';
    const n=index;
    undo.onclick=()=>{scripts[n]=old;show(n);status.textContent='已恢复原稿'};status.append(undo);
   }catch(e){status.textContent=e.message}finally{field.disabled=false}
  };
  async function make(single){
   const entries=scripts.map(entry).filter(p=>!single||p.index===index);
   const empty=entries.find(p=>!p.text.trim());
   if(empty){show(empty.index);status.textContent='请填写本页讲稿。';return}
   field.disabled=true;busy.hidden=false;bar.removeAttribute('value');video.pause();
   const animated=mode.value==='film';
   job=new AbortController();const signal=job.signal;
   status.textContent='正在准备视频编码器…';
   try{
    const {generate}=await import('/vendor/voice/video.js');
    signal.throwIfAborted();
    if(animated)for(const p of entries)p.clip=seedance.clip(p.index);
    const blob=await generate({animated,pages:entries,loadClip:seedance.load,speed:Number($('vcSpeed').value),signal,raster:n=>rasterSlide(scenes[n],paint,n),
     progress:(done,total,n,text)=>{
      bar.max=total;bar.value=done;
      if(animated&&film&&Number.isInteger(n)){
       const current=film.shots(entry(scripts[n],n)).find(s=>s.line===text);
       if(current)film.frame(context,current,.75,done,false);
      }
      status.textContent=done===total?'正在封装 MP4…':'正在合成第 '+(n+1)+' 页 · 第 '+(done+1)+' / '+total+' 句　'+text;
     }});
    if(url)URL.revokeObjectURL(url);
    url=URL.createObjectURL(blob);video.src=link.href=url;
    link.download=lesson.title+(animated?'-动画微课':'-虚拟课堂')+(single?'-第'+(index+1)+'页':'')+'.mp4';
    result.hidden=false;status.textContent=link.download+' 已生成，请在关闭前下载。';
    result.scrollIntoView({block:'nearest'});
   }catch(e){status.textContent=signal.aborted?'已取消，讲稿已保留。':'制作失败。'+e.message}
   finally{job=null;field.disabled=false;busy.hidden=true;if(dialog.open)refresh()}
  }
  $('vcStop').onclick=()=>job?.abort();$('vcClose').onclick=()=>dialog.close();
  $('vcOne').onclick=()=>make(true);$('vcAll').onclick=()=>make(false);
  dialog.onclose=()=>{seedance.close();cancelAnimationFrame(raf);job?.abort();video.pause();if(url)URL.revokeObjectURL(url);dialog.remove()};
  dialog.showModal();show(0);
 }
 return ()=>{
  if(active==='templates'&&location.protocol!=='file:'){
   const root=document.querySelector('.q-resources h1');
   if(root){const host=document.createElement('div');root.after(host);seedancePanel(host)}
  }
  if(location.protocol==='file:'||active!=='prep'||!['slides','preview'].includes(prepTab)||!lessonForBrief()||generating)return;
  document.querySelector('.preptabs')?.insertAdjacentHTML('afterend','<div class="vc-entry"><strong>虚拟课堂</strong><span>把教案变成有情境、有演示的动画微课</span><button id="vcOpen" class="btn primary">制作视频</button></div>');
  bindId('vcOpen',open);
 };
}
