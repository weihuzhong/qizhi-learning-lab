import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
import {createCredentialVault} from '../server/user-model.js';
import {createAppApi} from '../server/app-api.js';
class Store{data=new Map();n=0;async get(k){return structuredClone(this.data.get(k)?.data??null)}async getWithMetadata(k){return structuredClone(this.data.get(k)??null)}async setJSON(k,data,o={}){const old=this.data.get(k);if(o.onlyIfNew&&old||o.onlyIfMatch&&old?.etag!==o.onlyIfMatch)return {modified:false};this.data.set(k,{data:structuredClone(data),etag:String(++this.n)});return {modified:true}}async delete(k){this.data.delete(k)}}
const request=(path,body,cookie='',extra={})=>new Request('https://qizhi.test/api/'+path,{method:body===undefined?'GET':'POST',headers:{origin:'https://qizhi.test',cookie,'content-type':'application/json',...extra},...(body===undefined?{}:{body:JSON.stringify(body)})});
const run=async(api,path,body,cookie,extra)=>{const r=await api(request(path,body,cookie,extra));return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]}};
const register=(api,name)=>run(api,'cloud/register',{username:name,password:'only-test-password-123'});
const vaultSecret='test-only-vault-secret-with-at-least-32-characters';
const creds={apiKey:'r8_syntheticTestKeyOnly'};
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
 const call=(op,body={},account=a)=>run(api,'cloud/seedance/'+op,{owner:account.data.user.id,...body},account.cookie);
 const version=(await call('bind',creds)).data.version;
 const task={id:randomUUID(),version,preset:'standard',duration:5,confirm:'replicate:seedance-2.0:720p:5:off',price:90,prompt:'水面泛起涟漪',lesson:'f'.repeat(64),title:'水循环',page:1,limit:1};
 return {...Object.assign(f,{api,a,b,call,task}),f};
}
test('Seedance 单密钥只读验证、加密保存、确认报价和登录保护',async()=>{
 const {call,api,a,task,calls,cloudStore}=await fixture();
 assert.equal(calls[0].opt.method,'GET');
 assert.equal(calls[0].url,'https://api.replicate.com/v1/account');
 assert.equal(calls[0].opt.headers.authorization,'Bearer '+creds.apiKey);
 const dump=JSON.stringify([...cloudStore.data]);assert.ok(!dump.includes(creds.apiKey));
 assert.equal((await run(api,'cloud/seedance/create',task)).status,401);
 assert.equal((await run(api,'cloud/seedance/bind',creds,a.cookie,{origin:'https://wrong.test'})).status,403);
 assert.equal((await call('create',{...task,confirm:''})).status,409);
 assert.equal((await call('create',{...task,price:1})).status,409);
 assert.equal(calls.length,1);
});
test('Seedance 任务并发去重、上限控制、分块保存与跨账号隔离',async()=>{
 const {call,task,calls,api,a,b,media}=await fixture();
 const pair=await Promise.all([call('create',task),call('create',task)]);
 assert.deepEqual(pair.map(r=>r.status).sort(),[200,409]);
 assert.equal((await call('create',{...task,id:randomUUID(),page:2})).status,409);
 assert.equal(calls.filter(c=>c.opt.method==='POST').length,1);
 assert.equal(calls[1].url,'https://api.replicate.com/v1/models/bytedance/seedance-2.0/predictions');
 assert.deepEqual(JSON.parse(calls[1].opt.body).input,{prompt:task.prompt,duration:5,aspect_ratio:'16:9',resolution:'720p',generate_audio:false});
 const job=(await call('poll',task)).data;
 assert.equal(job.parts,2);assert.equal(job.state,'saved');
 assert.equal(calls.at(-1).opt.headers,undefined);
 assert.equal((await call('file',task,b)).status,404);
 assert.equal((await call('unbind')).status,200);
 const r=await api(request('cloud/seedance/file',{owner:a.data.user.id,id:task.id},a.cookie));
 assert.deepEqual(Buffer.from(await r.arrayBuffer()),media);
 await call('remove',task);assert.equal((await call('list')).data.items.length,0);
});
test('超时不重试，不接受旧版价格与其他模型',async()=>{
 const {call,task,calls,f,api,a}=await fixture();
 assert.equal((await run(api,'cloud/kling/create',{...task,owner:a.data.user.id},a.cookie)).status,409);
 for(const bad of [{preset:'bad'},{price:35},{duration:25},{confirm:'replicate:kling-v2.6:5:off'}]){
  assert.equal((await call('create',{...task,...bad})).status,409);
 }
 f.timeout=true;
 assert.equal((await call('create',task)).status,502);
 assert.equal((await call('list')).data.items[0].state,'unknown');
 assert.equal((await call('create',{...task,id:randomUUID()})).status,409);
 assert.equal(calls.filter(c=>c.opt.method==='POST').length,1);
});
test('不同档位按时长核对价格，密钥不发送给文件地址',async()=>{
 const {call,task,calls}=await fixture();
 assert.equal((await call('bind',{apiKey:'sk-unrelated-key'})).status,400);
 for(const [preset,model,resolution,duration,price] of [
  ['fast','seedance-2.0-fast','720p',10,150],['preview','seedance-2.0-fast','480p',15,105],['hd','seedance-2.0','1080p',5,225]
 ]){
  const job={...task,id:randomUUID(),preset,duration,price,confirm:'replicate:'+model+':'+resolution+':'+duration+':off'};
  assert.equal((await call('create',job)).status,200);
  assert.equal(calls.at(-1).url,'https://api.replicate.com/v1/models/bytedance/'+model+'/predictions');
  assert.deepEqual(JSON.parse(calls.at(-1).opt.body).input,{prompt:task.prompt,duration,aspect_ratio:'16:9',resolution,generate_audio:false});
  assert.equal((await call('poll',job)).data.state,'saved');
  assert.equal(calls.at(-1).opt.headers,undefined);
  await call('remove',job);
 }
});
test('原直连密钥仅可查询历史任务，拒绝未知媒体域和新扣费',async()=>{
 const {call,task,calls,f,cloudStore,a}=await fixture();
 const id=a.data.user.id,vault=createCredentialVault(vaultSecret,'qizhi-kling-v1');
 const fingerprint=createHash('sha256').update('cn:legacy').digest('hex');
 const sealed=vault.seal(JSON.stringify({ak:'legacy',sk:'secret',region:'cn'}),id);
 await cloudStore.setJSON('kling-credentials/'+id,{fingerprint,sealed,region:'cn',version:task.version});
 await cloudStore.setJSON('kling-jobs/'+id,[{id:task.id,account:fingerprint,state:'pending'}]);
 assert.equal((await call('bind',creds)).status,409);
 assert.equal((await call('create',task)).status,409);
 f.cdn='https://untrusted.invalid/x.mp4';
 assert.equal((await call('poll',task)).status,502);
 assert.ok(calls.at(-1).url.endsWith('/'+task.id));
 f.cdn=null;
 assert.equal((await call('poll',task)).data.state,'saved');
 assert.equal((await call('bind',creds)).status,200);
 assert.equal((await call('list')).data.items[0].state,'saved');
 assert.equal(calls.filter(c=>c.opt.method==='POST').length,0);
});
