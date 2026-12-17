export const extras = [
 ['pilot.zip','application/zip'],['book.svg','image/svg+xml'],
 ['notices.txt','text/plain; charset=utf-8']
].map(([name,type])=>['media/'+name,type,'worker/media/'+name]);
for(const [name,source,type='text/javascript; charset=utf-8'] of [
 ['ocr.js','tesseract.js/dist/tesseract.min.js'],['ocr-worker.js','tesseract.js/dist/worker.min.js'],
 ['ocr-core.wasm.js','tesseract.js-core/tesseract-core-lstm.wasm.js'],
 ['chi_sim.traineddata.gz','@tesseract.js-data/chi_sim/4.0.0_best_int/chi_sim.traineddata.gz','application/gzip'],
 ['ocr-license.txt','tesseract.js/LICENSE.md','text/plain']
])extras.push(['vendor/'+name,type,'node_modules/'+source]);

// Only the build and Node asset server consume this manifest. Keep PDF.js,
// its worker and the CMaps for Chinese PDFs on the site's own origin.
import {readdirSync} from 'node:fs';
extras.push(['vendor/eng.traineddata.gz','application/gzip','node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz']);
const base='node_modules/pdfjs-dist/';
const pdfFiles=['build/pdf.min.mjs','build/pdf.worker.min.mjs','LICENSE'];
for(const folder of ['cmaps','standard_fonts','wasm']){
 for(const name of readdirSync(new URL('../../'+base+folder,import.meta.url))){
  if(!name.startsWith('quickjs'))pdfFiles.push(folder+'/'+name);
 }
}
for(const name of pdfFiles){
 const type=/\.m?js$/.test(name)?'text/javascript':name.endsWith('.wasm')?'application/wasm':name.includes('LICENSE')?'text/plain':'application/octet-stream';
 extras.push(['vendor/pdf/'+name,type,base+name]);
}
const serif='node_modules/@fontsource-variable/noto-serif-sc/';
for(const file of readdirSync(new URL('../../'+serif+'files/',import.meta.url))){
 if(file.endsWith('.woff2'))extras.push(['vendor/serif/files/'+file,'font/woff2',serif+'files/'+file]);
}
extras.push(['vendor/serif/index.css','text/css',serif+'index.css'],['vendor/serif/LICENSE','text/plain',serif+'LICENSE']);
