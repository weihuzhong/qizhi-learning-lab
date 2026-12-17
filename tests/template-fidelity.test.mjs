import {test} from 'node:test';
import assert from 'node:assert/strict';
import {templateFont,nativeTemplatePlan,pdfPictures,pageWarnings,nativeDesign} from '../worker/studio/template-fidelity.js';
import {DOMParser,XMLSerializer} from '@xmldom/xmldom';

test('style inference uses the actual PDF runs and flags unknown substitutes',()=>{
 assert.equal(templateFont('ABCXYZ+SourceHanSerifSC-Bold').face,'Noto Serif CJK SC');
 assert.equal(templateFont('TimesNewRomanPS-ItalicMT').italic,true);
 assert.equal(templateFont('RandomBrandFont').substitute,true);
 assert.equal(templateFont('NotoSansSC-Regular').face,'Noto Sans CJK SC');
});

test('native templates can rotate layouts and override a single lesson page',()=>{
 const slides=['封面','首节','观点','致谢'].map((text,i)=>({title:{text},main:{},i}));
 const pages=Array.from({length:4},()=>({body:'一段课文'}));
 const plan=nativeTemplatePlan(slides,pages,{picks:new WeakMap([[pages[3],1]])});
 assert.deepEqual(plan.map(s=>s.i),[0,1,2,1]);
});

test('check flags new text over photos, original overlays are allowed',()=>{
 const lib={OPS:{paintImageXObject:1},Util:{}};
 const pictures=pdfPictures({fnArray:[1]},lib,{transform:[60,0,0,-50,130,90],width:200,height:100});
 assert.deepEqual(pictures,[{x:130,y:40,w:60,h:50}]);
 const box={x:140,y:50,w:40,h:25,size:8,value:'test'};
 const page={width:200,height:100,lines:[{...box,x:0,substitute:true}],pictures};
 const warnings=pageWarnings(page,[box]);
 assert.ok(warnings.includes('文字可能遮挡配图'));
 assert.ok(warnings.includes('部分字体使用近似字形'));
 assert.deepEqual(pageWarnings({...page,lines:[box]},[box]),[]);
 assert.ok(pageWarnings(page,[box,box]).includes('文字区域交叠'));
 assert.ok(pageWarnings(page,[{...box,x:170}]).includes('文字超出页面'));
});

test('native master copy retains internal design relationships without external resources',()=>{
 const parser=new DOMParser(),serializer=new XMLSerializer();
 const read=s=>parser.parseFromString(s,'application/xml');
 const files={
 'ppt/slides/_rels/slide1.xml.rels':'<Relationships><Relationship Id="rId1" Type="r/slideLayout" Target="../slideLayouts/l.xml"/></Relationships>',
 'ppt/slideLayouts/l.xml':'<layout/>',
 'ppt/slideLayouts/_rels/l.xml.rels':'<Relationships><Relationship Id="rId2" Type="r/slideMaster" Target="../slideMasters/m.xml"/><Relationship Id="rId3" Type="r/image" TargetMode="External" Target="https://example.org/image"/></Relationships>',
 'ppt/slideMasters/m.xml':'<master/>',
 'ppt/slideMasters/_rels/m.xml.rels':'<Relationships><Relationship Id="rId1" Type="r/theme" Target="../theme/t.xml"/></Relationships>',
 'ppt/theme/t.xml':'<theme name="Original"/>'
 };
 const all=(doc,name)=>Array.from(doc.getElementsByTagNameNS('*',name));
 const source={files,xml:path=>read(files[path]),all,relNS:'r'};
 const out={},parse=key=>read(key.endsWith('.rels')?'<Relationships/>':'<presentation xmlns="urn:p"><sldMasterIdLst/></presentation>');
 const save=(key,doc)=>{out[key]=serializer.serializeToString(doc)};
 const rels=read(files['ppt/slides/_rels/slide1.xml.rels']);
 const design=nativeDesign(source,out,parse,save,read('<Types/>'));
 assert.equal(design.apply({path:'slide1.xml'},rels),true);
 design.finish();
 assert.ok(out['ppt/theme/source2.xml'].includes('Original'));
 assert.doesNotMatch(JSON.stringify(out),/example\.org/);
 assert.match(serializer.serializeToString(rels),/slideLayouts\/source0.xml/);
});
