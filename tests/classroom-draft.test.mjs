import assert from 'node:assert/strict';
import test from 'node:test';
import { classroomPage } from '../pptmaster-service/classroom-draft.mjs';
import { templateCatalog, templateLesson } from '../worker/template-catalog.js';

test('reading lesson keeps the story sequence and hides the answer in notes', () => {
  const template = templateCatalog.find(entry => entry.id === 'reading');
  const job = {
    lesson: templateLesson(template),
    brief: { grade: template.grade, subject: template.subject },
    count: 8,
  };
  const page = number => classroomPage(job, number);
  assert.match(page(2).svg, /两次检查工具清单/);
  assert.match(page(4).svg, /文中的事实/);
  assert.match(page(4).svg, /从来不犯错/);
  assert.doesNotMatch(page(4).svg, /超出了文本/);
  assert.match(page(4).notes, /超出了文本/);
  assert.match(page(7).svg, /因为/);
  assert.doesNotMatch(page(1).svg, /<image/);
  const custom = {...job,lesson:{...job.lesson,title:'独立备课',phases:[{...job.lesson.phases[0],name:'导入'}]}};
  assert.match(classroomPage(custom,1).svg, /独立备课/);
  assert.doesNotMatch(classroomPage(custom,1).svg, /<image/);
});
