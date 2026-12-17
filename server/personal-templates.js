import {createHash,randomUUID} from 'node:crypto';

// The private bucket accepts 4 MB per signed request. Keep personal files in
// a reserved, non-team folder (real team ids are 24 hex characters).
const partSize=3000000;
const maxSize=48*1024*1024;
const fail=(message,status=400)=>{throw Object.assign(Error(message),{status})};
export async function personalTemplates({store,req,url,user,update,throttle,reply}){
 const params=url.searchParams,uid=user.id,key='personal-templates/'+uid;
 if(params.get('owner')!==uid)fail('登录账号已变化，请重新登录后再试。',403);
 const path=url.pathname;
 const list=async()=>await store.get(key,{type:'json'})||[];
 const folder=id=>'team-originals/personal-templates/'+uid+'/'+id+'/';
 const cleanup=async(id,count)=>{
  for(let i=0;i<count;i++)await store.delete(folder(id)+i);
 };
 if(req.method==='GET'){
  const items=await list();
  if(path==='/api/cloud/templates')return reply({items});
  if(path!=='/api/cloud/templates/file')fail('模板接口不存在',404);
  const item=items.find(t=>t.id===params.get('id'));
  if(!item)fail('模板不存在或已移除。',404);
  const parts=[];
  for(let i=0;i<item.count;i++){
   const data=await store.get(folder(item.id)+i,{type:'arrayBuffer'});
   if(!data)fail('模板未读取完整，请重试。',503);
   parts.push(Buffer.from(data));
  }
  const file=Buffer.concat(parts);
  if(createHash('sha256').update(file).digest('hex')!==item.hash)fail('模板校验失败，请重试。',503);
  return new Response(file,{headers:{'content-type':'application/octet-stream','cache-control':'private, no-store','x-content-type-options':'nosniff'}});
 }
 if(req.method!=='POST')fail('请使用 POST',405);
 await throttle(uid,'personal-template',50);
 if(path==='/api/cloud/templates/delete'){
  const id=params.get('id');
  let removed;
  const items=await update(key,old=>{
   removed=old?.find(t=>t.id===id);
   if(!removed)fail('模板不存在或已移除。',404);
   return old.filter(t=>t.id!==id);
  });
  await cleanup(id,removed.count);
  return reply({items});
 }
 if(path!=='/api/cloud/templates/file')fail('模板接口不存在',404);
 const name=params.get('name')?.trim(),kind=params.get('kind'),pages=Number(params.get('pages'));
 if(!name||name.length>200||/[\x00-\x1f/\\]/.test(name)||!['converted','pptx'].includes(kind)||!Number.isInteger(pages)||pages<1||pages>500)fail('模板资料不完整。');
 const bytes=Buffer.from(await req.arrayBuffer());
 if(bytes.length<4||bytes.length>maxSize||kind==='pptx'&&(bytes.length>30*1024*1024||bytes.readUInt32LE(0)!==0x04034b50))fail('模板文件格式或大小有误。');
 if(kind==='converted'){
  let data;
  try{data=JSON.parse(bytes.toString())}catch{fail('模板内容无效。')}
  if(data?.converted!==true||!Array.isArray(data.slides)||data.slides.length!==pages||
   data.slides.some((s,i)=>s?.i!==i||!Array.isArray(s.lines)||s.lines.length>600||typeof s.data!=='string'||!s.data.startsWith('data:image/jpeg;base64,')||!s.title||!s.main||!(s.width>0&&s.height>0)))fail('模板内容不完整。');
 }
 const hash=createHash('sha256').update(bytes).digest('hex');
 const current=await list();
 if(current.some(t=>t.hash===hash))return reply({items:current,id:current.find(t=>t.hash===hash).id});
 const id=randomUUID(),count=Math.ceil(bytes.length/partSize);
 const item={id,hash,name,kind,pages,count,size:bytes.length,createdAt:new Date().toISOString()};
 let written=0;
 try{
  for(let i=0;i<count;i++){
   await store.set(folder(id)+i,Uint8Array.from(bytes.subarray(i*partSize,(i+1)*partSize)).buffer,{onlyIfNew:true});
   written++;
  }
  const items=await update(key,old=>{
   const records=old||[];
   if(records.some(t=>t.hash===hash))return records;
   if(records.length>=100||records.reduce((n,t)=>n+t.size,bytes.length)>512*1024*1024)fail('个人模板库空间已满，请先移除不用的模板。',409);
   return [item,...records];
  });
  const saved=items.find(t=>t.hash===hash);
  if(saved.id!==id)await cleanup(id,written);
  return reply({items,id:saved.id});
 }catch(e){
  // A database timeout can happen after commit. Do not remove a referenced file.
  if(written<count||!(await list()).some(t=>t.id===id))await cleanup(id,written);
  throw e;
 }
}
