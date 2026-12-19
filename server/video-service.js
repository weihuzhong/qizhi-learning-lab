import {createHash,createHmac,randomUUID} from 'node:crypto';
import {readCloudSession} from './cloud.js';
import {createCredentialVault} from './user-model.js';

const hosts={cn:'https://api-beijing.klingai.com',global:'https://api-singapore.klingai.com'};
const endpoint='/v1/videos/text2video';
const fail=(message,status=400)=>{throw Object.assign(Error(message),{status})};
const sha=x=>createHash('sha256').update(x).digest('hex');
const json=data=>Response.json(data,{headers:{'cache-control':'private, no-store'}});
const encode=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
// Replicate text-to-video list prices in USD cents per second. Server validates every quote.
const presets=[
 {id:'standard',model:'seedance-2.0',resolution:'720p',rate:18},
 {id:'hd',model:'seedance-2.0',resolution:'1080p',rate:45},
 {id:'fast',model:'seedance-2.0-fast',resolution:'720p',rate:15},
 {id:'preview',model:'seedance-2.0-fast',resolution:'480p',rate:7}
];
const part=3000000,maxFile=32*1024*1024;

function token({ak,sk}){
 const now=Math.floor(Date.now()/1000);
 const data=encode({alg:'HS256',typ:'JWT'})+'.'+encode({iss:ak,exp:now+600,nbf:now-5});
 return data+'.'+createHmac('sha256',sk).update(data).digest('base64url');
}
// Read-only support for unfinished legacy tasks.
async function request(fetcher,credentials,suffix){
 let response,data;
 try{
  response=await fetcher(hosts[credentials.region]+endpoint+suffix,{
   method:'GET',headers:{authorization:'Bearer '+token(credentials),'content-type':'application/json'},
   redirect:'error',signal:AbortSignal.timeout(20000)
  });
  data=await response.json();
 }catch{fail('可灵暂时未响应，请稍后查询任务。',502)}
 if(response.status>=500||!data||typeof data.code!=='number')fail('可灵响应异常，请查询原任务。',502);
 if(!response.ok||data.code!==0){
  const code=Number(data?.code);
  const reason=response.status===401||response.status===403||code>=1000&&code<1100?'请检查可灵密钥、权限和服务区。':
   code===1102?'请检查可灵账户余额。':'请在可灵控制台查看详情。';
  fail('可灵未接受请求（'+(Number.isFinite(code)?code:response.status)+'）。'+reason,400);
 }
 return data.data;
}

