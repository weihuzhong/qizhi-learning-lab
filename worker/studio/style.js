import {roomStyle} from './room.js';
import {landingStyle} from './landing-style.js';
export const visual=`<link rel="stylesheet" href="/vendor/serif/index.css"><style>
${landingStyle}
${roomStyle()}
#qRoom nav button:not(.rm-selected){background:transparent!important;border:0!important;box-shadow:none!important;color:#456457!important}
#qRoom nav button.rm-selected{background:#20614d!important;border-color:#20614d!important;color:white!important}
#qRoom .rm-model button[aria-pressed=true]{background:#edb257!important}
#qRoom .rm-model button[aria-pressed=false]{background:#d9ebde!important}
#qRoom .rm-demo svg{background:none!important;border:0!important}
#qRoom .rm-model button{min-height:0!important;min-width:0!important;border-radius:0!important;padding:0!important;border:1px solid #fffef8!important}
#qAddText[hidden]{display:none!important}
#content .q-room-entry{display:flex;align-items:center;flex-wrap:wrap;gap:10px;padding:16px 18px;border:1px solid #c5d8c9;border-radius:12px;background:#f1f5ed;color:#1c493b;margin:12px 0}
#content .q-room-entry div{flex:1 1 190px}
#content .q-room-entry b{display:block;font-size:17px}
#content .q-room-entry small{font-size:13px;line-height:1.6}
#content .q-room-entry button{font-size:14px}
#content .q-room-entry.q-incomplete{background:#fff5e3;border-color:#eadabb;color:#71501b}
@media(max-width:760px){#content .q-room-entry div{flex-basis:100%}#content .q-room-entry button{flex:auto;padding-inline:9px}}
.q-start-actions{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;margin:22px 0 8px}
#qLocalText p{font-size:13px;line-height:1.6}
#qLocalText textarea{resize:vertical;width:100%}
#qDraftHint{max-width:36em;margin-inline:auto}
#content .previewaction.q-output-row{display:block;margin:12px 0 6px}
#content .q-output-row .row{display:flex;flex-wrap:wrap;gap:10px;margin:0;width:100%}
#content .q-output-row button{flex:1 1 105px;white-space:nowrap;min-height:43px;font-size:14px}
#content .q-output-row+.q-tools{align-items:center;gap:5px 14px;padding-bottom:2px;margin-top:6px}
#content .q-tools .versionnote{margin-right:auto;font-size:13px}
#content .q-tools .btn{font-size:14px!important;border:none!important;background:none!important;color:var(--ink)!important;box-shadow:none!important;min-height:36px!important;padding:5px!important}
#content .q-tools .btn:hover{text-decoration:underline}
@media(max-width:720px){
 #content .q-tools .versionnote{width:100%;font-size:12px}
 #content .q-output-row .row{display:grid;grid-template-columns:1fr 1fr;gap:8px}
 #content .q-output-row button{padding-inline:6px!important;font-size:14px!important}
 #content .q-output-row+.q-tools{gap:5px}
 #content .q-output-row+.q-tools button{font-size:13px!important}
}
.kl{border:1px solid #c5dbd0;border-radius:14px;background:#f4f8f2;margin:14px 0;padding:12px 16px;color:#18493d}
.kl summary{cursor:pointer;font-size:16px;font-weight:650}
.kl small{font-size:12px;margin-left:12px;color:#52675d}
.kl p,.kl [data-k=items],.kl [data-k=account],#vcKling [data-k=used]{font-size:14px;line-height:1.65;overflow-wrap:anywhere}
.kl .vc-row{margin:10px 0;gap:8px}.kl [data-k=items]>.vc-row{border-top:1px solid #d2e1d6;padding-top:9px}
.kl .vc-row span{flex:1;min-width:150px}.kl input,.kl select{max-width:100%;width:auto;min-width:0;padding:8px;border-radius:8px;border:1px solid #ccdbd2;background:white}
.kl input[type=number]{width:74px}.kl input[type=password]{width:165px;flex:1 1 155px}
.kl [hidden]{display:none!important}.kl video{display:block;width:100%;max-height:45vh;margin:10px 0}.kl[aria-busy=true] button{opacity:.6;pointer-events:none}
.vc .kl textarea{font-size:15px;min-height:128px}.kl a{text-decoration:underline}
.vc-entry,.vc-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:space-between}
.vc-entry{background:#edf3ea;border:1px solid #d7e4d9;color:#194e43;padding:12px 18px;border-radius:14px;margin:14px 0}
.vc-entry span{flex:1;font-size:14px}
dialog.vc{width:min(1020px,94vw);max-height:92dvh;padding:clamp(16px,3vw,36px);border:0;border-radius:22px;background:#fffcf5;color:#173d34;margin:auto;overflow:auto}
.vc::backdrop{background:#0a251fc2}
.vc h2{margin:0;font-size:28px}
.vc p{font-size:14px;line-height:1.7;color:#476059;overflow-wrap:anywhere;margin:14px 0}
.vc fieldset{margin:0;padding:0;border:0;min-width:0}
.vc-grid{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:22px}
.vc-mode{margin-bottom:16px}.vc #vcSeek{width:100%;height:12px;padding:0;accent-color:#217c68;margin:0 0 12px;cursor:ew-resize}.vc #vcFilm{display:block;width:100%;aspect-ratio:16/9;border-radius:12px;margin-bottom:12px}.vc .q-mini{margin-bottom:12px;border-radius:8px}
.vc textarea{display:block;box-sizing:border-box;padding:14px;width:100%;min-height:185px;line-height:1.85;font-size:17px;margin:12px 0;border:1px solid #ccd9d1;border-radius:10px;background:white;resize:vertical;color:inherit}
.vc select{width:auto;padding:7px}
.vc progress{width:75%;accent-color:#21594e}
.vc video{display:block;width:100%;max-height:54vh;background:#102f2b;margin:12px 0}
.vc [hidden]{display:none!important}
@media(max-width:760px){.vc-grid{grid-template-columns:minmax(0,1fr)}.vc-entry span{display:none}.vc textarea{min-height:120px}}
.credit-meter:not([hidden]){display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 18px;padding:12px 16px;background:#eff4e9;color:#234939;border-radius:10px;margin:12px 0;font-size:14px;font-variant-numeric:tabular-nums}
.credit-meter label{display:flex;align-items:center;gap:7px;cursor:pointer;margin:0}
.credit-meter input{width:17px;height:17px;margin:0;accent-color:#215741}
.credit-meter small{flex-basis:100%;font-size:14px}
.instant-gallery{margin:20px 0}
.instant-gallery p{font-size:14px;margin:6px 0 14px}
.instant-gallery>div{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.instant-gallery button{padding:5px 5px 9px;border:1px solid #ddd8cb;border-radius:8px;background:#fffefa;color:#26463c;font:600 14px/1.4 var(--notebook-serif);cursor:pointer;min-width:0}
.instant-gallery button:hover,.instant-gallery button[aria-pressed=true]{border-color:#275f48;box-shadow:0 0 0 1px #275f48;background:#edf4eb}
.instant-gallery button[aria-pressed=true]:after{content:' ✓'}
.instant-gallery .q-mini{margin-bottom:9px;text-align:left;letter-spacing:normal;font-weight:400}
@media(max-width:900px){.instant-gallery>div{grid-template-columns:repeat(2,minmax(0,1fr))}}

body:not(.q-home) :is(.pm-hero,.studio2-banner){background:var(--surface)!important;color:var(--ink);border-color:var(--line)}
body:not(.q-home) .studio2-banner :is(h1,h2,h3,p,span){color:var(--ink)}
body:not(.q-home) :is(button,input,textarea,select){font-family:inherit}
body:not(.q-home) .q-brand{color:var(--ink)}
body:not(.q-home) #content :is(h1,.lessonpage h2,.empty-studio h2){font-family:var(--notebook-serif);font-weight:600;letter-spacing:-.02em;overflow-wrap:anywhere}
body:not(.q-home) .form-title .ui-icon{color:var(--accent)}
body:not(.q-home) .empty-icon{transform:none;box-shadow:none}
body:not(.q-home) :is(.btn,.nav){transition:opacity .3s var(--notebook-ease),transform .5s var(--notebook-ease)}
body:not(.q-home) :is(.btn,.nav):not(:disabled):active{transform:scale(.98)}
@media(prefers-reduced-motion:reduce){
 body:not(.q-home) :is(.btn,.nav,.q-example,.q-brand){transition:none;transform:none!important}
}

.q-resources{overflow-x:clip}
.cv-open{margin:16px 0}
.cv-open>summary{color:var(--accent);cursor:pointer;font-weight:600}
.q-box.cv-library{margin:16px 0 24px;padding:16px;overflow-wrap:anywhere}
.cv-library p{margin:8px 0;font-size:14px}
.cv-tabs,.cv-file{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:16px}
.cv-tabs button{padding:8px 12px;border-radius:6px;border:1px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer}
.cv-tabs button[aria-pressed=true]{background:var(--accent);color:var(--on-accent)}
.cv-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,176px),1fr));gap:12px;margin:12px 0}
.q-box .cv-list a{display:grid;gap:8px;padding:16px;background:var(--surface-soft);border:1px solid var(--line);border-radius:8px;text-decoration:none;color:var(--ink)}
.cv-list strong{font:600 20px/28px var(--notebook-serif)}
.cv-list span,.cv-file span{font-size:14px;color:var(--muted)}
.cv-list span:last-child{color:var(--accent)}
.cv-list a:hover,.cv-tabs button:hover{border-color:var(--accent)}
.cv-file label{position:relative;cursor:pointer;margin:0;overflow:hidden}
.cv-file input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}
.cv-file label:focus-within,.cv-library :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.cv-library [hidden]{display:none!important}
.cv-library .q-grid{margin-block:16px}
.cv-library :is(label,select){min-width:0;max-width:100%}
.cv-library .q-actions{margin-top:16px}
#cvOptions details{margin:14px 0}
#cvOptions details .input{display:block;width:100%;margin:8px 0}
#cvOptions details>div{max-height:320px;overflow:auto}
#cvOptions details button{margin-top:8px}
#cvOptions summary{cursor:pointer;color:var(--accent)}
.cv-library .cv-scan{display:flex;align-items:center;gap:8px;margin-top:15px;font-size:14px}
.cv-library #cvScan{width:16px;height:16px;flex:none;accent-color:var(--accent)}
#cvShelf,#cvApplied{margin-block:14px;overflow-wrap:anywhere}
#cvApplied:not([hidden]){display:grid;grid-template-columns:minmax(0,1fr) minmax(120px,32%);align-items:center;gap:10px;padding:14px;background:#ecf3e8;color:#204a39;border-radius:12px}
#cvApplied .btn{justify-self:start}
#cvApplied .q-mini{grid-column:2;grid-row:1/3}
#cvShelf>.btn{margin:4px 8px 4px 0}
#cvShelf .cv-row{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid var(--line)}
#cvShelf .cv-row strong{flex:1 1 180px;min-width:0}
#cvShelf p,#cvStatus:not(:empty){font-size:14px;line-height:1.6;padding:8px 0}
#cvStatus:not(:empty){font-weight:600;color:var(--accent)}
#cvFidelity p{font-size:14px;line-height:1.65;margin:8px 0}
#cvFidelity summary{cursor:pointer;color:var(--accent);padding:5px 0;font-weight:600}
.cv-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:14px;font-size:13px}
.cv-pair>div{min-width:0}
.cv-pair>div>img{display:block;max-width:100%;width:100%;aspect-ratio:16/9;object-fit:contain;background:white}
#cvFixed[hidden]{display:none!important}
#cvLayouts:not([hidden]){display:block;margin:12px 0;border:1px solid var(--line);border-radius:10px;padding:12px 15px}
#cvLayouts summary{cursor:pointer;color:var(--accent);font-size:14px;font-weight:600}
#cvLayouts .btn{margin:12px 0}
.cv-pages{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(185px,100%),1fr));gap:10px;max-height:450px;overflow:auto;padding:2px}
.cv-pages button{min-width:0;background:transparent;color:inherit;padding:5px;border:1px solid var(--line);border-radius:7px;font-size:13px;cursor:pointer}
.cv-pages .q-mini{margin-bottom:6px;text-align:left;font-weight:400}
.cv-pages button[aria-pressed=true],.cv-pages button:hover{outline:2px solid var(--accent)}
#cvName{min-width:0;overflow-wrap:anywhere}
.cv-library #cvStatus:empty{display:none}
.q-resources h1{font:600 30px/36px var(--notebook-serif);margin:0}
.q-gallery *{box-sizing:border-box}
.q-gallery .q-example,.q-brand{font:inherit;color:inherit;display:inline-flex;align-items:center;justify-content:center;gap:8px;border:none;background:transparent;text-decoration:none;cursor:pointer;padding:0;transition:transform .5s cubic-bezier(.22,1,.36,1)}
.q-brand{font-size:24px;line-height:32px;letter-spacing:1px;font-weight:700;color:var(--ink)}
.q-example:focus-visible{outline:2px solid var(--accent);outline-offset:4px}
@media(max-width:940px){.q-gallery.q-gallery{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}

.q-gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
.q-gallery .q-example{padding:24px;text-align:left;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;background:var(--surface);border:1px solid var(--line);border-radius:16px;color:var(--ink)}
.q-gallery .q-example:hover{opacity:1;transform:translateY(-2px);border-color:var(--accent)}
.q-example small{font-size:14px;font-weight:500;color:var(--muted)}.q-example b{font-size:20px;line-height:28px}.q-example span{font-size:14px;line-height:24px;color:var(--ink-soft)}
.q-example em{font-size:14px;font-style:normal;display:flex;gap:8px;align-items:center;font-weight:600;margin-top:auto;padding-top:16px;color:var(--accent)}
.q-modal{width:min(680px,94%);border:none;border-radius:16px;padding:24px;line-height:1.7;background:var(--surface);color:var(--ink)}.q-modal::backdrop{background:#102e2977}
.q-modal h2{font-size:24px;margin:0 0 12px}.q-modal p{font-size:16px;white-space:pre-line}
body:not(.q-home) .brand .q-brand{font-size:20px}
html[data-mode=dark] body:not(.q-home) .q-brand{color:white}
.q-resources{margin-bottom:40px;color:inherit}
.q-tabs,.q-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:16px}
body:not(.q-home) .preptabs{flex-wrap:wrap;scroll-margin-top:82px}
body:not(.q-home) .preptabs button{white-space:nowrap;padding:10px 8px}
.q-box{border:1px solid var(--line);background:var(--surface);color:var(--ink);padding:20px;border-radius:16px;margin:0 0 16px;min-width:0;overflow-wrap:anywhere}
.q-box summary,.q-sub summary{cursor:pointer;font-weight:600}
.q-box :is(p,li),.q-modal p{line-height:1.7}.q-box h3{margin:0 0 12px}.q-box small{line-height:1.6;display:block}
.q-box .input,.q-modal .input,.q-sub .input{margin-bottom:8px;width:100%;min-width:0}
.q-box a,.q-sub a{color:var(--accent);text-decoration:underline}
.q-sub{padding:12px 0;font-size:14px}.q-sub summary{margin-bottom:8px}
.q-sub label,.q-box label,.q-modal label{font-size:14px;display:block;line-height:1.8;margin-top:8px}
.q-sub textarea,.q-box textarea,.q-modal textarea{width:100%;padding:8px}
.q-box .q-pass{color:#187952}.q-box .q-warn{color:#ae4e0d}
html[data-mode=dark] .q-box .q-pass{color:#7ce4c5}html[data-mode=dark] .q-box .q-warn{color:#ffc280}
.q-box progress{width:100%;accent-color:#168360}
.q-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.q-diff{white-space:pre-wrap;font-size:14px;overflow-wrap:anywhere;padding:12px;background:var(--bg);margin:8px 0}
.q-projector[open]{position:fixed;inset:0;margin:0;border:0;background:#101716;max-width:none;max-height:none;width:100vw;height:100dvh;padding:0;display:grid;place-content:center;gap:12px}
.q-projector .q-mini{width:min(100vw,calc((100dvh - 72px)*16/9));cursor:pointer}
.q-projector .q-controls{display:flex;gap:12px;justify-content:center}
.q-projector button{background:#263933;color:white;font-size:15px;padding:8px 15px;border-radius:8px;border:none;cursor:pointer}
.q-projector button:disabled{opacity:.4}
#qDesignResult details{border-bottom:1px solid #c7dacf;padding:10px 0}#qDesignResult summary{cursor:pointer}
#qDesignPanel{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.q-mini{position:relative;aspect-ratio:16/9;width:100%;container-type:inline-size;overflow:hidden;isolation:isolate}
.q-mini>*{position:absolute;white-space:pre-wrap;overflow:hidden;line-height:1.24;overflow-wrap:anywhere;margin:0}
.q-mini img{object-fit:cover}
.q-pages{display:flex;gap:4px;flex-wrap:wrap;margin:12px 0}
.q-pages button{padding:8px 12px;min-width:32px;border-radius:8px;background:var(--pale);color:var(--accent)}
.q-pages button[aria-current=true]{color:var(--on-accent);background:var(--accent)}
.q-tools{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 16px}
.q-tools .btn{font-size:14px}
.q-review{font-size:14px;margin-bottom:12px}
.q-map{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:16px}
.q-map div{padding:12px;border:1px solid var(--line);border-radius:8px}
.q-map p{font-size:14px}
@media(min-width:1450px){body:not(.q-home) #content{max-width:1600px}.q-split{display:grid;grid-template-columns:minmax(0,1fr) 240px;gap:16px}.q-split aside{position:sticky;top:80px;align-self:start}}
@media(max-width:720px){.q-gallery.q-gallery,.q-grid,.q-map{grid-template-columns:1fr}.q-box{padding:12px}.q-modal{padding:16px}}
body:not(.q-home) #content .prepform{display:block;max-height:none;position:static}
body:not(.q-home) #content .brieffields{overflow:visible}
body:not(.q-home) #content .prepform .prepactions{display:flex;flex-direction:column;gap:8px}
body:not(.q-home) #content .prepform .prepactions .btn{width:100%;white-space:normal;height:auto;padding:12px}
body:not(.q-home) #content .prepform .hint{font-size:12px}
body:not(.q-home) #content .prepform .input{font-size:14px}
body:not(.q-home) .lessonsection{scroll-margin-top:96px}
#content .q-sub select,#content .q-box select{padding:8px;font-size:14px;min-height:44px;height:auto}
#content .q-box input[type=file],#content .q-sub input[type=file]{font-size:12px;max-width:100%}
@media(min-width:1440px){.q-split{display:grid;grid-template-columns:minmax(0,1fr) 216px;gap:16px}.q-split aside{align-self:start}}
@media(max-width:720px){#content .q-tools .btn{flex-grow:1}.lesson-workspace{min-width:0}}
#content .stagebar span[aria-current=step]{font-weight:700;color:var(--accent)}
@media(max-width:720px){#content .stagebar{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px}#content .stagebar i{display:none}#content .stagebar span{white-space:nowrap;font-size:14px}.preptabs{scroll-margin-top:80px}}
#qTrial[hidden]{display:none!important}
</style>`;
