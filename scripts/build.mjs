import {build} from 'esbuild';
import {mkdir,writeFile,copyFile,readFile} from 'node:fs/promises';
const vendors={};
for(const [source,target] of [['pptxgen.bundle.js','pptx.js'],['docx.iife.js','docx.js']])vendors['/vendor/'+target]=await readFile('worker/vendor/'+source,'utf8');
const zipBundle=await build({stdin:{contents:"import * as fflate from 'fflate'; window.fflate=fflate;",resolveDir:process.cwd()},bundle:true,write:false,minify:true,format:'iife'});
vendors['/vendor/zip.js']=zipBundle.outputFiles[0].text;
await writeFile('worker/assets.js','export const vendorAssets='+JSON.stringify(vendors)+';\n');
const {default:worker}=await import('../worker/index.js');
await mkdir('public/vendor',{recursive:true});
for(const [route,file] of [['/','index.html'],['/design-preview','design-preview.html']]){
 const page=await worker.fetch(new Request('https://build.invalid'+route),{});
 if(!page.ok)throw Error('Page build failed: '+route);
 await writeFile('public/'+file,await page.text());
}
for(const [source,target] of [['pptxgen.bundle.js','pptx.js'],['docx.iife.js','docx.js']])await copyFile('worker/vendor/'+source,'public/vendor/'+target);

await writeFile('public/vendor/zip.js',vendors['/vendor/zip.js']);

await mkdir('public/media',{recursive:true});
await copyFile('worker/media/classroom-cover.jpg','public/media/classroom-cover.jpg');


await build({entryPoints:['worker/office-preview-frame.js'],outfile:'public/vendor/office-preview.js',bundle:true,minify:true,format:'iife',legalComments:'eof'});
await copyFile('worker/office-preview.html','public/office-preview.html');

import {extras} from '../worker/studio/files.js';
import {createHash} from 'node:crypto';
for(const [file,,source] of extras){await mkdir('public/'+file.slice(0,file.lastIndexOf('/')),{recursive:true});await copyFile(source,'public/'+file)}
const shell=['/','/vendor/pptx.js','/vendor/docx.js','/vendor/zip.js','/media/classroom-cover.jpg',...extras.filter(([file])=>file.startsWith('media/')).map(([file])=>'/'+file)];
const digest=createHash('sha256');
for(const route of shell)digest.update(await readFile('public'+(route==='/'?'/index.html':route)));
const sw=await readFile('worker/studio/offline.js','utf8');
await writeFile('public/sw.js','const version="qizhi-shell-'+digest.digest('hex').slice(0,16)+'",shell='+JSON.stringify(shell)+';\n'+sw);
import {buildPortable} from './portable.mjs';
await buildPortable();

for(const name of ['voice-worker','video','film']){
 await build({entryPoints:['worker/classroom/'+name+'.js'],outfile:'public/vendor/voice/'+name+'.js',format:'esm',bundle:true,minify:true,external:['/vendor/*'],loader:{'.txt':'text'},legalComments:'eof'});
}
