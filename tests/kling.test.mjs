import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac,randomUUID} from 'node:crypto';
import {createAppApi} from '../server/app-api.js';
class Store{data=new Map();n=0;async get(k){return structuredClone(this.data.get(k)?.data??null)}async getWithMetadata(k){return structuredClone(this.data.get(k)??null)}async setJSON(k,data,o={}){const old=this.data.get(k);if(o.onlyIfNew&&old||o.onlyIfMatch&&old?.etag!==o.onlyIfMatch)return {modified:false};this.data.set(k,{data:structuredClone(data),etag:String(++this.n)});return {modified:true}}async delete(k){this.data.delete(k)}}
const request=(path,body,cookie='',extra={})=>new Request('https://qizhi.test/api/'+path,{method:body===undefined?'GET':'POST',headers:{origin:'https://qizhi.test',cookie,'content-type':'application/json',...extra},...(body===undefined?{}:{body:JSON.stringify(body)})});
const run=async(api,path,body,cookie,extra)=>{const r=await api(request(path,body,cookie,extra));return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]}};
const register=(api,name)=>run(api,'cloud/register',{username:name,password:'only-test-password-123'});
const vaultSecret='test-only-vault-secret-with-at-least-32-characters';
const creds={ak:'fake-access-only',sk:'fake-secret-only',region:'cn'};
async function fixture(){
 const cloudStore=new Store(),calls=[];
 cloudStore.set=async(k,v)=>cloudStore.setJSON(k,v);
 const media=Buffer.concat([Buffer.from([0,0,0,24]),Buffer.from('ftypisom'),Buffer.alloc(3000000)]);
 const f={calls,media,cloudStore};
 const fetcher=async(url,opt)=>{
  calls.push({url,opt});
  if(url==='https://api.replicate.com/v1/account')return Response.json({username:'testuser'});
  if(url.startsWith('https://api.replicate.com/v1/')){
   if(f.timeout)throw Error('timeout');
   return Response.json(opt.method==='POST'?{id:'pred42'}:{status:'succeeded',output:'https://replicate.delivery/test.mp4'});
  }
  if(url.startsWith('https://replicate.delivery/')||url.startsWith('https://cdn.klingai.com/'))return new Response(media);
  if(opt.method==='POST'&&f.timeout)throw Error('timeout');
  return Response.json({code:0,data:opt.method==='POST'?{task_id:'job-42'}:{task_status:'succeed',task_result:{videos:[{url:f.cdn||'https://cdn.klingai.com/result.mp4'}]}}});
 };
 const api=createAppApi({cloudStore,pptStore:new Store(),vaultSecret,fetcher});
 const a=await register(api,'clipowner'),b=await register(api,'otherowner');
 const owner=a.data.user.id;
 const call=(op,body={},account=a)=>run(api,'cloud/kling/'+op,{owner:account.data.user.id,...body},account.cookie);
 const version=(await call('bind',creds)).data.version;
 const task={id:randomUUID(),version,confirm:'kling-v2-6:std:5:off',price:21,prompt:'水面泛起涟漪',lesson:'f'.repeat(64),title:'水循环',page:1,limit:1};
 return {...Object.assign(f,{api,a,b,call,task}),f};
}
test('可灵绑定只读验证，密钥隔离，签名包含有效期，创建需要确认',async()=>{
 const {call,api,a,task,calls,cloudStore}=await fixture();
 assert.equal(calls[0].opt.method,'GET');
 const [h,p,s]=calls[0].opt.headers.authorization.slice(7).split('.');
 assert.equal(s,createHmac('sha256',creds.sk).update(h+'.'+p).digest('base64url'));
 const claims=JSON.parse(Buffer.from(p,'base64url'));
 assert.equal(claims.iss,creds.ak);assert.equal(claims.exp-claims.nbf,605);
 const dump=JSON.stringify([...cloudStore.data]);assert.ok(!dump.includes(creds.sk)&&!dump.includes(creds.ak));
 assert.equal((await run(api,'cloud/kling/create',task)).status,401);
 assert.equal((await run(api,'cloud/kling/bind',creds,a.cookie,{origin:'https://wrong.test'})).status,403);
 assert.equal((await call('create',{...task,confirm:''})).status,409);
 assert.equal((await call('create',{...task,price:1})).status,409);
 assert.equal(calls.length,1);
});
test('可灵任务并发去重、上限控制、分块保存与跨账号隔离',async()=>{
 const {call,task,calls,api,a,b,media}=await fixture();
 const pair=await Promise.all([call('create',task),call('create',task)]);
 assert.deepEqual(pair.map(r=>r.status).sort(),[200,409]);
 assert.equal((await call('create',{...task,id:randomUUID(),page:2})).status,409);
 assert.equal(calls.filter(c=>c.opt.method==='POST').length,1);
 assert.equal(JSON.parse(calls[1].opt.body).external_task_id,task.id);
 const job=(await call('poll',task)).data;
 assert.equal(job.parts,2);assert.equal(job.state,'saved');
 assert.equal(calls.at(-1).opt.headers,undefined);
 assert.equal((await call('file',task,b)).status,404);
 assert.equal((await call('unbind')).status,200);
 const r=await api(request('cloud/kling/file',{owner:a.data.user.id,id:task.id},a.cookie));
 assert.deepEqual(Buffer.from(await r.arrayBuffer()),media);
 await call('remove',task);assert.equal((await call('list')).data.items.length,0);
});
test('超时只按外部编号查单，不重发；拒绝未知媒体来源',async()=>{
 const {call,task,calls,f}=await fixture();
 f.timeout=true;
 assert.equal((await call('create',task)).status,502);
 assert.equal((await call('create',{...task,id:randomUUID()})).status,409);
 f.cdn='https://untrusted.invalid/x.mp4';
 assert.equal((await call('poll',task)).status,502);
 assert.ok(calls.at(-1).url.endsWith('/'+task.id));
 assert.equal(calls.filter(c=>c.opt.method==='POST').length,1);
});
test('单 API Key 只发往 Replicate，验证、报价、创建、查询和保存',async()=>{
 const {call,task,calls,cloudStore}=await fixture();
 const apiKey='r8_syntheticTestKeyOnly';
 assert.equal((await call('bind',{region:'replicate',apiKey:'sk-unrelated-key'})).status,400);
 assert.equal((await call('bind',{region:'cn',apiKey})).status,400);
 const bound=await call('bind',{region:'replicate',apiKey});
 assert.equal(bound.status,200);
 assert.equal(calls.at(-1).url,'https://api.replicate.com/v1/account');
 assert.equal(calls.at(-1).opt.headers.authorization,'Bearer '+apiKey);
 const list=(await call('list')).data;
 assert.equal(list.price,35);
 assert.ok(!JSON.stringify([list,...cloudStore.data]).includes(apiKey));
 const job={...task,version:list.version};
 assert.equal((await call('create',job)).status,409);
 Object.assign(job,{confirm:'replicate:kling-v2.6:5:off',price:35});
 assert.equal((await call('create',job)).status,200);
 assert.equal(calls.at(-1).url,'https://api.replicate.com/v1/models/kwaivgi/kling-v2.6/predictions');
 assert.deepEqual(JSON.parse(calls.at(-1).opt.body).input,{prompt:task.prompt,duration:5,generate_audio:false,aspect_ratio:'16:9'});
 assert.equal((await call('poll',job)).data.state,'saved');
 assert.equal(calls.at(-2).url,'https://api.replicate.com/v1/predictions/pred42');
 assert.equal(calls.at(-1).opt.headers,undefined);
});
test('可灵直连单框接受完整凭证，原绑定方式仍可用',async()=>{
 const {call,calls}=await fixture();
 const saved=await call('bind',{region:'cn',apiKey:'Access Key: fake-access-only Secret Key: fake-secret-only'});
 assert.equal(saved.status,200);
 assert.match(calls.at(-1).url,/^https:\/\/api-beijing\.klingai\.com\//);
});
