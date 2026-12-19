import {readPhase,readSupport,courseGaps} from './course.js';
import {classroomSequence} from './classroom-scenes.js';

// Deliberately omit the account, raw references, student details, history and class notes
// from offline copies. A saved room always starts on the student side.
export function roomData(lesson,b){
 const special=classroomSequence(lesson,b);
 const steps=lesson.phases.map((x,i)=>{
  const {question,task,answer}=readPhase(x),slide=special?.[i+2];
  const student=slide?.body||task;
  const title=slide?.title||question||x.name;
  const info=title+' '+student+' '+answer;
  const tool=/尺端|轻拨|尺的声音/.test(info)?'ruler':
   /方格|每行 \d 格/.test(info)&&!/平方分米/.test(info)?'grid':
   /^(half|equal|unequal|quarter|third|thirds)$/.test(slide?.art||'')||/纸带/.test(info)&&/平均分|分之|等分/.test(info)?'fraction':'';
  return {name:x.name,minutes:x.minutes,title,student,teacher:x.teacher,check:x.check.replace(/^核对[｜|]/,''),answer,tool};
 });
 const support=readSupport(lesson);
 const exit=steps.findLastIndex(x=>/出口题|独立迁移|独立作答|独立开口|独立举证/.test(x.name));
 return {title:lesson.title,grade:b.grade,subject:b.subject,steps,exit:exit<0?steps.length-1:exit,
  goals:lesson.objectives,prep:lesson.preparation,gaps:courseGaps(lesson),support};
}

