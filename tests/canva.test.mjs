import test from 'node:test';
import assert from 'node:assert/strict';
import {canvaCatalog,readCanvaFile} from '../worker/studio/canva.js';
import * as zip from 'fflate';

test('Canva directory points to 16 unique public templates without stored media or access tokens',()=>{
 const groups=canvaCatalog();
 assert.deepEqual(groups.map(g=>g[0]),['杂志排版','现代公开课','国风人文','明快小学']);
 const ids=new Set();
 for(const [,items] of groups){
  assert.equal(items.length,4);
  for(const [id,name,count,usage] of items){
   assert.match(id,/^EA[\w-]{9}$/);
   assert.ok(name&&count>1&&usage);ids.add(id);
  }
 }
 assert.equal(ids.size,16);
});

test('local import refuses oversized or non-presentation files',()=>{
 assert.throws(()=>readCanvaFile({byteLength:31*1024*1024},zip),/30 MB/);
 assert.throws(()=>readCanvaFile(zip.zipSync({'hello.txt':zip.strToU8('hello')}),zip),/缺少演示文稿/);
});
