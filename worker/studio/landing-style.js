export const landingStyle=String.raw`
body.q-home{background:var(--bg)!important}
body.q-home .sidebar,body.q-home .topbar{display:none!important}
body.q-home .layout,body.q-home .main,body.q-home #content{display:block!important;max-width:none!important;width:100%!important;margin:0!important;padding:0!important;overflow:visible!important;background:var(--bg)!important}
.q-public,body.q-home .q-modal{
 --paper:var(--bg);--panel:var(--surface);--hover:var(--pale);--rule:var(--line);--quiet:var(--muted);
 --curve:cubic-bezier(.22,1,.36,1);--sans:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
 --heading-1:600 60px/1 var(--sans);--heading-2:600 48px/1 var(--sans);
 --heading-3:600 36px/40px var(--sans);--heading-4:600 30px/36px var(--sans);
 --heading-5:600 24px/32px var(--sans);--heading-6:600 20px/28px var(--sans);
 --title-1:500 20px/28px var(--sans);--title-2:500 18px/28px var(--sans);
 --title-3:500 16px/24px var(--sans);--title-4:500 14px/20px var(--sans);
 --body-3:400 16px/24px var(--sans);--body-5:500 14px/20px var(--sans);
 --button-md:600 16px/24px var(--sans);--button-sm:600 14px/20px var(--sans);
 --caption-2:400 14px/20px var(--sans);--caption-4:500 12px/16px var(--sans);
 color:var(--ink);background:var(--paper);font:var(--body-3);letter-spacing:normal;
}
.q-public *{box-sizing:border-box}
.q-public :is(h1,h2,h3,p,ul,ol,dl,dd,dt,form,summary,details){margin:0;padding:0;font:inherit;color:inherit;letter-spacing:normal}
.q-public p{text-wrap:pretty}
.q-public :is(h1,h2,h3){text-wrap:balance}
.q-public :is(button,a){border:none;box-shadow:none;border-radius:0;font:inherit;padding:0;display:inline-flex;justify-content:center;align-items:center;gap:8px;color:inherit;text-decoration:none;background:none;cursor:pointer}
.q-public :is(button,a,summary){transition:transform .5s var(--curve),opacity .3s var(--curve)}
.q-public :is(button,a):not(:disabled):active{transform:scale(.98)}
.q-public :is(button,a,summary):focus-visible,.q-public .q-choice:has(select:focus-visible){outline:2px solid var(--ink);outline-offset:4px}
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
.q-public .q-skip:focus{left:16px;top:16px;padding:12px;background:var(--surface);color:var(--ink);z-index:80}
.q-wrap{width:min(1120px,100% - 96px);margin-inline:auto}
.q-header{position:sticky;top:0;z-index:50;padding-top:24px;pointer-events:none}
.q-bar{pointer-events:auto;position:relative;margin-inline:auto;display:flex;width:max-content;align-items:center;gap:48px;padding:8px 8px 8px 24px;border-radius:12px;background:color-mix(in srgb,var(--panel) 94%,transparent);border:1px solid var(--rule)}
.q-bar:before{content:'';position:absolute;inset:0;border-radius:inherit;backdrop-filter:blur(24px);z-index:-1}
.q-public .q-brand{font:var(--heading-6);letter-spacing:0;white-space:nowrap;color:var(--ink)}
.q-public .q-brand img{width:32px;height:32px;object-fit:contain}
.q-header nav{display:flex;gap:32px;align-items:center;font:var(--title-4);color:var(--muted)}
.q-header nav>*{min-height:40px;white-space:nowrap}
.q-header nav :is(a,button):hover,.q-header nav [aria-current]{color:var(--ink);text-decoration:underline;text-underline-offset:8px}
.q-public .q-enter{padding:8px 12px;color:var(--ink);background:var(--hover);border-radius:12px;min-height:40px}
.q-enter svg{width:16px;height:16px}
.q-public .q-enter:hover,.q-public #qHamb:hover{background:var(--rule)}
.q-public #qHamb{display:none}
.q-public :is(#create,#workflow,#guide){scroll-margin-top:96px}
.q-public .q-brand:hover,.q-public footer button:hover{opacity:.75}
.q-hero{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(478px,1fr);align-items:center}
.q-intro{min-width:0}
.q-public .q-eyebrow{color:var(--muted)}
.q-public h1{margin:24px 0;max-width:680px;width:fit-content}
.q-public h1 span{display:block;white-space:nowrap}
.q-public h1 span+span{margin-top:0}
.q-public .q-intro h1,.q-public .q-story h2,.q-public .q-last h2{font-family:var(--notebook-serif);letter-spacing:-.02em;line-height:1.18}
.q-public .q-intro h1{font-size:clamp(34px,4.1vw,60px);margin:16px 0}
.q-public .q-intro{padding:32px}
.q-public .q-board{display:grid;align-items:center;min-width:0;align-self:stretch;padding:24px;background:var(--notebook-board)}
.q-public .q-eyebrow{display:flex;align-items:center;gap:8px}
.q-eyebrow:before{content:'';width:16px;height:1px;background:currentColor}
.q-public .q-hero{margin-block:48px 64px;gap:0;padding:0;border-radius:12px;overflow:hidden;border:1px solid var(--line);background:var(--surface)}
.q-public .q-board #create{width:100%;padding:24px;background:var(--notebook-paper);border:1px solid var(--notebook-rule);border-radius:8px}
.q-public .q-board :is(#qTopic,.q-choice){background:var(--surface)!important;border-radius:6px}
.q-public .q-primary,.q-public #create .q-primary,.q-public #qDownloadOffline{border-radius:6px}
.q-public .q-outputs svg,.q-public .q-workflow li span,.q-public #qDownloadOffline{color:var(--accent)}
.q-public .q-lead{max-width:680px;color:var(--muted)}
.q-public .q-outputs{list-style:none;display:flex;align-items:center;gap:24px;margin-top:32px;color:var(--muted)}
.q-outputs li{display:flex;align-items:center;gap:8px;white-space:nowrap}
.q-outputs svg{width:24px;height:24px;color:var(--ink)}
.q-public #create{display:block;min-width:0;padding:32px;background:var(--panel);border:1px solid var(--rule);border-radius:24px}
.q-public .q-field{display:flex;flex-direction:column;align-items:stretch;gap:8px;min-width:0;margin:0;color:var(--ink);text-align:left}
.q-public #qTopic,.q-public .q-choice{display:flex;align-items:center;justify-content:space-between;min-width:0;min-height:48px;width:100%;margin:0;border-radius:12px;border:1px solid var(--line)!important;box-shadow:none!important;outline:none;padding:8px 12px;background:var(--paper)!important;color:var(--ink)!important;text-align:left}
.q-public #qTopic{min-height:56px;font:var(--title-3);padding-inline:16px}
.q-public #qTopic::placeholder{color:var(--quiet);opacity:1}
.q-public .q-choices{display:grid;grid-template-columns:1fr 1fr .9fr;gap:8px;margin:24px 0 32px}
.q-public .q-choice{position:relative;gap:4px}
.q-choice span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.q-choice svg{width:16px;height:16px;color:var(--muted)}
.q-choice select{position:absolute;cursor:pointer;opacity:0;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;min-width:0;font:var(--body-3);background:var(--paper);color:var(--ink)}
.q-public #qTopic:hover,.q-public .q-choice:hover{border-color:var(--quiet)!important}
.q-public #qTopic:focus,.q-public .q-choice:focus-within{border-color:var(--accent)!important;outline:2px solid var(--accent);outline-offset:2px}
.q-public #qTopicError{margin:12px 0 0;color:var(--ink)}
.q-public .q-primary,body.q-home .q-modal .btn{min-height:48px;padding:8px 12px;background:var(--accent);color:var(--on-accent);border-radius:12px;gap:8px;border:0}
.q-public #create .q-primary{width:100%}
.q-public .q-primary:hover,body.q-home .q-modal .btn:hover{opacity:.88}
.q-primary svg{transition:transform .5s var(--curve)}
.q-primary:hover svg{transform:translateX(4px)}
.q-public .q-quick{display:flex;align-items:center;justify-content:center;gap:8px;margin:16px auto 0;color:var(--muted)}
.q-quick svg{width:16px;height:16px}
.q-quick button:hover{text-decoration:underline;text-underline-offset:4px}
.q-workflow,.q-guide{display:grid;grid-template-columns:1fr 2fr;gap:48px;padding:80px 0 96px}
.q-workflow{border-top:1px solid var(--rule)}
.q-workflow ol{list-style:none}
.q-workflow li{display:grid;grid-template-columns:48px 1fr;gap:8px 16px;align-items:baseline}
.q-workflow li+li,.q-guide article+article{margin-top:32px;padding-top:32px;border-top:1px solid var(--rule)}
.q-workflow li span{font-variant-numeric:tabular-nums;color:var(--quiet)}
.q-workflow li p{grid-column:2}
.q-workflow li p,.q-guide p,.q-story p{color:var(--muted);max-width:36em}
.q-story{padding:80px 0 96px;text-align:center;background:var(--panel)}
.q-story h2{max-width:680px;margin:0 auto}
.q-story h2 br{display:block;content:'';margin-top:12px}
.q-story p{margin:24px auto 32px}
.q-public #qDownloadOffline{padding:8px 12px;border:1px solid var(--accent);border-radius:12px;min-height:48px}
.q-public #qDownloadOffline:hover{background:var(--hover)}
.q-public .q-guide p{margin-top:12px}
.q-last{padding:80px 16px;text-align:center;background:var(--panel)}
.q-last h2{margin-bottom:32px}
.q-last .q-primary{min-width:176px}
.q-public footer{display:flex;align-items:center;gap:24px;min-height:96px;padding-block:24px;color:var(--muted);font:var(--caption-2)}
.q-public footer span{margin-right:auto}
body.q-home .q-modal{width:min(100% - 32px,560px);padding:32px;background:var(--panel);border:1px solid var(--rule);border-radius:24px}
body.q-home .q-modal::backdrop{background:rgb(0 0 0 / .8)}
body.q-home .q-modal h2{font:var(--heading-5)}
body.q-home .q-modal p{font:var(--body-3);margin:16px 0 24px}
body.q-home .q-modal .btn{font:var(--button-md);min-width:96px}
.q-reveal{opacity:.3;transition:opacity .5s var(--curve)}
.q-rise{opacity:0;transform:translateY(32px);transition:opacity .7s var(--curve),transform .7s var(--curve)}
.q-visible{opacity:1;transform:none}
@media(max-width:1100px){
 .q-wrap{width:calc(100% - 64px)}
 .q-public .heading-1{font:var(--heading-2)}
 .q-public .q-intro h1{font-size:36px}
 .q-workflow,.q-guide{gap:32px}
}
@media(max-width:960px){
 .q-wrap{max-width:680px}
 .q-hero{grid-template-columns:1fr}
 .q-public .q-intro h1{font-size:40px}
 .q-public .q-hero{margin-block:32px 48px}
 .q-public h1{margin:16px auto}

 .q-public #create{width:min(100%,528px)}
 .q-workflow,.q-guide{grid-template-columns:1fr;gap:40px;padding:64px 0}
 .q-story,.q-last{padding:64px 0}
 .q-bar{gap:24px}
 .q-header nav{gap:24px}
}
@media(max-width:760px){
 .q-wrap,.q-bar{width:min(100% - 48px,528px)}
 .q-header{padding-top:16px}
 .q-bar{padding:8px 12px 8px 16px;gap:8px}
 .q-bar .q-brand{margin-right:auto;font:var(--button-md)}
 .q-header .q-enter{padding:8px 12px}
 .q-header .q-enter svg{display:none}
 .q-public #qHamb{display:grid;align-content:center;justify-items:center;position:relative;gap:4px;width:40px;height:40px;z-index:2;border-radius:12px}
 #qHamb i{width:20px;height:2px;border-radius:2px;background:currentColor;transition:transform .5s var(--curve)}
 #qHamb[aria-expanded=true] i:first-child{transform:translateY(3px) rotate(45deg)}
 #qHamb[aria-expanded=true] i:last-child{transform:translateY(-3px) rotate(-45deg)}
 .q-header nav{display:none}
 .q-open nav{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:64px 24px;gap:24px;z-index:1;background:color-mix(in srgb,var(--paper) 96%,transparent);backdrop-filter:blur(24px);font:var(--heading-5);overflow:auto}
 body:has(.q-header.q-open){overflow:hidden}
 .q-open nav>*{animation:q-link-in .5s var(--curve) both}
 .q-open nav>:nth-child(2){animation-delay:60ms}
 .q-open nav>:nth-child(3){animation-delay:120ms}
 .q-open nav>:nth-child(4){animation-delay:180ms}
 @keyframes q-link-in{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
 .q-public .heading-2{font:var(--heading-3)}
 .q-public .heading-3{font:var(--heading-4)}
 .q-workflow,.q-guide{gap:32px;padding:48px 0 64px}
 .q-workflow li{grid-template-columns:24px 1fr}
 .q-workflow li+li,.q-guide article+article{margin-top:24px;padding-top:24px}
 .q-public footer{display:grid;grid-template-columns:auto 1fr;justify-items:start;gap:16px}
 .q-public footer #qOffline{font:var(--caption-4);margin:0;justify-self:end}
 .q-public footer button:last-child{justify-self:end}
}
@media(max-width:512px){
 .q-wrap,.q-bar{width:calc(100% - 32px)}
 .q-public .q-hero{margin-block:24px 32px}
 .q-public .q-intro{padding:24px 16px}
 .q-public .q-intro h1{font-size:34px}
 .q-public .q-board{padding:12px}
 .q-public .q-board #create{padding:12px}
 .q-public .q-choices{gap:4px}
 .q-public .q-choice{padding-inline:4px}
 .q-public .heading-1{font:var(--heading-3)}
 .q-public h1 span+span{margin-top:4px}
 .q-public .q-lead{font:var(--body-3)}
 .q-public .q-outputs{margin-top:24px;gap:16px}
 .q-outputs li{gap:4px}
 .q-outputs svg{width:20px;height:20px}
 .q-public #create{padding:16px;border-radius:24px}
 .q-public .q-choices{gap:4px;margin:16px 0 24px}
 .q-public #qTopic,.q-public .q-choice,.q-public #create .q-primary{border-radius:8px}
 .q-public .q-choice{padding:8px 4px;gap:2px}
 .q-public .q-choice svg{width:12px;height:12px}
 .q-public .q-quick{font:var(--caption-4)}
 .q-public #qTopic{min-height:48px}
 .q-last .heading-3{font:var(--heading-5)}
 .q-story p{font:var(--caption-2)}
}
@media(max-width:374px){
 .q-public .heading-1,.q-public .heading-2{font:var(--heading-4)}
 .q-public .q-outputs{gap:12px;font:var(--caption-4)}
 .q-public .q-lead{font:var(--caption-2)}
 .q-public .q-intro h1{font-size:30px}
 .q-public .q-board{padding:8px}
 .q-public .q-board #create{padding:8px}
 .q-public .q-outputs{margin-top:16px}
 .q-public .q-choices{gap:4px}
 .q-public .q-choice{font:var(--caption-4);padding-inline:4px}
 .q-public .q-brand{gap:4px}
 .q-public footer .q-brand{font:var(--button-md)}
}
@media(prefers-reduced-motion:reduce),print{
 .q-public *,.q-public *:after{transition:none!important;animation:none!important}
 .q-public :is(.q-rise,.q-reveal){opacity:1;transform:none}
 .q-public .q-primary:hover svg,.q-public :is(button,a):active{transform:none!important}
}
@media(forced-colors:active),print{.q-public h1{-webkit-text-fill-color:currentColor;background:none}}
`;
