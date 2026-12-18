import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {segments} from '../worker/classroom/segments.js';
import {classroomScript} from '../worker/studio/virtual-classroom.js';
import {lessonPages} from '../worker/studio/deck.js';
import {fractionLesson} from '../worker/studio/classroom-scenes.js';
const bundle=await build({entryPoints:['worker/classroom/speech.js'],format:'esm',loader:{'.txt':'text'},write:false,bundle:true});
const {spoken,phonemes}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
test('课堂讲稿按课件顺序保留课堂问题、分数解释与当前编辑内容',()=>{
 const b={topic:'认识分数',subject:'数学',minutes:40},lesson=fractionLesson(b),pages=lessonPages(lesson,b);
 pages[6].body='拿出你的练习本。';
 const scripts=classroomScript(lesson,pages);
 assert.equal(scripts.length,pages.length);
 assert.match(scripts[1],/两条纸带都涂了一半吗/);
 assert.match(scripts[3],/分母记录/);
 assert.match(scripts[6],/练习本/);
 assert.doesNotMatch(scripts.join(''),/观察依据|请学生|分钟/);
 for(const script of scripts)for(const line of segments(script)){
  const {phones,tones}=phonemes(line);assert.equal(phones.length,tones.length);
 }
});
test('数字和运算符作为数学内容读出',()=>{
 assert.equal(spoken('1/4＜1/2'.replace('＜','<')),'四分之一小于二分之一');
 assert.equal(spoken('12.35%'),'百分之十二点三五');
 assert.equal(spoken('1001-2=999'),'一千零一减二等于九百九十九');
 assert.doesNotThrow(()=>phonemes('对吗？！'));
});
test('字幕按问句和短句切分，不丢失内容',()=>{
 const text='仔细观察这两条一样长的纸带，能不能找到这两条纸带上涂色部分的区别？请你说出理由。';
 const parts=segments(text);
 assert.ok(parts.every(p=>p.length<=28));assert.equal(parts.join(''),text);
 assert.ok(parts.some(p=>p.endsWith('？')));
});
