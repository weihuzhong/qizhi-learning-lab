import test from 'node:test';
import assert from 'node:assert/strict';
import {adaptLesson,diagnose,quickLesson,standardsFor,matchContext} from '../worker/studio/pedagogy.js';
import {templateLesson,templateCatalog} from '../worker/template-catalog.js';
import {lessonPages} from '../worker/studio/deck.js';
const b={grade:'小学五年级',subject:'科学',topic:'模型设计与制作',minutes:40,resources:'无网络、仅黑板'};
const t=templateCatalog.find(v=>v.id==='reading');
test('matches a grade-specific source and abstains outside scope',()=>{
 const hits=standardsFor(b);
 assert.equal(hits.length,2);
 assert(hits.every(h=>h.page===103&&h.url.endsWith('#page=110')));
 assert.equal(standardsFor({...b,subject:'语文'}).length,0);
 assert.equal(standardsFor({...b,grade:'初中一年级'}).length,0);
 assert.equal(matchContext({...b,topic:'古诗赏析'}),'');
 assert.match(matchContext({...b,topic:'物体的沉与浮'}),/沉浮现象/);
});
test('adapts projection tasks without changing time, goals or source',()=>{
 const p=templateLesson(t);p.phases[0].teacher='投影材料照片，组织学生预测。';
 const next=adaptLesson(p,{screen:'仅黑板',network:'无网络',scene:'混龄课堂',size:'大班'});
 assert(next.changes.length>=3);assert.deepEqual(next.lesson.objectives,p.objectives);
 assert.deepEqual(next.lesson.phases.map(x=>x.minutes),p.phases.map(x=>x.minutes));
 assert.match(p.phases[0].teacher,/投影/);assert.doesNotMatch(next.lesson.phases[0].teacher,/投影/);
 assert(!diagnose(p,b).find(x=>x.name==='资源适配').ok);
 assert(diagnose(next.lesson,b).find(x=>x.name==='资源适配').ok);
});
test('offline starter uses the full available time across all supported durations',()=>{
 for(let minutes=15;minutes<=120;minutes++){
  const p=quickLesson({...b,minutes});
  assert(p.phases.every(x=>x.minutes>=1));
  assert.equal(p.phases.reduce((a,x)=>a+x.minutes,0),minutes);
 }
});
test('classroom slides preserve the question and hide checks from students',()=>{
 const pages=lessonPages(templateLesson(t),b);
 assert.equal(pages.length,8);
 assert.match(pages[3].title,/文中的事实/);
 assert.match(pages[3].body,/从来不犯错/);
 assert.doesNotMatch(pages[3].body,/超出了文本/);
 assert.match(pages[3].notes,/超出了文本/);
 assert.match(pages[6].body,/因为/);
});
test('every sample supports local presentation and structural review',()=>{
 for(const template of templateCatalog){
  const lesson=templateLesson(template);
  assert(lessonPages(lesson,b).every(p=>p.body&&p.title&&p.notes));
  assert.equal(diagnose(lesson,b).length,8);
 }
});
import {trialSummary} from '../worker/studio/pilot.js';
test('study summaries preserve failures and exclude incomplete times and absent ratings',()=>{
 const method='通用 AI';
 const entries=[{method,status:'完成',minutes:6,edits:1,score:4},{method,status:'失败',minutes:55,edits:0,score:null},{method,status:'完成',minutes:12,edits:2,score:null}];
 assert.deepEqual(trialSummary(entries)[1],{method,count:3,finished:2,time:'9',edits:'1.5',rating:'4'});
 assert.equal(trialSummary([])[0].time,'—');
});
import {installHome} from '../worker/studio/home.js';
import {extras} from '../worker/studio/files.js';
test('landing page starts with topic entry and does not advertise sample lessons or slides',()=>{
 const source=installHome.toString();
 const landing=source.slice(source.indexOf('home=()=>'),source.indexOf('const baseRender=render;'));
 assert.match(landing,/id="qTopic"/);
 assert.match(landing,/id="workflow"/);
 assert.doesNotMatch(landing,/data-case|gallery\(|qSlide|\.pptx|\.jpg|\.png/);
 assert.ok(!templateCatalog.some(t=>t.id==='science'));
 assert.ok(!extras.some(([name])=>/bridge|slide-\d+\.png/.test(name)));
});
