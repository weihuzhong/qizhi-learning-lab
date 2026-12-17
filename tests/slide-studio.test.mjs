import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonPages} from '../worker/studio/deck.js';
import {templateCatalog,templateLesson} from '../worker/template-catalog.js';
import {classroomScene,fractionLesson} from '../worker/studio/classroom-scenes.js';
import {parseStory} from '../worker/studio/instruction.js';
import worker from '../worker/index.js';
const theme=['自然探索','123F36','F4F6EC','E5A847','D8EADC','Microsoft YaHei'];
const brief={grade:'小学三年级',subject:'数学',topic:'分数的初步认识',minutes:40};
test('classroom examples retain student tasks and visibly bounded elements',()=>{
 const lessons=[...templateCatalog.map(t=>templateLesson(t)),fractionLesson(brief)];
 for(const p of lessons){
  const pages=lessonPages(p,brief);
  for(const [i,page] of pages.entries()){
   assert.ok(page.body&&page.notes&&page.body.length<=95);
   assert.doesNotMatch(page.body,/教师指导|建议同纸测试|引导学生/);
   const {nodes}=classroomScene(page,i,pages.length,theme);
   for(const a of nodes)assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=1280&&a.y+a.h<=720);
  }
 }
});
test('fraction diagrams change one variable and do not substitute unrelated topics',()=>{
 const lesson=fractionLesson(brief);
 assert.equal(lesson.phases.reduce((n,p)=>n+p.minutes,0),40);
 const pages=lessonPages(lesson,brief);
 const pairs=pages.slice(4,6).map((p,i)=>classroomScene(p,i+4,8,theme).nodes.filter(n=>n.h===78&&n.c===theme[3]).map(n=>n.w));
 assert.deepEqual(pairs,[[494,247],[494,494]]);
 assert.equal(fractionLesson({...brief,topic:'分数除法'}),undefined);
 assert.equal(fractionLesson({...brief,subject:'语文'}),undefined);
});
test('story preview rejects incorrect counts, empty tasks, duplicate pages and teacher cues',()=>{
 const one={title:'思考',body:'用图说明理由。',notes:'请学生指出哪两条纸带的长度相同。'};
 const parse=(pages,count=pages.length)=>parseStory(JSON.stringify({pages}),count);
 assert.throws(()=>parse([one],2));
 for(const body of ['小组讨论','引导学生提问','参考答案：选A',one.body])assert.throws(()=>parse([one,{...one,body}]));
 const data=parse([one,{...one,layout:'推理图',body:'切分\n对齐\n比较'}]);
 assert.equal(data[0].layout,'封面');assert.equal(data[1].layout,'推理图');
});
test('structured DeepSeek call carries teaching rubric, subject and untrusted material separately',async t=>{
 let sent;
 t.mock.method(globalThis,'fetch',async(url,r)=>{
  sent=JSON.parse(r.body);
  return Response.json({choices:[{message:{content:'{"pages":[]}'}}]});
 });
 const response=await worker.fetch(new Request('https://example.org/api/chat',{method:'POST',headers:{origin:'https://example.org'},body:JSON.stringify({mode:'story',subject:'数学',context:'一段用户课文',messages:[{role:'user',content:'只返回 JSON'}]})}),{LLM_API_KEY:'mock',LLM_BASE_URL:'https://api.deepseek.com',LLM_MODEL:'deepseek-flash'});
 assert.equal(response.status,200);
 assert.equal(sent.response_format.type,'json_object');
 assert.match(sent.messages[0].content,/等长条形图/);assert.doesNotMatch(sent.messages[0].content,/一段用户课文/);
 assert.equal(sent.messages[1].role,'user');
});
test('instant covers retain editable lesson text in four distinct layouts',()=>{
 const pages=lessonPages(fractionLesson(brief),brief);
 const covers=new Set();
 for(const style of ['folio','lecture','landscape','primary']){
  for(const [i,page] of pages.entries()){
   const {nodes}=classroomScene(page,i,pages.length,[...theme,style]);
   for(const a of nodes)assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=1280&&a.y+a.h<=720);
   if(i===0){
    assert.ok(nodes.some(n=>n.value===page.title));
    assert.ok(nodes.some(n=>n.value===page.body));
    covers.add(JSON.stringify(nodes));
   }
  }
 }
 assert.equal(covers.size,4);
});
