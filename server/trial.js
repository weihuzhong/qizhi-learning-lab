import {readCloudSession} from './cloud.js';
import {teachingApi} from '../worker/teaching-api.js';
import {matchContext} from '../worker/studio/pedagogy.js';

// A separate, explicitly provisioned one-time demonstration. No fallback from personal billing.
export function createTrial(store,{key,limit,model,fetcher=fetch}={}){
 const cap=Number(limit);
 const enabled=typeof key==='string'&&key.startsWith('sk-')&&key.length>22&&Number.isInteger(cap)&&cap>0&&cap<=200;
 const reply=(error,status)=>Response.json({error},{status,headers:{'cache-control':'no-store'}});
 async function reserve(user){
  // One compare-and-swap covers both the per-account and total budget.
  const name='rate/trial/lesson-v1';
  for(let i=0;i<5;i++){
   const previous=await store.getWithMetadata(name);
   const users=previous?previous.data.users:[];
   if(!Array.isArray(users)||users.includes(user)||users.length>=cap)return false;
   const r=await store.setJSON(name,{users:[...users,user]},previous?{onlyIfMatch:previous.etag}:{onlyIfNew:true});
   if(r.modified)return true;
  }
  return false;
 }
 async function issue(req){
  if(!enabled)return reply('平台试用暂未开放，可使用本机起草。',403);
  const url=new URL(req.url);
  if(req.method!=='POST'||req.headers.get('origin')!==url.origin)return reply('请从本站申请试用',403);
  const session=await readCloudSession(store,req);
  if(!session)return reply('请先登录',401);
  const raw=await req.text();
  if(raw.length>2000)return reply('试用条件请控制在 2000 字以内',413);
  const b=JSON.parse(raw||'null')?.brief;
  if(!b||!['grade','topic','subject'].every(k=>typeof b[k]==='string'&&b[k].trim()&&b[k].length<=100)||!Number.isInteger(b.minutes)||b.minutes<15||b.minutes>120)return reply('请检查课题、学科、年级和课时',400);
  if(!await reserve(session.user.id))return reply('账号或平台的试用次数已用完，可使用本机起草。',429);
  const request=new Request(new URL('/api/lesson',url),{method:'POST',headers:{origin:url.origin,'content-type':'application/json'},body:JSON.stringify({brief:b,context:matchContext(b)})});
  const result=await teachingApi(request,{LLM_API_KEY:key,LLM_MODEL:model,LLM_BASE_URL:'https://api.deepseek.com',TRIAL_FETCH:fetcher});
  return result.ok?result:reply('试用未生成合格教案，本次申请已计入限额。可继续使用本机起草。',502);
 }
 return {enabled,issue};
}