async function replicate(fetcher,apiKey,path,input){
 let response;
 try{
  response=await fetcher('https://api.replicate.com/v1/'+path,{
   method:input?'POST':'GET',headers:{authorization:'Bearer '+apiKey,'content-type':'application/json'},
   body:input?JSON.stringify({input}):undefined,redirect:'error',signal:AbortSignal.timeout(22000)
  });
 }catch{fail('Replicate 暂未响应，请稍后查询。',502)}
 if(response.status>=500||response.status===408)fail('Replicate 暂未响应，请稍后查询。',502);
 if(!response.ok)fail([401,403].includes(response.status)?'Replicate API Key 无效或权限不足。':
  response.status===402?'请检查 Replicate 账户余额。':'Replicate 请求未通过，请查看控制台（'+response.status+'）。');
 const data=await response.json().catch(()=>null);
 if(!data)fail('Replicate 返回数据不完整。',502);
 return data;
}
async function media(fetcher,link,viaReplicate){
 let url;
 try{url=new URL(link)}catch{fail('未收到可用的镜头地址，请重新查询。',502)}
 if(url.protocol!=='https:'||url.username||url.password||url.port||
  !(viaReplicate?/(^|\.)replicate\.delivery$/:/(^|\.)(klingai\.com|kling\.ai|kwaicdn\.com|kwimgs\.com|yximgs\.com|kling\.kuaishou\.com)$/).test(url.hostname))fail('媒体域名暂未支持，请从对应服务商控制台下载。',502);
 const res=await fetcher(url.href,{redirect:'error',signal:AbortSignal.timeout(55000)});
 if(!res.ok||!res.body)fail('视频暂未取回，请重新查询。',502);
 const chunks=[];let size=0;
 for await(const value of res.body){
  size+=value.byteLength;
  if(size>maxFile)fail('镜头超过 32 MB，请在对应服务商控制台下载。',413);
  chunks.push(value);
 }
 const buf=Buffer.concat(chunks);
 if(buf.toString('ascii',4,8)!=='ftyp')fail('镜头不是有效的 MP4，请重新查询。',502);
 return buf;
}
export function createVideoService(store,{vaultSecret,fetcher=fetch}){
 const vault=createCredentialVault(vaultSecret,'qizhi-kling-v1');
 return async req=>{
  const url=new URL(req.url),op=url.pathname.split('/').at(-1);
  if(req.method!=='POST'||req.headers.get('origin')!==url.origin)fail('来源不匹配',403);
  const user=(await readCloudSession(store,req))?.user;
  if(!user)fail('请先登录启知未来。',401);
  const id=user.id,body=await req.json().catch(()=>null);
  if(!body||body.owner!==id)fail('账号已变化，请重新打开虚拟课堂。',403);
  // Preserve the existing Replicate token and personal clips without re-encrypting them.
  if(url.pathname.startsWith('/api/cloud/kling/')&&['create','bind'].includes(op))fail('视频模型已升级为 Seedance，请刷新页面重新核对费用。',409);
  const key='kling-credentials/'+id,log='kling-jobs/'+id;
  const get=k=>store.get(k,{type:'json'});
  const files=(uuid,i)=>'team-originals/personal-clips/'+id+'/'+uuid+'/'+i;
  async function change(fn){
   for(let n=0;n<5;n++){
    const old=await store.getWithMetadata(log,{type:'json'});
    const jobs=old?.data||[];
    const value=fn(jobs);
    const r=await store.setJSON(log,jobs,old?{onlyIfMatch:old.etag}:{onlyIfNew:true});
    if(r.modified)return value;
   }
   fail('任务列表已变化，请刷新。',409);
  }
  const find=jobs=>jobs.find(x=>x.id===body.id)||fail('找不到该镜头。',404);
  const patch=updates=>change(jobs=>Object.assign(find(jobs),updates));
  if(op==='unbind'){
   const account=await get(key);
   if(account&&account.region!=='replicate'&&(await get(log)||[]).some(j=>j.state==='pending'&&j.account===account.fingerprint))fail('请先保存原账号正在处理的镜头。',409);
   await store.delete(key);return json({bound:false});
  }
  if(op==='bind'){
   const rate='rate/kling-bind/'+id+'/'+Math.floor(Date.now()/600000);
   const previous=await store.getWithMetadata(rate,{type:'json'});
   const count=(previous?.data.count||0)+1;
   if(count>12)fail('绑定操作频繁，请稍后再试。',429);
   if(!(await store.setJSON(rate,{count},previous?{onlyIfMatch:previous.etag}:{onlyIfNew:true})).modified)fail('已有绑定操作，请稍后重试。',409);
   const region='replicate',apiKey=body.apiKey;
   if(typeof apiKey!=='string'||!/^r8_[A-Za-z0-9_-]{15,200}$/.test(apiKey))fail('请粘贴以 r8_ 开头的 Replicate API Key。');
   const sealed=vault.seal(JSON.stringify({apiKey,region}),id);
   const profile=await replicate(fetcher,apiKey,'account');
   if(!profile.username||typeof profile.username!=='string')fail('无法核验 Replicate 账号。',502);
   const fingerprint=sha(region+':'+profile.username);
   const old=await get(key);
   if(old&&old.fingerprint!==fingerprint&&(await get(log)||[]).some(j=>j.state==='pending'&&j.account===old.fingerprint))fail('请先查询并保存原账号的待处理任务，再切换账号。',409);
   const version=randomUUID();
   await store.setJSON(key,{sealed,region,version,fingerprint});
   return json({bound:true,region,version});
  }
  const account=await get(key);
  const viaReplicate=account?.region==='replicate';
  if(op==='list')return json({bound:!!account,region:account?.region,version:account?.version,items:await get(log)||[],presets});
  if(op==='file'||op==='remove'){
   const job=find(await get(log)||[]);
   if(op==='remove'){
    if(!['saved','failed','unknown'].includes(job.state))fail('请先查询任务结果，避免重复付费。');
    for(let i=0;i<(job.parts||0);i++)await store.delete(files(job.id,i));
    await change(items=>items.splice(items.indexOf(find(items)),1));return json({removed:true});
   }
   if(job.state!=='saved')fail('镜头还未保存。');
   const chunks=[];
   for(let i=0;i<job.parts;i++){
    const data=await store.get(files(job.id,i),{type:'arrayBuffer'});
    if(!data)fail('镜头读取不完整。',503);
    chunks.push(Buffer.from(data));
   }
   const buf=Buffer.concat(chunks);
   if(sha(buf)!==job.hash)fail('镜头校验失败。',503);
   return new Response(buf,{headers:{'content-type':'video/mp4','cache-control':'private, no-store'}});
  }
  if(!account)fail('请先绑定个人 Replicate API Key。',428);
  let credentials;
  try{credentials=JSON.parse(vault.unseal(account.sealed,id))}
  catch{fail('视频密钥暂时不可用，请重新绑定。',428)}
  if(op==='create'){
   const {prompt,page,lesson,title,limit,version,duration}=body;
   const preset=presets.find(p=>p.id===body.preset);
   if(!viaReplicate||!preset||![5,10,15].includes(duration)||version!==account.version||
      body.confirm!==['replicate',preset.model,preset.resolution,duration,'off'].join(':')||
      body.price!==preset.rate*duration)fail('请重新核对 Seedance 型号、时长和费用。',409);
   if(typeof prompt!=='string'||!prompt.trim()||prompt.length>4000||typeof title!=='string'||title.length>120||
    typeof lesson!=='string'||typeof body.id!=='string'||!/^[a-f0-9]{64}$/.test(lesson)||!/^[a-f0-9-]{36}$/.test(body.id)||!Number.isInteger(page)||page<0||page>199||
    !Number.isInteger(limit)||limit<1||limit>100)fail('请检查镜头说明和数量上限。');
   // Reserve before dispatch. Never replay a paid POST, even on timeout.
   await change(items=>{
    if(items.some(j=>j.id===body.id))fail('此请求已记录，请刷新任务列表。',409);
    if(items.length>=100)fail('镜头库已满，请清理不再需要的镜头。');
    const active=items.filter(j=>j.lesson===lesson&&j.state!=='failed');
    if(active.some(j=>j.page===page&&j.state!=='saved'))fail('本页已有任务，请先查询结果。',409);
    if(active.length>=limit)fail('已达到本课设置的镜头上限。',409);
    const record={id:body.id,model:preset.model,resolution:preset.resolution,duration,price:body.price,region:account.region,lesson,page,title,created:Date.now(),state:'pending',account:account.fingerprint};
    items.unshift(record);return record;
   });
   let prediction;
   try{
    prediction=await replicate(fetcher,credentials.apiKey,'models/bytedance/'+preset.model+'/predictions',
     {prompt,duration,resolution:preset.resolution,aspect_ratio:'16:9',generate_audio:false});
    if(!/^[a-zA-Z0-9_-]{5,128}$/.test(prediction.id||''))fail('未取得 Replicate 任务编号。',502);
   }catch(e){
    if(e.status===400){await patch({state:'failed'});throw e}
    await patch({state:'unknown'});
    fail('提交结果未知，请到 Replicate 控制台核对，勿重复付费。',502);
   }
   return json(await patch({providerId:prediction.id}));
  }
  if(op!=='poll')fail('无此操作。',404);
  const job=find(await get(log)||[]);
  if(['saved','failed'].includes(job.state))return json(job);
  if(job.account!==account.fingerprint)fail('请使用提交该任务时的视频账号。',409);
  let data;
  if(viaReplicate){
   if(!job.providerId)fail('暂无任务编号，请在 Replicate 控制台核对，勿重复付费。',409);
   const prediction=await replicate(fetcher,credentials.apiKey,'predictions/'+encodeURIComponent(job.providerId));
   if(['failed','canceled','aborted'].includes(prediction.status))return json(await patch({state:'failed'}));
   if(prediction.status!=='succeeded')return json(job);
   data={task_status:'succeed',task_result:{videos:[{url:prediction.output}]}};
  }else data=await request(fetcher,credentials,'/'+encodeURIComponent(job.providerId||job.id));
  if(data?.task_status==='failed')return json(await patch({state:'failed'}));
  if(data?.task_status!=='succeed')return json(job);
  const buf=await media(fetcher,data.task_result?.videos?.[0]?.url,viaReplicate);
  const parts=Math.ceil(buf.length/part);
  for(let i=0;i<parts;i++)await store.set(files(job.id,i),buf.subarray(i*part,(i+1)*part));
  return json(await patch({state:'saved',parts,hash:sha(buf),units:data.final_unit_deduction??null}));
 };
}
