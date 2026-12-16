export const visual=`<style>
.q-public,.q-resources{overflow-x:clip}.q-public svg,.q-gallery svg{width:20px;height:20px;flex:none;background:transparent;border:none;padding:0;border-radius:0;max-width:none}.q-gallery .q-example>svg{height:auto;background:transparent;border-radius:0}.q-public h1{display:flex;flex-direction:column}.q-public .q-intro h1{display:block;line-height:1.18}.q-public .q-intro h1 br{margin-top:0}
body.q-home .sidebar,body.q-home .topbar{display:none!important}
body.q-home .layout,body.q-home .main,body.q-home #content{display:block!important;max-width:none!important;width:100%!important;margin:0!important;padding:0!important;overflow:visible!important;background:#fafbf7!important}
.q-public,.q-resources{--deep:#113f33;--leaf:#0b7355;color:var(--deep);font:16px/1.5 "PingFang SC","Microsoft YaHei",sans-serif;letter-spacing:0}
.q-public *,.q-gallery *{box-sizing:border-box}
.q-public button,.q-public a,.q-brand,.q-gallery .q-example{font:inherit;color:inherit;display:inline-flex;align-items:center;justify-content:center;gap:8px;border:none;background:transparent;text-decoration:none;cursor:pointer;padding:0;transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .3s}
.q-public :is(button,a):hover{opacity:.78}
.q-public :is(h1,h2,p),.q-resources h1{font-family:inherit;margin:0;color:inherit}
.q-public .q-skip{position:absolute;left:-9999px}.q-public .q-skip:focus{left:12px;background:white;z-index:20}
.q-wrap{width:min(1200px,89%);margin:auto}
.q-header{padding-top:16px}.q-header .q-wrap{display:flex;align-items:center;padding:12px 24px;border:1px solid #e0e7dc;background:#ffffffdc;backdrop-filter:blur(12px);border-radius:24px;gap:32px;position:relative;z-index:4}
.q-public .q-brand,.q-brand{display:flex;font-size:24px;line-height:32px;letter-spacing:1px;font-weight:700;color:#133f34}
.q-header nav{display:flex;align-items:center;gap:40px;margin:auto;color:#36564b;font-weight:500;font-size:16px}
.q-header .q-enter{background:#e6f3ea;color:var(--leaf);border-radius:12px;padding:8px 16px;font-size:14px;font-weight:600}
.q-header #qHamb{display:none}
.q-hero{display:grid;grid-template-columns: .95fr 1.05fr;gap:6%;align-items:center;padding-block:80px}
.q-eyebrow{font-size:14px;font-weight:600;color:var(--leaf);display:flex;align-items:center;gap:12px}
.q-eyebrow i{width:32px;height:2px;background:#249774}
.q-public h1{font-size:60px;line-height:1;letter-spacing:-.045em;font-weight:700;margin:24px 0;text-wrap:balance}
.q-public h1 br{display:block;content:"";margin-top:12px}
.q-public mark{background:none;color:#12835f;position:relative;z-index:0}
.q-public mark:after{position:absolute;content:'';inset:auto 0 -4px;height:12px;background:#f8d07d;clip-path:polygon(0 40%,82% 0,100% 30%,98% 75%,0 95%);z-index:-1}
.q-intro p{font-size:18px;line-height:28px;color:#51685f}
#create{display:flex;align-items:center;background:white;border:1px solid #bcd5c8;box-shadow:0 8px 24px #1a4d370c;padding:8px;gap:4px;border-radius:16px;margin-top:32px}
#create:focus-within{outline:2px solid #147c56}
#create input{min-width:0;flex:1;padding:12px;background:white!important;color:#153e34!important;border:0;box-shadow:none;outline:none;font-size:16px}
#create button,.q-story button{padding:12px 16px;font-size:16px;line-height:24px;font-weight:600;border-radius:10px;background:var(--leaf);color:white;flex-shrink:0}
.q-quick{display:flex;gap:16px;margin-top:16px;font-size:14px;color:#697e74}.q-quick button{color:var(--leaf)}
.q-start{position:relative;isolation:isolate}
.q-start:before{content:"";position:absolute;inset:-24px -16px 24px 16px;background:#dceee1;border-radius:32px;transform:rotate(4deg);z-index:-1}
.q-stage{padding:0 16px;background:#fff;border-radius:24px;box-shadow:0 16px 40px #113f3314,0 2px 8px #113f330a;border:1px solid #dce6db}
.q-top,.q-shift,.q-note,.q-line,.q-public footer{display:flex;align-items:center;justify-content:space-between}
.q-top,.q-note{font-size:14px;font-weight:600;padding:16px 8px}.q-top a,.q-note button,.q-line button{color:var(--leaf);font-weight:600}
.q-top i{display:inline-block;border:2px solid currentColor;border-radius:3px;width:16px;height:12px;margin-right:8px;color:var(--leaf)}
#qSlide{display:block;width:100%;height:auto;border-radius:10px;aspect-ratio:16/9}
.q-shift{padding:12px 8px;gap:8px;justify-content:flex-start}
.q-shift>button{height:32px;width:32px;border:1px solid #d3e3dc;border-radius:50%}
#qPrev svg{transform:rotate(180deg)}
#qDots{display:flex;gap:2px}
#qDots button{width:16px;height:32px}
#qDots button:before{content:'';width:8px;height:8px;border-radius:50%;background:#d3e3dc}
#qDots [aria-current=true]:before{background:#187361;width:16px;border-radius:6px}
#qNum{font-variant-numeric:tabular-nums;margin-left:auto;color:#52685c;font-size:14px}
.q-note{color:#607b69;font-weight:400;padding:16px 16px 0}
.q-cases{padding-bottom:80px}
.q-line{margin-bottom:24px}.q-public h2,.q-resources h1{font-size:30px;line-height:36px;letter-spacing:-.03em;font-weight:700}
.q-gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.q-gallery .q-example{padding:24px;text-align:left;position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;background:var(--tile);border-radius:16px;min-height:224px;color:#183f34;overflow:hidden}
.q-gallery .q-example:hover{opacity:1;transform:translateY(-4px)}
.q-example small{font-size:14px;font-weight:500}.q-example b{font-size:20px;line-height:28px;max-width:85%}.q-example span{width:64%;font-size:14px;color:#435b53}.q-example>svg{position:absolute;width:31%;right:12px;bottom:16px}
.q-example em{font-size:14px;font-style:normal;display:flex;gap:8px;align-items:center;font-weight:600;margin-top:auto;padding-top:12px}
.q-story{background:#103f34;color:white;padding-block:64px}
.q-story .q-wrap{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:80px}
.q-story h2{font-size:36px;line-height:40px;margin:16px 0}.q-story p{color:#d2e7dc;max-width:480px}.q-story button{background:#f5cc79;color:#143f32;margin-top:24px}.q-spec{padding:32px;background:#205246;border-radius:16px}
.q-spec p{margin-top:16px}.q-guide{padding-block:64px}.q-guide h2{margin-bottom:24px}
.q-guide details{padding:16px 0;border-bottom:1px solid #dce6de}.q-guide summary{cursor:pointer;font-weight:600}.q-guide p{padding-top:12px;color:#435b53}
.q-public footer{font-size:14px;gap:24px;flex-wrap:wrap;padding:24px 0 40px}.q-public footer span{margin-right:auto}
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
.q-pages button{padding:8px 12px;min-width:32px;border-radius:8px;background:#e6efe9;color:#184936}
.q-pages button[aria-current=true]{color:white;background:#17674e}
.q-tools{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 16px}
.q-tools .btn{font-size:14px}
.q-review{font-size:14px;margin-bottom:12px}
.q-map{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:16px}
.q-map div{padding:12px;border:1px solid var(--line);border-radius:8px}
.q-map p{font-size:14px}
@media(min-width:1450px){body:not(.q-home) #content{max-width:1600px}.q-split{display:grid;grid-template-columns:minmax(0,1fr) 240px;gap:16px}.q-split aside{position:sticky;top:80px;align-self:start}}
@media(max-width:1190px){.q-public h1{font-size:48px}.q-intro p{font-size:16px}.q-hero{padding-block:64px}.q-gallery{gap:16px}.q-example b{max-width:100%}}
@media(max-width:940px){.q-hero{grid-template-columns:1fr;gap:64px}.q-wrap{max-width:680px}.q-header nav{gap:16px}.q-header .q-wrap{gap:16px;padding:12px}.q-gallery{grid-template-columns:1fr 1fr}.q-header .q-brand{font-size:20px}.q-story .q-wrap{grid-template-columns:1fr;gap:32px}.q-hero{padding-block:48px}.q-public h1{font-size:48px}}
@media(max-width:720px){
 .q-header nav{display:none}.q-header .q-wrap{border-radius:16px;backdrop-filter:none}.q-header .q-enter{margin-left:auto}
 .q-header #qHamb{display:flex;font-size:14px;z-index:5}.q-header nav.shown{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fafbf7f7;font-size:20px;gap:32px;z-index:4}
 .q-public h1{font-size:36px;line-height:40px;margin:16px 0}.q-hero{gap:40px;padding:40px 0}.q-intro p{font-size:16px;line-height:24px}.q-intro br:not(h1 br){display:none}
 #create{margin-top:24px}#create button{padding:8px 12px}#create input{padding:8px}.q-eyebrow{font-size:14px}
 .q-stage{padding:0 8px;border-radius:16px}.q-start:before{inset:-8px -4px 24px 8px;border-radius:16px}.q-top,.q-shift{padding:8px}.q-note{padding:12px 4px}
 .q-gallery,.q-grid,.q-map{grid-template-columns:1fr}.q-example>svg{width:28%}.q-gallery .q-example{min-height:200px}
 .q-header .q-brand{font-size:18px}.q-header .q-brand img{width:32px;height:32px}.q-header .q-enter{padding:8px 12px}.q-header .q-enter svg{display:none}
 .q-public h2{font-size:24px;line-height:32px}.q-line button{font-size:14px}.q-cases{padding-bottom:40px}
 .q-public footer{gap:12px}.q-story,.q-guide{padding:40px 0}.q-spec{padding:16px}
 .q-wrap{width:90%}.q-box{padding:12px}.q-modal{padding:16px}
}
@media(prefers-reduced-motion:reduce){.q-public *{transition:none!important}}
body:not(.q-home) #content .prepform{display:block;max-height:none;position:static}
body:not(.q-home) #content .brieffields{overflow:visible}
body:not(.q-home) #content .prepform .prepactions{display:flex;flex-direction:column;gap:8px}
body:not(.q-home) #content .prepform .prepactions .btn{width:100%;white-space:normal;height:auto;padding:12px}
body:not(.q-home) #content .prepform .hint{font-size:12px}
body:not(.q-home) #content .prepform .input{font-size:14px}
body:not(.q-home) .lessonsection{scroll-margin-top:96px}
#content .q-sub select,#content .q-box select{padding:8px;font-size:14px;min-height:44px;height:auto}
#content .q-box input[type=file],#content .q-sub input[type=file]{font-size:12px;max-width:100%}
.q-public #qTopic{background:#fff!important;caret-color:#173e35!important}
.q-public #qTopic::placeholder{color:#65776a!important}
.q-public .q-gallery .q-example b{color:#163d32}
.q-public #qTopic:focus{box-shadow:none!important}
@media(min-width:1440px){.q-split{display:grid;grid-template-columns:minmax(0,1fr) 216px;gap:16px}.q-split aside{align-self:start}}
@media(max-width:720px){#content .q-tools .btn{flex-grow:1}.lesson-workspace{min-width:0}.q-public .q-header nav.shown{background:#fafbf7}.q-public .q-header nav.shown~#qHamb{position:fixed;top:32px;right:32px}}
#content .stagebar span[aria-current=step]{font-weight:700;color:var(--accent)}
@media(max-width:720px){#content .stagebar{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px}#content .stagebar i{display:none}#content .stagebar span{white-space:nowrap;font-size:14px}.preptabs{scroll-margin-top:80px}}
#qTrial[hidden]{display:none!important}
</style>`;