// Restore only four integers and an enumerated difficulty, never trust an imported
// paragraph, activity, markup, diagnosis, ratio or recommendation.
export function roomCounts(value){
 const num=x=>typeof x==='number'&&Number.isInteger(x)&&x>=0&&x<=9999;
 if(!value||!num(value.total)||!value.total||!num(value.ok)||value.ok>value.total)throw Error('请填实际作答人数和达标人数，达标人数不能超过作答人数。');
 const {total,ok}=value;
 const again=value.again??null,pass=value.pass??null;
 if((again!==null||pass!==null)&&(!num(again)||again<1||again>total||!num(pass)||pass>again))throw Error('请核对复测人数和达标人数。复测只统计首轮作答者，未复测时两项都留空。');
 if(!Number.isInteger(value.reason)||value.reason<0||value.reason>3)throw Error('请选择本次观察到的情况。');
 return {total,ok,again,pass,reason:value.reason};
}
export function roomDecision(data,value){
 const r=roomCounts(value);
 const {total,ok,again,pass,reason}=r;
 const goal=data.steps[data.exit],s=data.support;
 const responses=[
  ['尚未定位',s.repair||'请两名同学分别说出判断和理由，对照本环节依据找出分歧。'],
  ['概念混淆',s.repair||'把容易混淆的两个说法并列，只改变一个条件，指出判断在哪里发生了变化。'],
  ['理由不足','把一份回答分为“结论”和“依据”。遮住结论，请同桌只根据证据补出结论，再用题干逐项核实。'],
  ['读题或表达困难','把问题分成“已知”和“要回答”。允许先画图或指认，再用一句话复述，最后独立作答。']
 ];
 const [issue,action]=responses[reason];
 const plan=(n,k)=>k===n?'换一个情境，独立迁移':2*k<=n?'全班再讲一次':'让需要帮助的同学结对重试';
 const next=again===null?plan(total,ok):plan(again,pass);
 const rate=(n,k)=>k+' / '+n+' 人达标（'+Math.round(k/n*100)+'%）';
 const first=rate(total,ok),second=again===null?'未记录':rate(again,pass);
 const repair=total===ok?'撤掉提示，请学生自己改变一个条件，再说说原来的理由是否还成立。':action;
 const tip=goal.check.slice(0,180);
 const retest=s.test||'回到“'+goal.name+'”。换一种表达或举一个新例子，独立完成刚才的任务，并解释依据。';
 const expected=s.solution||goal.check;
 const note=['课末检测 · '+goal.name,'首轮 '+first,'复测 '+second,total===ok?'':('观察 · '+issue),'建议 · '+next,
  '本课核对依据 · '+tip,'再教或拓展 · '+repair,'复测题 · '+retest.slice(0,200),'复测依据 · '+expected.slice(0,200)].filter(Boolean).join('\n');
 return {first,second,next,repair,issue,retest,expected,note,rate:100*ok/total,after:again?100*pass/again:null};
}
export function followUpRoom(data,value){
 const r=roomCounts(value),plan=roomDecision(data,r);
 const old=data.steps[data.exit];
 const n=r.again??r.total,k=r.pass??r.ok,advanced=n===k;
 const demo=data.steps.find(x=>x.tool)||old;
 const [prompt,doIt]=advanced?['只改一个条件，原来的结论还成立吗？','先说清改变了什么，再给一个反例或一条成立的理由。']:[
  ['你做判断时，最关键的依据是什么？','把两种解释并排写下，找出它们产生分歧的地方。'],
  ['这两个说法，差别在哪里？','对照上题和同伴的答案，指出一个容易混淆的地方。只改一个条件试一试。'],
  ['怎样让一个还不相信你的人听懂？','先说“我的判断是……”，再用“因为……”把证据和结论连起来。'],
  ['题目已知什么，要我们回答什么？','先画出或指出关键条件。用自己的话复述题意，再独立说一遍答案。']
 ][r.reason];
 const hasVariant=!!(data.support.test&&data.support.solution);
 const recheck=hasVariant?plan.retest:old.title;
 const steps=[
  {...old,minutes:1,name:'回想原题',teacher:'先给每个人十秒安静思考，听两种回答。不要先提示答案。 '+old.teacher},
  {minutes:1,name:advanced?'改变条件':'对准难点',title:prompt,student:doIt,teacher:advanced?doIt:plan.repair,
   check:old.check,answer:old.answer,tool:r.reason===1&&!advanced?demo.tool:''},
  {minutes:1,name:'独立再试',title:recheck,student:hasVariant?'独立作答。说出判断，并给出一条依据。':old.student+' 换一种说法，补出理由。',
   teacher:'撤去提示，请独立完成，再对照判断依据。',check:hasVariant?plan.expected:old.check,
   answer:hasVariant&&plan.expected.length<=100?plan.expected:old.answer,tool:''}
 ];
 return {title:data.title+' · 3 分钟复习',subject:data.subject,grade:data.grade,goals:data.goals,
  gaps:data.gaps,prep:data.prep,steps,exit:2,followUp:true,support:{}};
}
export function roomIdentity(data){
 // Compact change detector for drafts. Imports also check title/grade/subject explicitly.
 let n=0;
 for(const c of JSON.stringify([data.steps,data.support,data.grade,data.subject,data.title]))n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
 return 'qizhi-room-1-'+n.toString(36);
}
export function roomRecord(data,counts){
 return {format:'qizhi-exit-v1',key:roomIdentity(data),title:data.title,grade:data.grade,subject:data.subject,counts:roomCounts(counts)};
}
export function readRoomRecord(data,record){
 if(!record||record.format!=='qizhi-exit-v1'||record.key!==roomIdentity(data)||['title','subject','grade'].some(k=>record[k]!==data[k]))throw Error('文件与当前教案不一致。请载入导出时的课题、年级和教案版本。');
 return roomCounts(record.counts);
}
export function roomLab(node,tool,index){
 let frame;
 const $=id=>node.querySelector('#'+id);
 if(tool==='ruler'){
  node.innerHTML='<div class="rm-demo"><span>慢动作示意 · 不代表实测</span><svg viewBox="0 0 480 244" aria-label="直尺的一端固定在桌面上，轻拨另一端观察振动" role="img"><path fill="#d4e4d5" d="M0 137h224v92H0z"/><path d="M0 137h224v92" fill="none" stroke="#294f45" stroke-width="2"/><path d="M224 132q110 0 222 -75 M224 132q110 0 222 75" stroke="#a0b5ac" stroke-width="2" fill="none" stroke-dasharray="6 6"/><path id="rmRuler" d="M36 129H446" fill="none" stroke="#db9130" stroke-width="15"/><path d="M50 67h104v54H50z" fill="#1e5d48"/><g font-size="18" text-anchor="middle"><text fill="#fff" x="102" y="101">固定端</text><text fill="#1e5d48" x="391" y="32">自由端</text><text fill="#1e5d48" x="108" y="183">桌面</text></g><circle id="rmTip" cx="446" cy="129" r="8" fill="#994323"/></svg><div><button id="rmPluck" class="rm-go">轻拨尺端</button><button id="rmStop">按停</button></div><output id="rmLabState">静止</output></div>';
  const set=y=>{
   $('rmRuler').setAttribute('d','M36 129H224 C315 129 396 '+(129+y*.6)+' 446 '+(129+y));
   $('rmTip').setAttribute('cy',129+y);
  };
  $('rmPluck').onclick=()=>{
   cancelAnimationFrame(frame);
   const start=performance.now();
   $('rmLabState').textContent='观察松手后的尺端';
   const move=t=>{
    const s=Math.max(0,(t-start)/1000);
    if(!node.isConnected)return;
    if(s>7){set(0);$('rmLabState').textContent='振幅逐渐减小';return}
    set(75*Math.cos(12*s)*Math.exp(-.52*s));frame=requestAnimationFrame(move);
   };
   frame=requestAnimationFrame(move);
  };
  $('rmStop').onclick=()=>{cancelAnimationFrame(frame);set(0);$('rmLabState').textContent='按住尺端，观察变化'};
 }else if(tool==='grid'||tool==='fraction'){
  const grid=tool==='grid',labels=grid?['每行格数','行数']:['上条等分','下条等分'];
  const initial=grid?([null,[4,3],[5,4],[4,4],[8,3]][index]||[4,3]):(index===4?[3,6]:[2,4]);
  node.innerHTML='<div class="rm-demo"><span>'+(grid?'每格 1 平方厘米':'等长纸带 · 点格子涂色')+'</span><div class="rm-model"></div>'+labels.map((v,i)=>'<label>'+v+'<input id="rmN'+i+'" type="range" min="1" max="10" value="'+initial[i]+'"><b id="rmV'+i+'"></b></label>').join('')+'<button id="rmRevealLab">显示'+(grid?'算式':'分数')+'</button><output id="rmLabState"></output></div>';
  let selected=[new Set([0]),new Set([0])],revealed=false;
  const paint=()=>{
   const [a,b]=[0,1].map(i=>Number($('rmV'+i).textContent=$('rmN'+i).value));
   const model=node.querySelector('.rm-model');
   if(grid){
    const side=Math.min(36,348/a,175/b);
    model.innerHTML='<div style="width:'+a*side+'px;max-width:100%;aspect-ratio:'+a+'/'+b+';grid-template-columns:repeat('+a+',1fr)">'+Array.from({length:a*b},(_,i)=>'<i class="'+(i<a?'hot':'')+'"></i>').join('')+'</div>';
   }else{
    model.innerHTML=[a,b].map((n,j)=>'<div style="width:100%;height:44px;grid-template-columns:repeat('+n+',1fr)">'+Array.from({length:n},(_,i)=>'<button aria-label="第 '+(j+1)+' 条第 '+(i+1)+' 格" data-square="'+j+'-'+i+'" aria-pressed="'+selected[j].has(i)+'" class="'+(selected[j].has(i)?'hot':'')+'"></button>').join('')+'</div>').join('');
    model.querySelectorAll('[data-square]').forEach(el=>el.onclick=()=>{
     const [j,i]=el.dataset.square.split('-').map(Number);
     if(selected[j].has(i))selected[j].delete(i);else selected[j].add(i);
     paint();model.querySelector('[data-square="'+j+'-'+i+'"]').focus();
    });
   }
   const x=selected[0].size,y=selected[1].size;
   $('rmLabState').textContent=!revealed?'':grid?a+' × '+b+' = '+a*b+' 平方厘米':x+'/'+a+(x*b===y*a?' = ':x*b>y*a?' > ':' < ')+y+'/'+b;
  };
  [0,1].forEach(i=>$('rmN'+i).oninput=()=>{selected[i]=new Set([0]);paint()});
  $('rmRevealLab').onclick=e=>{revealed=!revealed;e.target.textContent=(revealed?'隐藏':'显示')+(grid?'算式':'分数');paint()};
  paint();
 }
 return ()=>cancelAnimationFrame(frame);
}

