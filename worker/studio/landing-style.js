export const landingStyle=String.raw`
@font-face{font-family:Geist;src:url('/media/geist.woff2') format('woff2');font-display:swap;font-weight:100 900}
body.q-home .sidebar,body.q-home .topbar{display:none!important}
body.q-home .layout,body.q-home .main,body.q-home #content{display:block!important;max-width:none!important;width:100%!important;margin:0!important;padding:0!important;overflow:visible!important;background:#fafbf8!important}
.q-public{
 --deep:#102e27;--leaf:#087457;--muted:#576b63;--rule:#dce6df;--paper:#fafbf8;
 --curve:cubic-bezier(.22,1,.36,1);--sans:Geist,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif;
 --heading-1:600 60px/1 var(--sans);--heading-2:600 48px/1 var(--sans);
 --heading-3:600 36px/40px var(--sans);--heading-4:600 30px/36px var(--sans);
 --heading-5:600 24px/32px var(--sans);--heading-6:600 20px/28px var(--sans);
 --title-1:500 20px/28px var(--sans);--title-2:500 18px/28px var(--sans);
 --title-3:500 16px/24px var(--sans);--title-4:500 14px/20px var(--sans);
 --body-3:400 16px/24px var(--sans);--body-5:500 14px/20px var(--sans);
 --button-md:600 16px/24px var(--sans);--button-sm:600 14px/20px var(--sans);
 --caption-2:400 14px/20px var(--sans);--caption-4:500 12px/16px var(--sans);
 color-scheme:light;color:var(--deep);background:var(--paper);font:var(--body-3);letter-spacing:normal;
}
.q-public *{box-sizing:border-box}
.q-public :is(h1,h2,p,ol,dl,dd,dt,form,summary,details){margin:0;padding:0;font:inherit;color:inherit;letter-spacing:normal}
.q-public p{text-wrap:pretty}
.q-public :is(h1,h2){text-wrap:balance}
.q-public :is(button,a){border:none;box-shadow:none;border-radius:0;font:inherit;padding:0;display:inline-flex;justify-content:center;align-items:center;gap:8px;color:inherit;text-decoration:none;background:none;cursor:pointer}
.q-public :is(button,a,summary){transition:transform .5s var(--curve),opacity .3s var(--curve)}
.q-public :is(button,a):active{transform:scale(.98)}
.q-public :is(button,a,summary):focus-visible,.q-public .q-choice:has(select:focus-visible){outline:2px solid #159270;outline-offset:4px}
.q-public svg,.q-gallery svg{display:block;flex:none;width:20px;height:20px;max-width:none;border-radius:0;background:none;padding:0;border:0}
.q-public [hidden]{display:none!important}
.q-public .heading-1{font:var(--heading-1);letter-spacing:-.04em}
.q-public .heading-2{font:var(--heading-2);letter-spacing:-.04em}
.q-public .heading-3{font:var(--heading-3);letter-spacing:-.035em}
.q-public .heading-4{font:var(--heading-4);letter-spacing:-.03em}
.q-public .heading-6{font:var(--heading-6);letter-spacing:-.02em}
.q-public .title-1{font:var(--title-1)}
.q-public .title-2{font:var(--title-2)}
.q-public .title-3{font:var(--title-3)}
.q-public .title-4{font:var(--title-4)}
.q-public .body-3{font:var(--body-3)}
.q-public .body-5{font:var(--body-5)}
.q-public .button-md{font:var(--button-md)}
.q-public .button-sm{font:var(--button-sm)}
.q-public .caption-2{font:var(--caption-2)}
.q-public .q-skip{position:fixed;left:-9999px}
.q-public .q-skip:focus{left:16px;top:16px;padding:12px;background:white;z-index:80}
.q-wrap,.q-bar{width:min(1120px,100% - 96px);margin-inline:auto}
.q-header{position:sticky;top:0;z-index:50;padding-top:16px;pointer-events:none}
.q-bar{pointer-events:auto;position:relative;display:flex;align-items:center;justify-content:space-between;gap:24px;padding:12px 16px 12px 24px;border-radius:24px;background:rgb(255 255 255 / .91);border:1px solid #e1e8e1;box-shadow:0 4px 12px #183b2606}
.q-bar:before{content:'';position:absolute;inset:0;border-radius:inherit;backdrop-filter:blur(16px);z-index:-1}
.q-public .q-brand{font:var(--heading-6);letter-spacing:.04em;white-space:nowrap;color:#123e34}
.q-brand img{width:36px;height:36px}
.q-header nav{display:flex;gap:40px;align-items:center;font:var(--title-4);color:#394d45}
.q-header nav a,.q-header nav button{position:relative;min-height:36px;white-space:nowrap}
.q-header nav a:after,.q-header nav button:after{content:'';position:absolute;inset:auto 0 0;height:2px;transform:scaleX(0);background:var(--leaf);transition:transform .5s var(--curve)}
.q-header nav :is(a,button):hover,.q-header [aria-current]{color:var(--leaf)}
.q-header nav :is(a,button):hover:after,.q-header [aria-current]:after{transform:scaleX(1)}
.q-public .q-enter{color:#115d46;background:#eaf4ee;padding:8px 16px;border-radius:12px;min-height:40px;gap:8px}
.q-enter svg{width:16px;height:16px}
.q-public .q-enter:hover{background:#dceee5}
.q-public #qHamb{display:none}
.q-public :is(#create,#workflow,#guide){scroll-margin-top:96px}
.q-hero{padding-block:80px 64px;text-align:center}
.q-eyebrow{display:inline-flex;gap:8px;align-items:center;justify-content:center;border-radius:9999px;color:#176146;background:#eaf4eb;padding:8px 16px}
.q-eyebrow svg{width:16px;height:16px}
.q-public h1{margin:24px auto 16px;max-width:680px;isolation:isolate}
.q-public h1 span,.q-lead span{white-space:nowrap}
.q-lead span{display:inline-block}
.q-public h1 mark{color:inherit;background:transparent;position:relative}
.q-public h1 mark:after{content:'';position:absolute;bottom:.06em;left:0;right:0;height:.2em;border-radius:4px;background:#b8ebcd;z-index:-1;transform:rotate(-1.5deg)}
@supports (background-clip:text){
 .q-public h1{background:linear-gradient(90deg,#000,#666);background-clip:text;-webkit-background-clip:text;-webkit-text-fill-color:transparent}
}
.q-public .q-lead{max-width:680px;margin:auto;color:var(--muted);text-wrap:balance}
.q-public #create{margin:40px auto 0;width:min(100%,760px);padding:16px;background:#fff;border-radius:24px;border:1px solid #c7dacf;box-shadow:0 16px 40px -12px #2244331a,0 4px 12px #192e2406}
.q-public #create:focus-within{border-color:#419373;box-shadow:0 0 0 4px #0988590e,0 16px 40px -12px #234e3826}
.q-public #create:has([aria-invalid=true]){border-color:#bb5644}
.q-public #qTopic{background:transparent!important;color:#142f24!important;caret-color:var(--leaf)!important;display:block;min-width:0;width:100%;margin:0;border:none;border-radius:0;outline:none;padding:8px;height:auto;box-shadow:none!important;text-align:left}
.q-public #qTopic::placeholder{color:#778780;font-weight:400;opacity:1}
.q-controls-row,.q-choices,.q-choice{display:flex;align-items:center}
.q-controls-row{justify-content:space-between;gap:16px;margin-top:24px}
.q-choices{gap:8px;min-width:0}
.q-public .q-choice{margin:0;position:relative;gap:8px;min-width:0;background:#f5f7f5;color:#42564c;border:1px solid #e7ede8;border-radius:8px;padding:8px 12px;cursor:pointer}
.q-choice span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.q-public .q-choice svg{width:16px;height:16px}
.q-public .q-choice svg:last-of-type{width:12px;height:12px}
.q-choice select{position:absolute;cursor:pointer;opacity:0;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;min-width:0;font:var(--body-3)}
.q-choice:hover,.q-choice:focus-within{background:#edf5f0;color:#086346}
.q-public .q-primary{border-radius:8px;background:var(--leaf);color:white;padding:8px 12px;min-height:48px;min-width:144px;gap:12px;box-shadow:inset 0 0 0 1px #004e3929,0 4px 8px #12322a0d}
.q-primary svg,.q-enter svg{transition:transform .5s var(--curve)}
.q-public .q-primary:hover{background:#045f47}
.q-primary:hover svg{transform:translateX(4px)}
.q-enter:hover svg{transform:translate(2px,-2px)}
.q-public #qTopicError{margin-top:12px;color:#9d382b}
.q-public .q-quick{display:flex;align-items:center;justify-content:center;gap:8px;margin:16px auto 0;color:#62746b}
.q-quick svg{color:#43876b;width:16px;height:16px}
.q-quick button{color:var(--leaf)}
.q-quick button:hover{text-decoration:underline;text-underline-offset:4px}
.q-workflow{padding:24px 0 80px}
.q-workflow ol{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));list-style:none}
.q-workflow li{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center}
.q-stage-icon{width:64px;height:64px;display:grid;place-items:center;color:#137257;background:#e1f2e9;border-radius:16px}
.q-workflow li:nth-child(2) .q-stage-icon{color:#956122;background:#fbefd7}
.q-workflow li:nth-child(3) .q-stage-icon{color:#376b8d;background:#e3eff6}
.q-stage-icon svg{width:32px;height:32px}
.q-workflow h2{margin:16px 0 8px}
@media(min-width:761px){.q-workflow p span{display:block}}
.q-workflow p{color:var(--muted);width:min(100% - 32px,272px);text-wrap:balance}
.q-connector{position:absolute;top:32px;left:calc(50% + 64px);width:calc(100% - 128px);display:flex;align-items:center;color:#9eafa3}
.q-connector:before{content:'';flex:1;border-top:2px dotted #c5d4ca}
.q-connector svg{position:absolute;right:0;width:16px;height:16px;background:var(--paper)}
.q-story{color:#fff;background:#103e33;padding:96px 0}
.q-story .q-wrap,.q-guide{display:grid;grid-template-columns:2fr 3fr;align-items:center;gap:96px}
.q-story .q-kicker{color:#b6e6cf;letter-spacing:.08em;display:flex;align-items:center;gap:12px}
.q-story .q-kicker:before{content:'';background:#f3b959;width:24px;height:2px}
.q-story h2{margin:24px 0;max-width:680px}
.q-story h2 br{display:block;content:'';margin-top:8px}
.q-story p,.q-story dd{color:#d5e3db}
.q-public #qDownloadOffline{margin-top:32px;background:#fff;color:#113e34;padding:8px 12px;border-radius:8px;min-height:44px;min-width:144px}
.q-public #qDownloadOffline:hover{background:#e1f2e9}
.q-public .q-conditions{display:grid;gap:0}
.q-conditions div{padding-block:24px}
.q-conditions div+div{border-top:1px solid #ffffff30}
.q-conditions dt{display:flex;align-items:center;gap:16px}
.q-conditions svg{width:24px;height:24px;color:#b4e7ce}
.q-conditions dd{margin:8px 0 0 40px}
.q-public .q-guide{align-items:start;padding:96px 0}
.q-guide h2{margin-bottom:16px}
.q-guide p{color:var(--muted)}
.q-guide details{border:0;border-radius:0;border-bottom:1px solid var(--rule);background:transparent}
.q-guide summary{display:flex;justify-content:space-between;align-items:center;list-style:none;gap:16px;padding:24px 0;cursor:pointer}
.q-guide summary::-webkit-details-marker{display:none}
.q-guide summary svg{color:var(--leaf);transition:transform .5s var(--curve)}
.q-guide details[open] summary,.q-guide summary:hover{color:var(--leaf)}
.q-guide details[open] svg{transform:rotate(45deg)}
.q-guide details p{padding:0 32px 24px 0}
.q-questions{margin-top:-16px}
.q-last{padding-block:64px;background:#e8f3eb;text-align:center}
.q-last h2{margin-bottom:24px}
.q-public footer{display:flex;align-items:center;gap:24px;min-height:96px;padding-block:24px;color:#547066;font:var(--caption-2)}
.q-public footer .q-brand{font:var(--heading-6)}
.q-public footer img{width:32px;height:32px}
.q-public footer span{margin-right:auto}
.q-public footer button:hover{color:var(--leaf)}
.q-reveal{opacity:.3;transition:opacity .5s var(--curve)}
.q-rise{opacity:0;transform:translateY(32px);transition:opacity .7s var(--curve),transform .7s var(--curve)}
.q-visible{opacity:1;transform:none}
@media(min-width:761px) and (max-width:1024px){
 .q-public .q-workflow p{font:var(--caption-2);width:calc(100% - 16px)}
}
@media(max-width:1024px){
 .q-wrap,.q-bar{width:calc(100% - 64px)}
 .q-header nav{gap:24px}
 .q-story .q-wrap,.q-guide{gap:48px}
 .q-public .heading-2{font:var(--heading-3)}
 .q-hero{padding:64px 0 48px}
 .q-public .q-guide,.q-story{padding:64px 0}
}
@media(max-width:900px){
 .q-public .heading-1{font:var(--heading-2)}
 .q-bar{gap:16px}
 .q-header nav{gap:16px}
 .q-controls-row{gap:8px}
 .q-choice svg:first-child{display:none}
}
@media(max-width:760px){
 .q-wrap,.q-bar{width:min(100% - 40px,600px)}
 .q-public .q-brand{font:var(--heading-6)}
 .q-brand img{width:32px;height:32px}
 .q-header{padding-top:12px}
 .q-bar{padding:8px 12px 8px 16px;gap:8px;border-radius:16px}
 .q-bar:before{display:none}
 .q-bar .q-brand{margin-right:auto}
 .q-header .q-enter{padding:8px 12px;min-height:36px;border-radius:8px}
 .q-header .q-enter svg{display:none}
 .q-public #qHamb{display:grid;align-content:center;justify-items:center;position:relative;gap:4px;width:40px;height:40px;z-index:2;border-radius:8px}
 #qHamb i{width:20px;height:2px;border-radius:2px;background:currentColor;transition:transform .5s var(--curve)}
 #qHamb[aria-expanded=true] i:first-child{transform:translateY(3px) rotate(45deg)}
 #qHamb[aria-expanded=true] i:last-child{transform:translateY(-3px) rotate(-45deg)}
 .q-header nav{display:none}
 .q-open nav{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:64px 24px;gap:24px;z-index:1;background:rgb(250 251 248 / .96);backdrop-filter:blur(24px);font:var(--heading-5);overflow:auto}
 body:has(.q-header.q-open){overflow:hidden}
 .q-open nav>*{animation:q-link-in .5s var(--curve) both}
 .q-open nav>:nth-child(2){animation-delay:60ms}
 .q-open nav>:nth-child(3){animation-delay:120ms}
 .q-open nav>:nth-child(4){animation-delay:180ms}
 @keyframes q-link-in{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
 .q-hero{padding:48px 0}
 .q-public .heading-1{font:var(--heading-3)}
 .q-public .q-lead{font:var(--body-3);max-width:384px}
 .q-public #create{margin-top:32px}
 .q-public #qTopic{font:var(--title-3);padding:8px 0}
 .q-controls-row{margin-top:16px;align-items:stretch;flex-direction:column;gap:16px}
 .q-choices{display:grid;grid-template-columns:1fr 1fr .86fr}
 .q-public .q-choice{justify-content:space-between;padding:8px;gap:4px;min-height:40px}
 .q-public .q-primary{min-height:44px}
 .q-quick.caption-2{font:var(--caption-4)}
 .q-workflow{padding:12px 0 48px}
 .q-workflow ol{grid-template-columns:1fr;gap:32px}
 .q-workflow li{display:grid;grid-template-columns:48px 1fr;gap:4px 16px;align-items:start;text-align:left}
 .q-stage-icon{grid-row:span 2;width:48px;height:48px;border-radius:12px}
 .q-stage-icon svg{width:24px;height:24px}
 .q-workflow .heading-6{margin:0;font:var(--button-md)}
 .q-workflow p{width:auto;grid-column:2;text-wrap:pretty}
 .q-connector{top:64px;height:calc(100% - 48px);left:24px;width:2px}
 .q-connector:before{height:100%;border-top:none;border-left:2px dotted #c5d4ca}
 .q-connector svg{display:none}
 .q-story .q-wrap,.q-guide{grid-template-columns:1fr;gap:32px}
 .q-public .q-guide,.q-story,.q-last{padding:48px 0}
 .q-story h2{margin:16px 0}
 .q-conditions dd{margin-left:40px}
 .q-conditions div:first-child{padding-top:8px}
 .q-conditions div:last-child{padding-bottom:0}
 .q-public .q-conditions dt{font:var(--title-2)}
 .q-public .q-conditions dd{font:var(--caption-2)}
 .q-public .heading-3{font:var(--heading-4)}
 .q-public .heading-4{font:var(--heading-5)}
 .q-guide h2{margin-bottom:8px}
 .q-guide summary{padding:16px 0}
 .q-guide details p{padding:0 0 16px}
 .q-public footer{display:grid;grid-template-columns:auto 1fr;justify-items:start;gap:16px}
 .q-public footer #qOffline{font:var(--caption-4);margin:0;justify-self:end}
 .q-public footer button:last-child{justify-self:end}
}
@media(max-width:480px){
 .q-public h1 span{display:block}
 .q-choices{gap:4px}
 .q-public .q-choice{padding:8px 4px}
 .q-public h1 span+span{margin-top:8px}
 .q-public h1 span:first-child{padding-left:.85em}
 .q-public .q-eyebrow{font:var(--caption-4)}
 .q-public .q-lead{max-width:20em;text-wrap:balance}
}
@media(max-width:374px){
 .q-wrap,.q-bar{width:calc(100% - 32px)}
 .q-public .q-brand{font:var(--button-md);gap:4px}
 .q-public .q-choice{font:var(--caption-4);gap:2px}
 .q-public #qTopic{font:var(--body-3)}
 .q-public #qTopic::placeholder{font:var(--caption-2)}
}
@media(prefers-reduced-motion:reduce),print{
 .q-public *,.q-public *:after{transition:none!important;animation:none!important}
 .q-public :is(.q-rise,.q-reveal){opacity:1;transform:none}
}
@media(forced-colors:active),print{.q-public h1{-webkit-text-fill-color:currentColor;background:none}}
`;
