import test from 'node:test';
import assert from 'node:assert/strict';
import {templateInput,templateLines,separateInk,convertedDeck} from '../worker/studio/template-conversion.js';

test('template selection permits one PDF or PPTX or a batch of images within limits',()=>{
 const files=(...names)=>names.map(name=>({name,size:1024}));
 assert.equal(templateInput(files('课件.PDF')),'pdf');
 assert.equal(templateInput([{name:'大课件.pdf',size:85*1024*1024}]),'pdf');
 assert.equal(templateInput(files('课件.Pptx')),'pptx');
 assert.equal(templateInput(files('1.PNG','2.jpg','3.JPEG','4.webp')),'images');
 for(const list of [files('a.exe'),files('a.pdf','b.jpg'),files('a.pdf','b.pdf'),Array(31).fill({name:'a.png',size:1}),[{name:'a.pdf',size:257*1024*1024}]]){
  assert.throws(()=>templateInput(list),/请/);
 }
});

test('Chinese glyphs in PDF lines become editable text without joining unrelated columns',()=>{
 const item=(str,x,y)=>({str,width:20,transform:[20,0,0,-20,x,y]});
 const result=templateLines([item('教',20,70),item('案',40,70),item('课',250,70),item('堂',270,70),item('内容',20,150)],{scale:1},(_,m)=>m);
 assert.deepEqual(result.map(l=>l.text),['教案','课堂','内容']);
 assert.equal(result[0].w,40);
});

test('scanned text is separated from its background before export',()=>{
 const data=new Uint8ClampedArray(12*12*4).fill(255);
 data.set([10,20,30,255],(6*12+6)*4);
 const ctx={canvas:{width:12,height:12},getImageData:()=>({data}),putImageData(){}};
 const line={x:2,y:2,w:7,h:7};
 assert.ok(separateInk(ctx,line,null));assert.equal(line.color,'0a141e');
 assert.ok(data.every(v=>v===255));
 assert.equal(separateInk(ctx,line,null),false);
});

test('original and remixed exports use separate native text objects and maintain page order',async()=>{
 const slides=[];
 globalThis.window={PptxGenJS:class {
  defineLayout(){}
  addSlide(){
   const slide={texts:[],addText(s){this.texts.push(s)},addImage({data}){this.image=data},addNotes(s){this.notes=s}};
   slides.push(slide);return slide;
  }
  write(){return slides}
 }};
 globalThis.document={createElement:()=>({getContext:()=>({measureText:()=>({width:42})})})};
 try{
  const line={text:'原稿',font:24,x:20,y:20,w:48,h:30,angle:0};
  const source={slides:['a','b'].map(data=>({data,width:960,height:540,lines:[line],title:line,main:{}}))};
  await convertedDeck(source);
  assert.deepEqual(slides.map(s=>s.image),['a','b']);
  assert.deepEqual(slides[0].texts,['原稿']);
  slides.length=0;
  await convertedDeck(source,[{title:'新标题',body:'新正文',notes:'讲课备注'}],{cover:1});
  assert.equal(slides[0].image,'b');
  assert.deepEqual(slides[0].texts,['新标题','新正文']);
  assert.equal(slides[0].notes,'讲课备注');
 }finally{delete globalThis.window;delete globalThis.document}
});

import {analyseTemplate,templatePlan,templateRegions} from '../worker/studio/template-layout.js';
const textLine=(text,cx,y,font,w)=>({text,x:cx-w/2,y:y-font*.6,w,h:font*1.2,font,color:'272220'});
function sheet(lines){return {width:1440,height:810,lines,title:lines[0],main:lines[1]}}
const cover=sheet([textLine('CLASSROOM PRESENTATION',720,239,42,600),textLine('课堂展示通用课件',720,347,128,1024),
 ...['教育','课件','汇报','展示'].map((s,i)=>textLine(s,570+i*100,460,32,64)),textLine('主讲人：张小可',720,577,25,180)]);
const trio=sheet([textLine('作业概况',720,104,68,272),textLine('Operation overview',720,164,21,190),
 ...[322,720,1118].flatMap((x,i)=>[textLine('主要内容',x,i===1?627:578,28,112),
 textLine('第一行文字',x,i===1?668:619,18,255),textLine('第二行文字',x,i===1?697:648,18,205)])]);
const inside=sheet([textLine('原始标题',720,117,59,230),textLine('教学内容',720,400,34,619)]);
const lesson=[{title:'生活中的物理现象',body:'八年级 · 物理\n40 分钟'},{title:'学习目标',body:'摩擦力：观察现象。\n杠杆：用实验解释。\n惯性：指出原理。'},{title:'小结',body:'请你举例解释。'}];
test('existing PDFs retain centered cover hierarchy and replace the speaker name',()=>{
 const boxes=templateRegions(cover,lesson[0],analyseTemplate(cover),0,true);
 assert.deepEqual(boxes.map(b=>b.value),['CLASSROOM PRESENTATION','生活中的物理现象','八年级 · 物理','40 分钟']);
 assert.equal(boxes[1].face,'Noto Serif CJK SC');assert.ok(boxes[1].size>100);
 assert.ok(boxes.every(b=>b.align==='center'&&Math.abs(b.x+b.w/2-720)<2));
 assert.ok(Math.abs(boxes.at(-1).y+boxes.at(-1).h/2-577)<2);
});
test('automatic selection and page overrides preserve the original staggered captions',()=>{
 const source={slides:[cover,trio,inside]};
 assert.deepEqual(templatePlan(source,lesson).map(x=>x.index),[0,1,2]);
 const picks=new WeakMap([[lesson[1],2]]);
 assert.equal(templatePlan(source,lesson,{picks})[1].index,2);
 const boxes=templateRegions(trio,lesson[1],analyseTemplate(trio),1,true);
 assert.equal(boxes.length,8);
 for(const [i,x] of [322,720,1118].entries()){
  const h=boxes[2+i*2],body=boxes[3+i*2];
  assert.equal(h.value,['摩擦力','杠杆','惯性'][i]);
  assert.ok(Math.abs(h.x+h.w/2-x)<2&&h.y>530&&h.y+h.h<=body.y);
  assert.ok(body.y+body.h<810);
 }
 assert.ok(boxes[4].y>boxes[2].y+40);
});
