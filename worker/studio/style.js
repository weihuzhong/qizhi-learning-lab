import {landingStyle} from './landing-style.js';
export const visual=`<style>
${landingStyle}
/* Shared interface palette. Teaching documents and slide themes are independent. */
:root{--ui-sans:Manrope,"Noto Sans SC",sans-serif;--notebook-serif:var(--ui-sans)}
@media screen{
 :root[data-palette=mono]{
  --bg:#fafafa;--surface:#fff;--surface-soft:#f5f5f5;--sidebar:#fff;
  --ink:#181818;--ink-soft:#313131;--muted:#666;--line:#ddd;--line-subtle:#eee;
  --accent:#181818;--accent-hover:#313131;--on-accent:#fff;--pale:#f5f5f5;--pale-border:#ccc;
  --hero:var(--surface-soft);--hero-ink:var(--ink);--notebook-accent:var(--accent);--notebook-rule:var(--line);
  --notebook-paper:var(--surface);--notebook-ink:var(--ink);--notebook-board:var(--surface-soft)
 }
 :root[data-palette=mono][data-mode=dark]{
  --bg:#000;--surface:#181818;--surface-soft:#1f1f1f;--sidebar:#181818;
  --ink:#fff;--ink-soft:#ddd;--muted:#bdbdbd;--line:#414141;--line-subtle:#313131;
  --accent:#fff;--accent-hover:#ddd;--on-accent:#000;--pale:#272727;--pale-border:#545454
 }
 :root[data-palette=mono] body:not(.q-home) .q-brand{color:var(--ink)}
 :root[data-palette=mono] .sidebar .q-brand img{filter:brightness(0)}
 :root[data-palette=mono][data-mode=dark] .sidebar .q-brand img{filter:brightness(0) invert(1)}
 :root[data-palette=mono] .nav.active{background:var(--pale);border-color:transparent}
 :root[data-palette=mono] .empty-icon{transform:none;box-shadow:none}
 :root[data-palette=mono] .empty-studio h2{font:600 24px/32px var(--ui-sans);text-wrap:balance;overflow-wrap:anywhere}
 :root[data-palette=mono] .empty-studio p{font:400 16px/24px var(--ui-sans);text-wrap:pretty}
 :root[data-palette=mono] .form-title .ui-icon{color:var(--accent)}
}
body:not(.q-home),body:not(.q-home) :is(button,input,textarea,select){font-family:var(--ui-sans)}
body:not(.q-home) :is(.btn,.nav){transition:opacity .3s var(--notebook-ease),transform .5s var(--notebook-ease)}
body:not(.q-home) :is(.btn,.nav):not(:disabled):active{transform:scale(.98)}
@media(prefers-reduced-motion:reduce){
 body:not(.q-home) :is(.btn,.nav,.q-example,.q-brand){transition:none;transform:none!important}
}

.q-resources{overflow-x:clip}
.q-resources h1{font:600 30px/36px Manrope,"Noto Sans SC",sans-serif;margin:0}
.q-gallery *{box-sizing:border-box}
.q-gallery .q-example,.q-brand{font:inherit;color:inherit;display:inline-flex;align-items:center;justify-content:center;gap:8px;border:none;background:transparent;text-decoration:none;cursor:pointer;padding:0;transition:transform .5s cubic-bezier(.22,1,.36,1)}
.q-brand{font-size:24px;line-height:32px;letter-spacing:1px;font-weight:700;color:#133f34}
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
html[data-mode=light][data-palette=forest] body:not(.q-home) :is(.layout,.content,.main,.topbar){background:#f6f9f6!important}
html[data-mode=light][data-palette=forest] body:not(.q-home) :is(.sidebar,.s2-card,.panel,.lessonpage,.stagebar,.input,textarea,.prepform input){background:white!important;border-color:#d9e6de!important}
html[data-mode=dark] body:not(.q-home) .q-brand{color:white}
body:not(.q-home) #content h1,body:not(.q-home) #content h2,body:not(.q-home) #content h3{font-family:inherit;letter-spacing:0}
.q-resources{margin-bottom:40px;color:inherit}
.q-tabs,.q-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:16px}
body:not(.q-home) .preptabs{flex-wrap:wrap}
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
