export const extras = [
 ['pilot.zip','application/zip'],['book.svg','image/svg+xml'],
 ['manrope.woff2','font/woff2'],['noto-sc-home.woff2','font/woff2'],['notices.txt','text/plain; charset=utf-8']
].map(([name,type])=>['media/'+name,type,'worker/media/'+name]);
for(const [name,source,type='text/javascript; charset=utf-8'] of [
 ['ocr.js','tesseract.js/dist/tesseract.min.js'],['ocr-worker.js','tesseract.js/dist/worker.min.js'],
 ['ocr-core.wasm.js','tesseract.js-core/tesseract-core-lstm.wasm.js'],
 ['chi_sim.traineddata.gz','@tesseract.js-data/chi_sim/4.0.0_best_int/chi_sim.traineddata.gz','application/gzip'],
 ['ocr-license.txt','tesseract.js/LICENSE.md','text/plain']
])extras.push(['vendor/'+name,type,'node_modules/'+source]);
