import test from 'node:test';
import assert from 'node:assert/strict';
import {draftFaults,planFaults,teachingGuide} from '../pptmaster-service/instruction.mjs';
import {fractionLesson} from '../pptmaster-service/classroom-scenes.mjs';
import {classroomPage} from '../pptmaster-service/classroom-draft.mjs';
const page={title:'观察',visual:'diagram',visualBrief:'相同整体的两条纸带',projectedText:'哪一条涂了四分之一？'};
const plan={pages:[page]};
const check=(fragment,body='圈出四分之一')=>draftFaults(plan,new Map([[1,{svg:'<svg><g id="main-visual" data-pptx-bounds="60 90 900 450">'+fragment+'</g><rect/><circle/><path/><text>'+body+'</text></svg>',notes:'先等学生作答，再验证。'}]]));
test('empty visual groups, unrelated shapes and projected lecture directions fail inspection',()=>{
 assert.equal(check('<rect/>').length,1);
 assert.equal(check('<g><rect/><path/></g><circle/>').length,0);
 assert.equal(check('<image/>').length,0);
 assert.equal(check('<image/>','引导学生独立思考').length,1);
 assert.equal(planFaults(plan).length,0);
 assert.ok(planFaults({pages:[page,page]}).length);
 assert.ok(planFaults({pages:[{...page,projectedText:'小组讨论'}]}).length);
});
test('math example keeps same-scale diagrams and postpones answer',()=>{
 const brief={subject:'数学',topic:'分数的初步认识',minutes:40};
 const job={brief,lesson:fractionLesson(brief),count:8};
 assert.match(teachingGuide(brief.subject),/等长条形图/);
 assert.match(classroomPage(job,5).svg,/哪一个大/);
 assert.doesNotMatch(classroomPage(job,7).svg,/1\/3 比/);
 assert.match(classroomPage(job,8).svg,/1\/3 比/);
});
