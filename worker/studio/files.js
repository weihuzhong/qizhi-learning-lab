export const extras = [
 ['pilot.zip','application/zip'],['book.svg','image/svg+xml'],['bridge.pptx','application/vnd.openxmlformats-officedocument.presentationml.presentation'],
 ...Array.from({length:8},(_,i)=>['slide-'+(i+1)+'.png','image/png'])
].map(([name,type])=>['media/'+name,type,'worker/media/'+name]);
for(const [name,source,type='text/javascript; charset=utf-8'] of [
 ['ocr.js','tesseract.js/dist/tesseract.min.js'],['ocr-worker.js','tesseract.js/dist/worker.min.js'],
 ['ocr-core.wasm.js','tesseract.js-core/tesseract-core-lstm.wasm.js'],
 ['chi_sim.traineddata.gz','@tesseract.js-data/chi_sim/4.0.0_best_int/chi_sim.traineddata.gz','application/gzip'],
 ['ocr-license.txt','tesseract.js/LICENSE.md','text/plain']
])extras.push(['vendor/'+name,type,'node_modules/'+source]);
