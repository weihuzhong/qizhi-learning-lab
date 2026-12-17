// Accumulate deltas in millionths, without converting between currencies.
export function balanceDelta(before,after){
 const amounts={};
 if(!before?.items?.length||before.items.length!==after?.items?.length)return null;
 for(const a of before.items){
  const b=after.items.find(x=>x.currency===a.currency);
  if(!b||!['CNY','USD'].includes(a.currency)||a.currency in amounts)return null;
  if(![a.total,b.total].every(v=>/^\d+(\.\d+)?$/.test(v)))return null;
  const diff=Math.round(Number(a.total)*1e6)-Math.round(Number(b.total)*1e6);
  if(!Number.isSafeInteger(diff)||diff<0)return null;
  amounts[a.currency]=diff;
 }
 return amounts;
}

export function createCreditMeter(){
 let pending,latest='',failed=false,stamp=0,attempt=0,receipt='',memory;
 const identity=()=>cloud.user&&cloud.model?.bound?cloud.user.id+'@'+cloud.model.verifiedAt:'';
 const pref=()=>'qz.receipt.'+(cloud.user?.id||'guest');
 function enabled(){try{return localStorage.getItem(pref())!=='off'}catch{return true}}
 const panel=()=>'<section class="credit-meter" hidden><div><strong>DeepSeek 余额</strong> <span data-money></span></div><label><input type="checkbox" data-receipt> 教案完成后显示用量</label><small role="status" data-cost hidden></small></section>';
 function draw(){
  const id=identity();
  if(latest!==id){latest=id;stamp=attempt=0;failed=false;receipt='';memory=null}
  document.querySelectorAll('.credit-meter').forEach(el=>{
   el.hidden=!id;
   if(!id)return;
   const b=cloud.model.balance;
   const time=b?.checkedAt?new Date(b.checkedAt).toLocaleTimeString('zh-CN',{hour12:false}):'';
   el.querySelector('[data-money]').innerHTML=(stamp&&!failed?'':'上次记录 ')+modelBalanceText(b)+' · '+time+(failed?' · 暂未更新，将自动重试':stamp?' 更新':' · 查询中');
   const toggle=el.querySelector('[data-receipt]');
   toggle.checked=enabled();
   toggle.onchange=()=>{try{localStorage.setItem(pref(),toggle.checked?'on':'off')}catch{toast('浏览器未允许保存设置')}draw()};
   const out=el.querySelector('[data-cost]');
   const local=memory?.local&&memory.local===T().lesson&&lessonForBrief()&&!T().job;
   out.hidden=!receipt||!enabled()||active!=='prep'||(!local&&(!jobForBrief()?.complete||memory?.job!==T().job?.createdAt));
   out.textContent=out.hidden?'':receipt;
  });
 }
 async function refresh(force=false){
  const id=identity();
  if(!id)return;
  if(pending?.id===id){
   const result=await pending.promise;
   if(!force||identity()!==id)return result;
  }
  const req={id};
  pending=req;attempt=Date.now();
  req.promise=(async()=>{
   try{
    const d=await api('cloud/model/balance',{});
    if(identity()!==id||req!==pending)return;
    if(d.userId!==cloud.user.id||d.verifiedAt!==cloud.model.verifiedAt||!d.balance?.items?.length)throw Error();
    cloud.model.balance=d.balance;stamp=Date.now();failed=false;
    return d.balance;
   }catch{if(identity()===id)failed=true}
   finally{if(pending===req){pending=null;draw()}}
  })();
  return req.promise;
 }
 function poll(){
  if(!document.hidden&&document.querySelector('.credit-meter')&&Date.now()-attempt>=30000)refresh();
 }
 function bind(){draw();poll()}
 setInterval(poll,5000);
 const resume=()=>{if(!document.hidden&&document.querySelector('.credit-meter')&&Date.now()-stamp>2000)refresh()};
 document.addEventListener('visibilitychange',resume);
 window.addEventListener('focus',resume);
 window.addEventListener('storage',e=>{if(e.key===pref())draw()});
 async function start(j){
  const id=identity(),key='qz.usage.'+id;
  receipt='';
  let saved=memory;
  try{saved=JSON.parse(sessionStorage.getItem(key))||saved}catch{}
  const record=saved?.job===j.createdAt?saved:{job:j.createdAt,cost:{},incomplete:!!j.outline};
  const before=await refresh(true);
  return {id,key,record,before};
 }
 async function end(j,{id,key,record,before}){
  const after=await refresh(true);
  if(!id||identity()!==id)return;
  const diff=balanceDelta(before,after);
  if(!diff)record.incomplete=true;
  else for(const [k,v] of Object.entries(diff))record.cost[k]=(record.cost[k]||0)+v;
  memory=record;
  try{sessionStorage.setItem(key,JSON.stringify(record))}catch{}
  if(!j.complete)return;
  const spent=Object.entries(record.cost).filter(([,v])=>v>0).map(([k,v])=>v/1e6+' '+k).join(' / ');
  const left=after?.items.map(x=>x.total+' '+x.currency).join(' / ');
  receipt='本次教案消耗'+(record.incomplete?'暂无法估算':spent?'约 '+spent:'暂未体现扣费')+' · 剩余 '+(left||'待更新');
  if(enabled())toast(receipt);
  receipt+='。按大纲和正文生成期间的余额差估算，并发使用或结算延迟会影响结果。';
  draw();
 }
 async function free(label){
  const id=identity(),local=T().lesson;
  if(!id||!enabled())return;
  const b=await refresh();
  if(id!==identity()||local!==T().lesson||T().job)return;
  memory={local};
  receipt=label+' · 个人额度消耗 0 · 剩余 '+(b?.items.map(x=>x.total+' '+x.currency).join(' / ')||'待更新');
  draw();
 }
 return {panel,bind,refresh,start,end,free};
}