export function mountRoom(root,data,attach,user=''){
 const $=id=>root.querySelector('#'+id);
 const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
 const pad=n=>String(n).padStart(2,'0');
 const row=(id,label,cls='')=>'<button id="'+id+'" class="'+cls+'" type="button">'+label+'</button>';
 const {steps,support}=data;
 const exit=steps[data.exit],draftKey=roomIdentity(data)+'-'+user;
 let view='board',at=0,reveal=false,labCleanup,clock,deadline,rest=steps[0].minutes*60,counts=null,closed=false,attached='';
 try{const cached=sessionStorage.getItem(draftKey);if(cached)counts=readRoomRecord(data,JSON.parse(cached))}catch{}
 const persist=()=>{
  try{if(counts)sessionStorage.setItem(draftKey,JSON.stringify(roomRecord(data,counts)));else sessionStorage.removeItem(draftKey)}catch{}
 };
 function saveFile(value,suffix,type){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([value],{type}));
  link.download=data.title.replace(/[\\/:*?"<>|]/g,'_').slice(0,55)+'_'+suffix;
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);
 }
 const showClock=()=>{
  if(deadline)rest=Math.max(0,Math.ceil((deadline-Date.now())/1000));
  if(!rest){deadline=0;clearInterval(clock)}
  if($('rmClock')){
   $('rmClock').textContent=rest?pad(Math.floor(rest/60))+':'+pad(rest%60):'时间到';
   $('rmTimer').textContent=deadline?'暂停':rest?'计时':'重新计时';
  }
 };
 const pause=()=>{showClock();deadline=0;clearInterval(clock)};
 function go(i){
  if(i<0||i>=steps.length)return;
  pause();at=i;rest=steps[i].minutes*60;view='board';reveal=false;renderRoom();
 }
 function navigate(v){
  if(view==='record'&&v!=='record'&&!syncRecord(true))return;
  pause();if(view==='retry')rest=steps[at].minutes*60;view=v;reveal=false;renderRoom();
 }
 function board(){
  const x=steps[at],retry=view==='retry',answer=retry?support.solution:x.answer;
  return '<section class="rm-floor"><div class="rm-step"><div class="rm-sequence">'+steps.map((v,i)=>'<button data-step="'+i+'" aria-label="'+pad(i+1)+' '+h(v.name)+'" aria-current="'+(at===i&&!retry?'step':'false')+'"><b>'+pad(i+1)+'</b> '+h(v.name)+'</button>').join('')+'</div></div>'+
   '<div class="rm-work'+(!retry&&x.tool?' rm-two':'')+'"><div class="rm-text"><div class="rm-kicker">'+(retry?'独立复测':pad(at+1)+' / '+pad(steps.length)+'　'+h(x.name)+'　·　'+x.minutes+' 分钟')+'</div><h1>'+h(retry?support.test:x.title)+'</h1>'+
   (!retry?'<p>'+h(x.student)+'</p>':'')+(reveal&&answer?'<div class="rm-answer"><b>核对思路</b>'+h(answer)+'</div>':'')+'</div>'+
   (!retry&&x.tool?'<div id="rmLab"></div>':'')+'</div></section>'+
   '<footer><div class="rm-time"><span id="rmClock"></span>'+row('rmTimer','计时')+row('rmReset','重置')+'</div><div class="rm-nav">'+
   (answer?row('rmShow',reveal?'收起要点':'揭示要点','rm-plain'):'')+
   (retry?row('rmBack','回到课末记录','rm-go'):row('rmPrev','上一环节')+row('rmNext',at===steps.length-1?'课末记录':'下一环节 →','rm-go'))+'</div></footer>';
 }
 function guide(){
  const x=steps[at];
  return '<div class="rm-paper"><div class="rm-headline"><div><div class="rm-kicker">教师视图 · 暂停投屏后查看</div><h1>'+h(x.name)+'</h1></div>'+row('rmReturn','回到投屏','rm-go')+'</div>'+
   '<div class="rm-cards"><section><h2>这一环节怎么带</h2><p>'+h(x.teacher)+'</p><h2>看什么来判断</h2><p>'+h(x.check)+'</p>'+
   (support.misconception?'<h2>本课易错点</h2><p>'+h(support.misconception)+'</p><h2>可以这样再讲</h2><p>'+h(support.repair)+'</p>':'')+'</section>'+
   '<section><h2>这节课的目标</h2><p>'+h(data.goals.join('\n'))+'</p><h2>材料与安全</h2><p>'+h(data.prep.join('\n'))+'</p>'+
   (data.gaps.length?'<h2>上课前请核对</h2><p>'+h(data.gaps.join('\n'))+'</p>':'')+'</section></div></div>';
 }
 function record(){
  const field=(key,label)=>'<label>'+label+'<input type="number" min="0" max="9999" inputmode="numeric" step="1" id="rm'+key+'" value="'+(counts?.[key]??'')+'"></label>';
  return '<div class="rm-paper"><div class="rm-headline"><div><div class="rm-kicker">教师视图 · 仅记录匿名汇总</div><h1>课末检测与交接</h1></div>'+row('rmExitTask','投屏这道题')+'</div>'+
   '<div class="rm-cards"><section><h2>'+h(exit.title)+'</h2><p>'+h(exit.student)+'</p><div class="rm-small">核对依据　'+h(exit.check)+'</div>'+
   '<h2>首轮作答</h2><div class="rm-pair">'+field('total','实际作答人数')+field('ok','独立达标人数')+'</div>'+
   '<label>主要困难<select id="rmReason">'+['尚未定位','概念混淆','理由不足','读题或表达困难'].map((s,i)=>'<option value="'+i+'" '+(counts?.reason===i?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'+
   '<h2>复测 <small>可选，只统计首轮作答者</small></h2><div class="rm-pair">'+field('again','参加复测人数')+field('pass','复测达标人数')+'</div>'+
   '<div id="rmError" role="alert"></div><div class="rm-line">'+row('rmClear','清空记录')+'<label class="rm-upload" for="rmFile">载入记录<input type="file" accept=".json,application/json" id="rmFile"></label></div><small>当前标签页暂存。结束前请保存交接单，跨设备可导出记录文件再载入。</small></section>'+
   '<section><div id="rmDecision" aria-live="polite"></div><div id="rmOutput"><div class="rm-line">'+(attach?row('rmAttach','写入教案交接','rm-go'):'')+(!data.followUp?row('rmMini','下载 3 分钟复习课'):'')+row('rmReport','下载交接单',attach?'':'rm-go')+row('rmData','导出记录文件')+'</div><small>记录文件只含课题、年级、学科、版本标识、人数与困难选项。系统没有追踪个人，前后比例仅供本班备课参考。</small></div><p id="rmSaved" role="status"></p></section></div></div>';
 }
 function syncRecord(leaving=false){
  if(!$('rmtotal'))return true;
  const read=key=>{const input=$('rm'+key);return input.validity.badInput?NaN:input.value===''?null:Number(input.value)};
  const value={total:read('total'),ok:read('ok'),again:read('again'),pass:read('pass'),reason:Number($('rmReason').value)};
  const empty=['total','ok','again','pass'].every(k=>value[k]===null);
  let plan;
  $('rmError').textContent='';$('rmSaved').textContent='';
  try{
   if(!empty){
    counts=roomCounts(value);persist();
    plan=roomDecision(data,counts);
   }else if(counts&&leaving){
    if(!confirm('本次输入已清空。确认清除暂存的课堂记录？'))return false;
    counts=null;persist();
   }
  }catch(e){$('rmError').textContent=e.message;if(leaving)return confirm('人数没有填完整。放弃这次修改，保留上一次有效记录？')}
  $('rmOutput').hidden=!plan;
  if(!plan){
   $('rmDecision').innerHTML='<h2>下一步怎么教</h2><p>请按实际作答填写人数。系统会根据本轮结果和主要困难，给出具体的再教动作与复测题。</p><small>未作答者不计入分母。没有记录时不计算比例。</small>';return true;
  }
  const bar=(title,label,n)=>'<div class="rm-rate">'+title+'　'+h(label)+'</div><div class="rm-meter"><i style="width:'+n+'%"></i></div>';
  $('rmDecision').innerHTML='<div class="rm-kicker">建议下一步</div><h2 class="rm-main">'+h(plan.next)+'</h2>'+bar('首轮',plan.first,plan.rate)+(plan.after!==null?bar('复测',plan.second,plan.after):'')+'<small>参考最近一轮。达标人数不超过一半时建议全班再教，全部达标时建议迁移，其余建议结对。</small>'+
   '<h2>首轮后的做法</h2><p>'+h(plan.repair)+'</p><h2>复测任务</h2><p>'+h(plan.retest)+'</p><div class="rm-small">'+h(plan.expected)+'</div>'+(support.test?row('rmRetest','投屏复测题'):'');
  if($('rmRetest'))$('rmRetest').onclick=()=>{navigate('retry');rest=90;showClock()};
  if($('rmAttach'))$('rmAttach').disabled=attached===plan.note;
  return true;
 }
 function bindRecord(){
  ['total','ok','again','pass','Reason'].forEach(key=>$('rm'+key).oninput=()=>syncRecord());
  $('rmExitTask').onclick=()=>{if(syncRecord(true))go(data.exit)};
  $('rmClear').onclick=()=>{if(confirm('清空这次课堂检测的本地暂存记录？已写入教案的交接不受影响。')){counts=null;persist();renderRoom()}};
  $('rmFile').onchange=async e=>{
   const f=e.target.files[0];if(!f)return;
   try{
    if(f.size>5000)throw Error('请使用课堂导出的 JSON 记录文件。');
    const content=await f.text();
    if(!e.target.isConnected)return;
    const parsed=readRoomRecord(data,JSON.parse(content));
    if(counts&&!confirm('用文件中的课堂人数替换当前暂存？'))return;
    counts=parsed;persist();renderRoom();$('rmSaved').textContent='已载入，请核对课堂人数。';
   }catch(err){if($('rmError'))$('rmError').textContent=err instanceof SyntaxError?'不是有效的课堂记录文件。':err.message}
   finally{e.target.value=''}
  };
  if($('rmMini'))$('rmMini').onclick=()=>{
   saveFile(portableRoom(followUpRoom(data,counts)),'3分钟复习课.html','text/html;charset=utf-8');
   $('rmSaved').textContent='复习课已导出，未附作答人数。请用浏览器打开，课前先核对教师提示。';
  };
  $('rmReport').onclick=()=>{
   const text=[data.title+'　'+data.grade+' · '+data.subject,new Date().toLocaleDateString('zh-CN'),'课堂交接单','检测题　'+exit.title,exit.student,roomDecision(data,counts).note,'匿名课堂汇总。两轮作答者可能不同，不能以此推断个体进步或教学效果。'].join('\n\n');
   saveFile('\uFEFF'+text,'课堂交接单.txt','text/plain;charset=utf-8');
  };
  $('rmData').onclick=()=>saveFile(JSON.stringify(roomRecord(data,counts),null,2),'课堂记录.json','application/json');
  if(attach)$('rmAttach').onclick=()=>{
   const text=roomDecision(data,counts).note;
   try{
    if(!confirm('把本次匿名汇总与下一步建议写入本机教案？之后导出或分享教案时会包含这条记录。'))return;
    attach(text);attached=text;$('rmAttach').disabled=true;$('rmSaved').textContent='已写入本机教案的课后交接。';
   }catch(e){$('rmSaved').textContent=e.message}
  };
  syncRecord();
 }
 function renderRoom(){
  labCleanup?.();labCleanup=null;
  const boardMode=['board','retry'].includes(view);
  root.innerHTML='<div class="rm-shell"><header><div class="rm-brand"><i></i>启知未来<span>'+h(data.title)+'</span></div><nav>'+
   row('rmBoard','学生投屏',boardMode?'rm-selected':'')+row('rmGuide','教师提示',view==='guide'?'rm-selected':'')+row('rmRecord','课末记录',view==='record'?'rm-selected':'')+'</nav>'+
   '<div class="rm-line">'+(root.requestFullscreen?row('rmFull',document.fullscreenElement?'退出全屏':'全屏'):'')+(attach?row('rmClose','退出'):'')+'</div></header>'+
   (boardMode?board():view==='guide'?guide():record())+'</div>';
  root.scrollTop=0;
  $('rmBoard').onclick=()=>{if(view==='retry')go(at);else navigate('board')};
  $('rmGuide').onclick=()=>navigate('guide');$('rmRecord').onclick=()=>navigate('record');
  if($('rmClose'))$('rmClose').onclick=()=>root.close();
  if($('rmFull'))$('rmFull').onclick=async()=>{
   try{if(document.fullscreenElement)await document.exitFullscreen();else await (attach?document.documentElement:root).requestFullscreen()}catch{$('rmFull').textContent='可用 F11'}
  };
  if(!boardMode){
   if($('rmReturn'))$('rmReturn').onclick=()=>navigate('board');
   if(view==='record')bindRecord();
   return;
  }
  root.querySelectorAll('[data-step]').forEach(btn=>btn.onclick=()=>go(Number(btn.dataset.step)));
  if($('rmPrev')){
   $('rmPrev').disabled=at===0;$('rmPrev').onclick=()=>go(at-1);
   $('rmNext').onclick=()=>at===steps.length-1?navigate('record'):go(at+1);
  }
  if($('rmBack'))$('rmBack').onclick=()=>navigate('record');
  if($('rmShow'))$('rmShow').onclick=()=>{
   reveal=!reveal;
   if(reveal){
    const a=document.createElement('div');a.className='rm-answer';a.innerHTML='<b>核对思路</b>'+h(view==='retry'?support.solution:steps[at].answer);
    root.querySelector('.rm-text').append(a);a.scrollIntoView({block:'nearest'});
   }else root.querySelector('.rm-answer')?.remove();
   $('rmShow').textContent=reveal?'收起要点':'揭示要点';
  };
  const limit=()=>view==='retry'?90:steps[at].minutes*60;
  $('rmTimer').onclick=()=>{
   if(deadline)pause();else{if(!rest)rest=limit();deadline=Date.now()+rest*1000;clock=setInterval(showClock,240)}
   showClock();
  };
  $('rmReset').onclick=()=>{pause();rest=limit();showClock()};
  showClock();
  if($('rmLab'))labCleanup=roomLab($('rmLab'),steps[at].tool,at);
  const current=root.querySelector('[aria-current="step"]');
  if(current)current.parentElement.scrollLeft=current.offsetLeft-2;
 }
 function keyboard(e){
  if(closed||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||view!=='board'||e.target.closest('input,select,textarea'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(at+(e.key==='ArrowRight'?1:-1))}
 }
 function full(){if($('rmFull'))$('rmFull').textContent=document.fullscreenElement?'退出全屏':'全屏'}
 document.addEventListener('keydown',keyboard);document.addEventListener('fullscreenchange',full);
 const cleanup=()=>{
  closed=true;if(attach&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});pause();labCleanup?.();document.removeEventListener('keydown',keyboard);document.removeEventListener('fullscreenchange',full);
 };
 if(attach)root.addEventListener('close',()=>{cleanup();root.remove()},{once:true});
 renderRoom();return cleanup;
}

// Kept inside a function so the exact same CSS can travel in the standalone HTML.
export function roomStyle(){
 return `
#qRoom{--ink:#193f35;--muted:#4d665c;--green:#1d664e;--paper:#faf8ef;--line:#d7ddd1;--serif:"Noto Serif SC Variable","Noto Serif CJK SC","Songti SC",SimSun,serif;color:var(--ink);background:var(--paper);font:16px/1.5 "Microsoft YaHei","PingFang SC",system-ui,sans-serif;border:0;padding:0;margin:0;width:100%;height:100dvh;max-width:none;max-height:none;overflow:auto;overscroll-behavior:contain;text-align:left;color-scheme:light}
body:has(#qRoom[open]){overflow:hidden}
#qRoom::backdrop{background:#183e36}
#qRoom *{box-sizing:border-box;letter-spacing:normal}
#qRoom [hidden]{display:none!important}
#qRoom .rm-shell{min-height:100%;display:flex;flex-direction:column;padding:0 clamp(20px,4.6vw,95px)}
#qRoom :is(h1,h2,p){color:inherit;margin:0;padding:0;white-space:pre-line;overflow-wrap:anywhere;text-wrap:pretty}
#qRoom :is(button,.rm-upload){display:inline-flex;align-items:center;justify-content:center;font:inherit;font-weight:550;font-size:15px;white-space:nowrap;min-height:43px;padding:9px 16px;border:1px solid var(--line);border-radius:9px;color:var(--ink);cursor:pointer;background:#fffef8;line-height:1.35;box-shadow:none}
#qRoom :is(button,.rm-upload):hover{border-color:#53977e;background:#edf2e9}
#qRoom :focus-visible,#qRoom .rm-upload:focus-within{outline:3px solid #cd8934;outline-offset:2px}
#qRoom button:disabled{opacity:.46;cursor:default}
#qRoom button.rm-go{background:var(--green);color:white;border-color:var(--green)}
#qRoom button.rm-go:hover{background:#164b39}
#qRoom button.rm-plain{background:#f9e8c9;border-color:#efd6ad;color:#7d4a19}
#qRoom header,#qRoom footer,#qRoom .rm-headline{display:flex;align-items:center;justify-content:space-between;gap:16px}
#qRoom header{padding:18px 0;border-bottom:1px solid var(--line)}
#qRoom .rm-brand{font-size:19px;font-weight:750;display:flex;align-items:center;gap:12px;white-space:nowrap}
#qRoom .rm-brand i{width:24px;height:24px;border-radius:50% 50% 3px;background:linear-gradient(135deg,#e3a451 0 31%,transparent 32% 40%,#247358 41%)}
#qRoom .rm-brand span{display:block;padding-left:17px;border-left:1px solid #bccbbe;font-size:15px;font-weight:500;color:var(--muted);max-width:29vw;overflow:hidden;text-overflow:ellipsis}
#qRoom .rm-line,#qRoom .rm-nav,#qRoom .rm-time,#qRoom .rm-demo>div{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
#qRoom nav{display:flex;gap:3px;background:#eeeee4;padding:4px;border-radius:11px}
#qRoom nav button{font-size:15px;min-height:38px;background:transparent;border-color:transparent;color:var(--muted)}
#qRoom nav button.rm-selected{background:var(--green);box-shadow:0 1px 4px #11392e1c;color:white;font-weight:700}
#qRoom .rm-floor{flex:auto;display:flex;flex-direction:column}
#qRoom .rm-step{width:100%;min-width:0}
#qRoom .rm-sequence{display:flex;gap:14px;padding:24px 2px 10px;overflow-x:auto;scrollbar-width:thin;position:relative}
#qRoom .rm-sequence button{flex:auto;gap:10px;border:0;background:none;padding:11px;font-size:15px;color:var(--muted);border-top:3px solid var(--line);border-radius:0;justify-content:start}
#qRoom .rm-sequence button b{font:600 14px system-ui;font-variant-numeric:tabular-nums;color:#678578}
#qRoom .rm-sequence button[aria-current=step]{border-color:var(--green);color:var(--green);font-weight:700}
#qRoom .rm-sequence button[aria-current=step] b{color:#a55521}
#qRoom .rm-work{margin:auto 0;padding:clamp(32px,5vh,86px) 2vw;display:grid;gap:5vw;align-items:center}
#qRoom .rm-work.rm-two{grid-template-columns:1.22fr 1fr}
#qRoom .rm-text{max-width:1080px}
#qRoom .rm-kicker{font:650 clamp(15px,1.35vw,22px)/1.6 system-ui;color:var(--green);margin:0 0 20px;display:flex;align-items:center;gap:12px}
#qRoom .rm-kicker:before{content:"";width:32px;height:4px;background:#d88936}
#qRoom h1{font:750 clamp(32px,4.5vw,86px)/1.35 var(--serif);color:#153c32;text-wrap:balance}
#qRoom .rm-two h1{font-size:clamp(32px,3.5vw,70px)}
#qRoom .rm-text p{font-size:clamp(23px,2.15vw,46px);line-height:1.72;margin-top:26px;color:#344f44}
#qRoom .rm-two .rm-text p{font-size:clamp(20px,1.85vw,41px)}
#qRoom .rm-answer{font-size:clamp(19px,1.65vw,32px);margin-top:28px;line-height:1.7;background:#e8efe4;border-left:5px solid #2d7457;padding:14px 24px;white-space:pre-line;overflow-wrap:anywhere}
#qRoom .rm-answer b{display:block;font-size:.8em;color:var(--green)}
#qRoom .rm-demo{background:#fffef8;border-radius:19px;padding:clamp(18px,2.3vw,52px);border:1px solid #d8ded0;box-shadow:0 12px 30px #1c51330a}
#qRoom .rm-demo>span,#qRoom .rm-demo output{display:block;color:var(--muted);text-align:center}
#qRoom .rm-demo output{color:var(--green);min-height:30px;font-size:20px;font-weight:600;margin-top:14px}
#qRoom .rm-demo svg{display:block;width:100%;height:auto;margin:14px auto 12px}
#qRoom .rm-demo>div{justify-content:center}
#qRoom .rm-demo label{display:flex;gap:12px;align-items:center;padding:5px 0;font-size:16px}
#qRoom .rm-demo label b{min-width:26px}
#qRoom .rm-demo input[type=range]{accent-color:var(--green);min-width:0;flex:auto;margin:0;height:24px}
#qRoom #rmRevealLab{margin:13px auto 0;display:flex}
#qRoom .rm-model{height:190px;flex-direction:column;gap:10px;flex-wrap:nowrap}
#qRoom .rm-model div{display:grid}
#qRoom .rm-model :is(button,i){background:#d9ebde;border:1px solid #fffef8;border-radius:0;min-height:0;min-width:0;padding:0}
#qRoom .rm-model .hot{background:#edb257}
#qRoom footer{border-top:1px solid var(--line);padding:22px 0;flex-wrap:wrap}
#qRoom #rmClock{font:650 27px system-ui;font-variant-numeric:tabular-nums;min-width:95px}
#qRoom .rm-paper{width:min(1100px,100%);margin:40px auto 70px}
#qRoom .rm-paper h1{font-size:clamp(29px,3vw,48px)}
#qRoom .rm-paper .rm-kicker{font-size:15px;margin-bottom:7px}
#qRoom .rm-cards{display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:start;margin-top:26px}
#qRoom .rm-cards section{min-width:0;background:#fffef9;padding:clamp(19px,2.2vw,38px);border:1px solid var(--line);border-radius:16px}
#qRoom h2{font:650 20px/1.6 system-ui;margin:22px 0 9px}
#qRoom h2:first-child{margin-top:0}
#qRoom h2.rm-main{font:750 28px/1.5 var(--serif);margin:8px 0 20px}
#qRoom .rm-paper p{font-size:17px;line-height:1.76}
#qRoom small,#qRoom .rm-small{font:400 14px/1.6 system-ui;color:var(--muted);overflow-wrap:anywhere}
#qRoom .rm-small{padding:13px 16px;border-radius:8px;background:#edf2e9;margin:14px 0;white-space:pre-line}
#qRoom .rm-paper label{font-size:15px;display:block;margin-top:10px}
#qRoom .rm-pair{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#qRoom .rm-paper :is(input,select){display:block;background:white;width:100%;color:var(--ink);border-radius:8px;border:1px solid #c6d0c5;font:inherit;font-size:17px;min-height:46px;padding:8px 12px;margin-top:5px}
#qRoom #rmError{color:#a64022;margin-top:14px}
#qRoom .rm-paper .rm-line{margin:18px 0 12px}
#qRoom .rm-paper .rm-upload{margin:0;position:relative;display:flex;align-items:center;overflow:hidden}
#qRoom #rmFile{position:absolute;inset:0;opacity:0;cursor:pointer;margin:0}
#qRoom .rm-meter{background:#edf1e7;border-radius:20px;height:10px;margin:8px 0 15px;overflow:hidden}
#qRoom .rm-meter i{background:#29765b;display:block;height:100%}
#qRoom .rm-rate{font-weight:600;font-size:17px}
@media(max-width:950px){
 #qRoom .rm-brand span{max-width:18vw}
 #qRoom header{gap:8px}
 #qRoom :is(button,.rm-upload){font-size:14px;padding:8px 12px}
 #qRoom .rm-shell{padding:0 20px}
 #qRoom .rm-sequence{gap:5px}
 #qRoom .rm-sequence button{font-size:14px;padding:9px 6px;gap:6px}
 #qRoom .rm-paper .rm-line{gap:6px}
}
@media(max-width:780px){
 #qRoom .rm-shell{padding:0 16px}
 #qRoom header{padding:12px 0;flex-wrap:wrap}
 #qRoom .rm-brand{font-size:17px;gap:6px}
 #qRoom .rm-brand span{max-width:28vw;padding-left:8px;font-size:13px}
 #qRoom .rm-brand i{width:17px;height:17px}
 #qRoom nav{order:3;width:100%;margin-top:4px}
 #qRoom nav button{flex:1;font-size:14px;padding:7px 4px}
 #qRoom .rm-work.rm-two,#qRoom .rm-cards{grid-template-columns:minmax(0,1fr)}
 #qRoom .rm-work{padding:19px 2px 30px}
 #qRoom .rm-step .rm-sequence{padding:12px 0 2px}
 #qRoom .rm-sequence button{font-size:0;min-width:30px;justify-content:center;padding:6px 0;gap:0;min-height:34px}
 #qRoom .rm-sequence button[aria-current=step]{font-size:13px;gap:6px}
 #qRoom .rm-text h1,#qRoom .rm-two h1{font-size:clamp(25px,6.9vw,37px)}
 #qRoom .rm-work .rm-text p{font-size:19px;line-height:1.65;margin-top:14px}
 #qRoom .rm-kicker{margin-bottom:10px}
 #qRoom .rm-demo{max-width:460px;margin:auto;padding:14px}
 #qRoom .rm-demo svg{max-height:170px;margin:5px auto}
 #qRoom .rm-demo output{font-size:16px;margin-top:8px;min-height:20px}
 #qRoom .rm-demo>span{font-size:14px}
 #qRoom footer{background:var(--paper);padding:10px 0 max(12px,env(safe-area-inset-bottom));gap:8px;justify-content:center}
 #qRoom footer .rm-nav{gap:6px;justify-content:center}
 #qRoom footer button{padding:8px 10px;min-height:40px}
 #qRoom #rmClock{font-size:22px;min-width:72px}
 #qRoom .rm-paper{margin:22px auto}
 #qRoom .rm-cards{gap:14px;margin-top:17px}
 #qRoom .rm-paper h1{font-size:25px}
 #qRoom .rm-headline{flex-wrap:wrap;gap:10px}
 #qRoom .rm-paper .rm-kicker{font-size:13px}
}
@media(max-width:375px){#qRoom .rm-brand span{display:none}#qRoom footer button{padding:7px;font-size:13px}#qRoom .rm-shell{padding:0 11px}}
@media(max-height:590px){#qRoom .rm-work{padding:20px 0}#qRoom header,#qRoom footer{padding:9px 0}#qRoom .rm-sequence{padding-top:8px}}
`;
}

export function portableRoom(data){
 const js=[roomCounts,roomDecision,roomIdentity,roomRecord,readRoomRecord,roomLab,mountRoom,followUpRoom,roomStyle,portableRoom].map(f=>f.toString()).join('\n');
 const encoded=JSON.stringify(data).replaceAll('<','\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
 return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>启知未来 · 离线授课</title><style>body{margin:0}'+roomStyle()+'</style></head><body><main id="qRoom"></main><script>'+js+'\nmountRoom(document.getElementById("qRoom"),'+encoded+');<'+'/script></body></html>';
}
