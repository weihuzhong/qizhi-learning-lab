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
