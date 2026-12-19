import test from 'node:test';
import assert from 'node:assert/strict';
import {stagedApi} from '../worker/staged-api.js';
import {validateLesson} from '../worker/teaching-api.js';
import {courseByTopic,courseGaps,sourceCourse,makeCourse,readPhase,readSupport} from '../worker/studio/course.js';
import {adaptLesson,diagnose,quickLesson} from '../worker/studio/pedagogy.js';
import {classroomScene,fractionLesson} from '../worker/studio/classroom-scenes.js';
import {lessonPages} from '../worker/studio/deck.js';
import {roomData,roomCounts,roomDecision,roomRecord,readRoomRecord,followUpRoom,portableRoom} from '../worker/studio/room.js';
const brief={topic:'声音是怎样产生的？',grade:'小学四年级',subject:'科学',minutes:40};
const lesson=makeCourse(brief,courseByTopic(brief));
const data=roomData(lesson,brief);
const attempt={ok:9,total:20,reason:1,pass:16,again:18};
const themes=[['课堂手记','174638','FBF8EE','EFAD52','E3EDDF','SimSun','journal'],['版式','272321','FFF9EE','BD412B','F4DDCC','SimSun','folio']];
const units={科学:['声音的产生','水循环'],数学:['长方形的面积','长方形和正方形的面积'],英语:['What color is it?'],语文:['静夜思','春晓','咏鹅','登鹳雀楼','悯农其二','望庐山瀑布','江雪','绝句杜甫','山行']};
test('local sequences use real tasks, subject boundaries and all supported durations',()=>{
 for(const [subject,titles] of Object.entries(units))for(const topic of titles){
  const b={...brief,subject,topic};
  const unit=courseByTopic(b);
  assert(unit,topic);
  assert.equal(courseByTopic({...b,subject:'美术'}),null);
  for(let minutes=15;minutes<=120;minutes++){
   const p=validateLesson(makeCourse({...b,minutes},unit));
   assert.equal(p.phases.reduce((n,x)=>n+x.minutes,0),minutes);
   assert(p.phases.every(x=>x.minutes>0&&readPhase(x).question&&readPhase(x).answer),topic);
  }
  const p=makeCourse(b,unit),pages=lessonPages(p,b);
  assert.equal(pages.length,12,topic);
  assert.deepEqual(courseGaps(p),[]);
  assert(pages.every(x=>x.body.length<=95&&!x.shortened),topic);
  for(const [i,x] of p.phases.entries()){
   const task=pages[i*2+1],answer=pages[i*2+2];
   assert(task.body.includes(x.student));
   assert(!task.body.includes(answer.body));
   assert(task.notes.includes(answer.body));
   assert.equal(answer.body,readPhase(x).answer);
  }
  for(const theme of themes)for(const [i,page] of pages.entries()){
   const scene=classroomScene(page,i,pages.length,theme);
   for(const shape of scene.nodes){
    assert(shape.x>=0&&shape.y>=0&&shape.x+shape.w<=1280&&shape.y+shape.h<=720);
    if(shape.value)assert(shape.size>=24);
   }
  }
 }
 assert.equal(courseByTopic({...brief,topic:'声音在不同介质中的传播速度'}),null);
});
test('fallback and vague activity warnings are visible even with complete field names',()=>{
 const p=quickLesson(brief);
 assert(!diagnose(p,brief).find(x=>x.name==='活动与评价').ok);
 const edited=structuredClone(lesson);
 edited.phases[1].check='能正确回答问题。';
 assert(courseGaps(edited).length);
 edited.phases[1].check='请核对教师手册。';
 assert(!readPhase(edited.phases[1]).answer);
 assert(!lessonPages(edited,brief).some(page=>page.body.includes('教师手册')));
});
test('material-first drafts preserve original sentences, reject accidental truncation and show their origin',()=>{
 const b={...brief,topic:'观察春天',subject:'语文'};
 const p=makeCourse(b,sourceCourse('窗外的树梢泛了绿。\n燕子落在屋檐下。\n校门口的花开了。'));
 const slides=lessonPages(p,b);
 assert(slides.some(x=>x.body.includes('燕子落在屋檐下。')));
 assert.match(p.sources[0],/教师选取/);
 assert(!JSON.stringify(slides).includes('塑料直尺'));
 for(const input of ['只有一句。','甲。乙。丙。丁。戊。','甲'.repeat(61)+'。乙。'])assert.throws(()=>sourceCourse(input));
 const other=adaptLesson(p,{scene:'混龄课堂',level:'需要支持',size:'大班'}).lesson;
 assert.match(roomData(other,b).steps[0].student,/图画/);
 assert.equal(lessonPages(other,b)[1].body,readPhase(other.phases[0]).show);
});
test('anonymous evidence validation rejects fabricated, partial or impossible totals',()=>{
 assert.equal(roomCounts({...attempt,pass:0}).pass,0);
 for(const patch of [{total:0},{total:10000},{total:'20'},{ok:-1},{ok:21},{ok:1.5},{pass:null},{again:0},{again:21},{pass:19},{reason:4}])assert.throws(()=>roomCounts({...attempt,...patch}));
 const first=roomDecision(data,{total:20,ok:0,reason:1});
 assert.equal(first.rate,0);assert.equal(first.after,null);assert.match(first.second,/未记录/);
 assert.match(first.next,/全班/);assert.match(first.repair,/尺端/);
 const done=roomDecision(data,attempt);
 assert.equal(done.rate,45);assert.match(done.second,/89%/);assert.match(done.next,/结对/);
 assert.match(roomDecision(data,{...attempt,pass:18}).next,/迁移/);
 assert.match(roomDecision(data,{...attempt,reason:2}).repair,/依据/);
 assert.notEqual(done.retest,data.steps[data.exit].title);
});
test('an offline record is scoped to this lesson and ignores text or scores in the file',()=>{
 const record=roomRecord(data,attempt);record.note='forged';record.counts.score=100;
 assert.deepEqual(readRoomRecord(data,record),attempt);
 for(const field of ['grade','title','subject','format','key'])assert.throws(()=>readRoomRecord(data,{...record,[field]:'wrong'}));
 const revised=structuredClone(data);
 revised.steps[0].teacher='已改写';
 assert.throws(()=>readRoomRecord(revised,record));
 const clone=structuredClone(lesson);clone.reflection.push('私有反思记录');clone.sources.push('私有原文');
 const output=portableRoom(roomData(clone,brief));
 assert(!output.includes('私有反思记录')&&!output.includes('私有原文'));
});
test('three-minute follow-up uses evidence but excludes class figures and keeps the parent intact',()=>{
 const before=structuredClone(data);
 const short=followUpRoom(data,attempt);
 assert.deepEqual(before,data);
 assert.equal(short.steps.reduce((s,x)=>s+x.minutes,0),3);
 assert.equal(short.steps[2].title,readSupport(lesson).test);
 assert.equal(short.steps[1].tool,'ruler');
 assert(!JSON.stringify(short).includes('45%'));
 assert.match(followUpRoom(data,{...attempt,pass:18}).steps[1].title,/改一个条件/);
 const b={...brief,topic:'认识分数',subject:'数学'};
 const fraction=roomData(fractionLesson(b),b);
 assert(fraction.steps.some(x=>x.tool==='fraction'));
 assert(followUpRoom(fraction,attempt).steps.every(x=>x.title&&x.student));
});
test('standalone classroom escapes embedded document markup and uses no network dependencies',()=>{
 const unsafe='</script><img src=x onerror=window.bad=1>\u2028';
 const html=portableRoom({...data,title:unsafe});
 assert.equal(html.match(/<\/script>/g).length,1);
 assert(!html.includes(unsafe));assert(!html.includes('src="https://'));assert(!html.includes('fetch('));
 new Function(html.split('<script>').slice(1).join('<script>').split('</script>')[0]);
});
test('the model receives the actual completed task and check at assessment time, separate from its instructions',async t=>{
 let body;
 t.mock.method(globalThis,'fetch',async(url,opts)=>{
  body=JSON.parse(opts.body);
  const content=Object.fromEntries(['assessment','differentiation','board','homework','reflection','sources'].map(k=>[k,lesson[k]]));
  return Response.json({choices:[{message:{content:JSON.stringify(content)}}]});
 });
 const outline={...lesson,phases:lesson.phases.map(x=>({name:x.name,minutes:x.minutes,purpose:'观察'}))};
 const res=await stagedApi(new Request('https://q.test/api/lesson/finish',{method:'POST',headers:{origin:'https://q.test'},body:JSON.stringify({brief,outline,previous:lesson.phases})}),{LLM_API_KEY:'test',LLM_MODEL:'deepseek-v4-flash',LLM_BASE_URL:'https://api.deepseek.com'});
 assert.equal(res.status,200);
 const user=JSON.parse(body.messages[1].content);
 assert.equal(user.previous.at(-1).check,lesson.phases.at(-1).check);
 assert.match(body.messages[0].content,/复测要点/);
 assert(!body.messages[0].content.includes('鼓槌'));
});
