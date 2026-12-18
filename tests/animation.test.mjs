import test from 'node:test';
import assert from 'node:assert/strict';
import {validateShot,shots,fractions} from '../worker/classroom/director.js';
import {segments} from '../worker/classroom/segments.js';
import worker from '../worker/index.js';

test('分镜使用当前讲稿，保留两种分数和提问停顿',()=>{
 assert.deepEqual(fractions('平均分成四份，取两份'),[[2,4]]);
 assert.deepEqual(fractions('三分之一和1/6哪个大？'),[[1,3],[1,6]]);
 const text='将纸带平均分成四份。1/4和2/4哪条更长？';
 const list=shots({text,title:'纸带',body:'1/2'});
 assert.deepEqual(list.map(s=>s.line),segments(text));
 assert.equal(list.at(-1).question,true);
 assert.equal(list[0].kind,'strip');
 assert.deepEqual(list[0].values,[[1,4],[2,4]]);
 assert.equal(shots({text:'纸带1/0',title:'纸带'})[0].kind,'story');
});
test('不同教案选择不同演示并允许教师切换',()=>{
 for(const [text,kind] of [['木块和石块，谁会沉下去？','tank'],['水循环','cycle'],['种子萌发','sprout'],['地球绕太阳','orbit'],['古诗里的月光','read'],['新的问题','story']]){
  assert.equal(shots({title:'观察',text})[0].kind,kind);
  assert.equal(shots({title:'观察',text,scene:{kind:'story'}})[0].kind,'story');
 }
});
test('只允许结构化演示，拒绝缺失分镜、非法动作与越界路径',()=>{
 const scene={kind:'sketch',text:'水往低处流。',paths:[['线',[5,10,90,50],'#235932','',0,0,0]]};
 assert.equal(validateShot(scene).paths[0][0],'线');
 for(const bad of [{kind:'__proto__'},{text:'？'},{paths:[]},{paths:[['线',[0,120,1,4]]]},{actors:[['script',5,2]]}]){
  assert.throws(()=>validateShot({...scene,...bad}));
 }
});
test('动画导演单独请求结构化 JSON，资料和指令分开',async t=>{
 let sent;
 t.mock.method(globalThis,'fetch',async(url,r)=>{
  sent=JSON.parse(r.body);
  return Response.json({choices:[{message:{content:'{"scenes":[]}'}}]});
 });
 const res=await worker.fetch(new Request('https://example.org/api/chat',{method:'POST',headers:{origin:'https://example.org'},body:JSON.stringify({mode:'animation',context:'课堂资料',messages:[{role:'user',content:'输出 JSON'}]})}),{LLM_API_KEY:'mock',LLM_BASE_URL:'https://api.deepseek.com',LLM_MODEL:'deepseek-flash'});
 assert.equal(res.status,200);
 assert.equal(sent.response_format.type,'json_object');
 assert.match(sent.messages[0].content,/scenes/);
 assert.doesNotMatch(sent.messages[0].content,/课堂资料/);
 assert.match(sent.messages[1].content,/课堂资料/);
});
