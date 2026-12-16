// Anonymous, on-device trial log. Keep this entirely separate from account and teaching data.
export function trialSummary(entries){
 return ['传统备课','通用 AI','启知未来'].map(method=>{
  const all=entries.filter(x=>x.method===method),done=all.filter(x=>x.status==='完成');
  const med=values=>{
   if(!values.length)return '—';
   const a=values.slice().sort((a,b)=>a-b),i=Math.floor(a.length/2);
   return String(+((a[i]+a[Math.floor((a.length-1)/2)])/2).toFixed(1));
  };
  return {method,count:all.length,finished:done.length,time:med(done.map(x=>x.minutes)),edits:med(done.map(x=>x.edits)),rating:med(done.filter(x=>x.score!=null).map(x=>x.score))};
 });
}
export function trialPanel(){
 const key='qizhi-anon-study-v1';
 let entries=[];
 try{entries=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(entries))entries=[]}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(entries))}catch{toast('本机存储失败，请立即导出表格')}};
 const root=document.createElement('details');root.className='q-box';
 root.innerHTML='<summary>教师试用记录与对照统计</summary><p>仅保存在当前浏览器，不同步云端。仅记录获得同意的匿名数据。每位参与者的每次试用只录入一行，评分可在盲评后补录。</p><form id="trialForm"><div class="q-grid">'+
 '<label>匿名编号<input class="input" name="id" required pattern="[A-Za-z0-9]{1,12}" placeholder="仅字母和数字"></label><label>课题编号<input class="input" name="topic" required pattern="[A-Za-z0-9]{1,12}" placeholder="仅字母和数字"></label>'+
 '<label>备课方式<select class="input" name="method"><option>传统备课</option><option>通用 AI</option><option>启知未来</option></select></label><label>参与顺序<select class="input" name="order"><option>1</option><option>2</option><option>3</option></select></label>'+
 '<label>实际用时（分钟）<input name="minutes" type="number" class="input" required min="0.1" max="1440" step="0.1"></label><label>完成情况<select name="status" class="input"><option>完成</option><option>超时</option><option>失败</option></select></label>'+
 '<label>修改次数<input name="edits" type="number" class="input" required min="0" max="999"></label><label>盲评均分（可选）<input type="number" name="score" class="input" min="1" max="5" step="0.01"></label></div>'+
 '<label><input type="checkbox" required> 已获同意，仅记录匿名试用结果</label><p><button class="btn primary">保存这次试用</button></p></form><div data-study></div><button class="btn" id="exportStudy">导出 CSV</button>';
 $('content').append(root);
 const form=$('trialForm');
 const show=()=>{
  root.querySelector('[data-study]').innerHTML='<div class="q-map">'+trialSummary(entries).map(x=>'<div><b>'+x.method+'</b><p>完成 '+x.finished+' / '+x.count+' 次<br>用时 '+x.time+' 分钟<br>修改 '+x.edits+' 次<br>盲评 '+x.rating+'</p></div>').join('')+'</div><p>用时、修改次数与评分分别统计已完成记录的中位数。未评分记录不计入评分。小样本结果仅供复盘。</p>'+entries.map((x,i)=>'<div class="q-actions">'+esc([x.id,x.topic,x.method,x.status,x.minutes+' 分钟'].join(' · '))+'<button class="btn small" data-amend="'+i+'">补录</button><button class="btn small" data-delete="'+i+'">删除</button></div>').join('');
  root.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('删除这一行试用记录？')){entries.splice(+b.dataset.delete,1);save();show()}});
  root.querySelectorAll('[data-amend]').forEach(b=>b.onclick=()=>{
   for(const [k,v] of Object.entries(entries[b.dataset.amend]))if(form.elements.namedItem(k))form.elements.namedItem(k).value=v??'';
   form.scrollIntoView({block:'center'});
  });
 };
 form.onsubmit=e=>{
  e.preventDefault();const x=Object.fromEntries(new FormData(form));x.minutes=Number(x.minutes);x.edits=Number(x.edits);x.score=x.score?Number(x.score):null;
  const index=entries.findIndex(v=>v.id===x.id&&v.topic===x.topic&&v.method===x.method);
  if(index>=0){if(!confirm('已有相同编号、课题和方法的记录，更新吗？'))return;entries[index]=x}else entries.push(x);
  save();form.reset();show();
 };
 $('exportStudy').onclick=()=>{
  const rows=entries.map(x=>[x.id,x.topic,x.method,x.order,x.minutes,x.status,x.edits,x.score??''].map(v=>String(v).replace(/^[=+@-]/,"'$&").replace(/[,\r\n]/g,' ')).join(','));
  exportBlob(new Blob(['\uFEFF匿名编号,课题编号,方法,顺序,分钟,状态,修改次数,盲评均分\r\n'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'}),'匿名试用记录.csv');
 };
 show();
}
