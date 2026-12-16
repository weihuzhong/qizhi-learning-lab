// A static file for places where even the first visit must work without a server.
import {readFile,writeFile} from 'node:fs/promises';
import {zipSync,strToU8} from 'fflate';
export async function buildPortable(){
 const file=name=>readFile('public/'+name);
 const media=['book.svg','classroom-cover.jpg','paper-bridge.jpg','bridge.pptx',...Array.from({length:8},(_,i)=>'slide-'+(i+1)+'.png')];
 const data={};
 for(const name of media){
  const ext=name.split('.').pop();
  const mime={svg:'image/svg+xml',jpg:'image/jpeg',png:'image/png',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation'}[ext];
  data['/media/'+name]='data:'+mime+';base64,'+(await file('media/'+name)).toString('base64');
 }
 let html=(await file('index.html')).toString();
 // The portable copy has no backend. It must never fall through to the public service.
 html=html.replace('<meta charset="utf-8">',()=>`<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; connect-src data:; base-uri 'none'"><script>
 const offlineMedia=${JSON.stringify(data)};
 const nativeFetch=window.fetch.bind(window);
 window.fetch=async (path,options)=>{if(typeof path==='string'&&Object.hasOwn(offlineMedia,path))return nativeFetch(offlineMedia[path]);throw Error('离线版只提供本机备课和导出')};
 </script><style>#qOnline,#qDesignPanel,#qRewrite,#generateLesson,[data-route=account],[data-route=online],[data-qnav=online],[data-preptab=dialogue],#qDiscuss,#qAudit,#qOcr,#qDownloadOffline{display:none!important}</style>`)
 .replaceAll('src="/media/book.svg"','src="'+data['/media/book.svg']+'"')
 .replace('href="/media/book.svg"','href="'+data['/media/book.svg']+'"')
 .replace('href="/media/bridge.pptx"','href="'+data['/media/bridge.pptx']+'"')
 .replace("src=\"/media/slide-${slide}.png\"", 'src="${offlineMedia["/media/slide-"+slide+".png"]}"')
 .replace("src='/media/slide-'+slide+'.png'","src=offlineMedia['/media/slide-'+slide+'.png']")
 .replace("if(a.photo){el.src=a.photo;","if(a.photo){el.src=offlineMedia[a.photo]||a.photo;")
 .replaceAll("url('/media/classroom-cover.jpg')","url('"+data['/media/classroom-cover.jpg']+"')")
 .replace('教师与支教团队的 AI 备课助手','启知未来离线版 · 本机备课与导出')
 .replace('云端连接中断 · 可在本机备课','离线版 · 仅保存在本机')
 .replaceAll("if(attempt<3)setTimeout","if(false)setTimeout")
 .replace("if('serviceWorker'in navigator","if(false&&'serviceWorker'in navigator")
 .replaceAll("qizhi-v1","qizhi-portable-v1");
 for(const name of ['pptx','docx','zip']){
  const code=(await file('vendor/'+name+'.js')).toString().replace(/<\/script/gi,'<\\/script');
  html=html.replace('<script src="/vendor/'+name+'.js"></script>',()=>'<script>'+code+'</script>');
 }
 const guide='解压后使用 Chrome 或 Edge 打开“启知未来离线版.html”。\r\n选择纸桥示例，可编辑教学环节、切换课堂条件、导出教学包。\r\n离线版不提供在线模型、账号同步、团队协作及图片文字识别。请在关闭浏览器前导出需要保留的作品。\r\n随附纸桥课件和教师试用资料。使用前请核对学情、教材及课堂安全。';
 const contents={'使用说明.txt':strToU8(guide),'启知未来离线版.html':strToU8(html),'纸桥为什么能承重.pptx':new Uint8Array(await file('media/bridge.pptx')),'匿名试用与盲评资料.zip':new Uint8Array(await file('media/pilot.zip'))};
 await writeFile('public/portable.zip',zipSync(contents,{level:6}));
}
