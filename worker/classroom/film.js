import {shots,kinds,props,validateShot} from './director.js';
export {shots,kinds,props,validateShot};
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
const ink='#273749',cream='#fff8e6',orange='#ff8247',teal='#087e78',yellow='#ffca50';
const unit=x=>Math.min(1,Math.max(0,x));
function ease(x){x=unit(x);return x*x*(3-2*x)}
function pop(x){x=unit(x)-1;return 1+2.5*x*x*x+1.5*x*x}
export function frame(c,s,u,time,voice=true){
 c.save();c.scale(c.canvas.width/1280,c.canvas.height/720);
 c.lineCap='round';c.lineJoin='round';
 function path(d,color,line=ink,w=4){
  const p=typeof d==='string'?new Path2D(d):d;
  if(color){c.fillStyle=color;c.fill(p)}
  if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
 }
 function oval(x,y,rx,ry,col,line=null,w=4){
  const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,tau);path(p,col,line,w)
 }
 function box(x,y,w,h,r,col,line=null,lw=4){
  const p=new Path2D();p.roundRect(x,y,w,h,r);path(p,col,line,lw)
 }
 function group(x,y,scale,angle,fn){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);fn();c.restore()
 }
 function label(text,x,y,size,color=ink,max=1000){
  c.font='bold '+size+'px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(text,x,y,max);
 }
 function stroke(x,y,a,b,col=ink,w=4){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function arrow(x,y,a,b,col=teal){
  const r=Math.atan2(b-y,a-x);stroke(x,y,a,b,col,7);
  for(const k of [-.58,.58])stroke(a,b,a-18*cos(r+k),b-18*sin(r+k),col,7)
 }
 function star(x,y,r,col=yellow){
  group(x,y,r/20,time*.3,()=>path('M0 -22 Q3 -3 19 0 Q3 3 0 22 Q-3 3 -19 0 Q-3 -3 0 -22Z',col,null))
 }
 function cloud(x,y,z){
  group(x,y,z,0,()=>path('M-90 24 C-135 24 -127 -34 -81 -26 C-76 -95 24 -94 32 -40 Q74 -51 86 -12 C126 -12 124 25 92 25Z','#ffffffbb',null))
 }
 function animal(x,y,z,bunny=false,flip=false,talk=true){
  const bob=sin(time*4+(bunny?1:0))*4;
  group(x,y,z,0,()=>{
   if(flip)c.scale(-1,1);
   const fur=bunny?'#fff9ed':orange,shadow=bunny?'#d7dbe2':'#d95d37';
   oval(0,128,92,12,'#17385426');
   if(!bunny)group(-42,76,1,.18*sin(time*3),()=>{
    path('M0 21 Q-88 54 -100 -51 Q-75 -28 -44 -31 Q-5 -33 0 21',fur);
    path('M-100 -51 Q-75 -28 -44 -31 L-52 -11 L-65 -15 L-69 13 Q-94 -9 -100 -51Z',cream);
   });
   for(const dx of [-32,32])oval(dx,112,24,15,ink,ink);
   group(0,bob,1,0,()=>{
    box(-57,10,114,98,32,bunny?'#4d91dd':teal,ink,5);
    path('M-52 35 Q-90 46 -67 79 Q-44 88 -40 64',fur);
    group(48,49,1,-.5+.37*sin(time*4),()=>{
     box(-6,-15,63,33,16,fur,ink);oval(51,0,14,13,cream);
    });
    path('M-41 30 L4 72 L40 30Z',yellow);
    group(0,-35,1,.05*sin(time*2.6)+(s.question?-.09:0),()=>{
     for(const side of [-1,1])group(side*51,-43,1,side*(.2+.06*sin(time*3)),()=>{
      if(bunny){box(-20,-100,40,123,22,fur,ink,5);box(-10,-83,20,85,12,'#ffb19f')}
      else{path('M-33 16 Q-34 -70 -19 -75 Q-7 -77 34 -11',fur,ink,5);path('M-21 -4 L-17 -54 L12 -12Z',shadow,null)}
     });
     path('M-83 -6 Q-74 -80 1 -77 Q76 -77 84 -7 L101 17 Q75 70 3 70 Q-74 69 -101 17Z',fur,ink,5);
     if(!bunny)path('M-96 17 Q-35 6 6 39 Q39 8 96 17 Q69 66 4 67 Q-64 66 -96 17',cream,null);
     for(const dx of [-35,42]){
      oval(dx+5,0,10,Math.abs(sin(time*1.29))<.085?2:16,ink);
      oval(dx+7,-5,3,3,'white');
      oval(dx*1.55,21,14,7,'#ff9e89');
     }
     oval(8,17,9,6,ink);
     if(talk&&voice&&sin(time*22)>.05){oval(9,35,12,7+6*sin(time*22),ink);oval(9,40,7,3,'#ff9487')}
     else path('M-5 29 Q9 42 23 29',null,ink,4);
     if(!bunny){path('M-68 -54 Q-25 -108 42 -77 L77 -52 Q-7 -37 -68 -54',teal);box(-61,-60,154,15,8,yellow,ink);oval(1,-83,10,7,yellow,ink)}
    });
   });
  })
 }
 function prop(name,x,y,size,rotation=0,color=orange){
  if(name==='狐狸'||name==='兔子'){animal(x,y,size/130,name==='兔子',x>640);return}
  group(x,y,size/60,rotation,()=>{
   switch(name){
    case '云':cloud(0,0,.6);break;
    case '太阳':
     for(let i=0;i<12;i++)group(0,0,1,i*pi/6+time*.2,()=>stroke(0,48,0,58,'#efa52a',7));
     oval(0,0,38,38,yellow,'#eb942a',4);oval(-13,-12,10,6,'#fff6ae');break;
    case '月亮':path('M-4 -56 A56 56 0 1 0 50 24 Q-25 31 -4 -56',yellow);break;
    case '星星':star(0,0,48);break;
    case '水滴':path('M0 -54 C-120 90 120 90 0 -54','#4bc5f4');oval(-18,16,7,12,'#fff');break;
    case '苹果':path('M0 -29 C-76 -67 -54 74 0 43 C56 74 75 -67 0 -29','#ff6656');stroke(0,-25,-4,-52,ink,6);oval(15,-45,16,9,'#79b759',ink);oval(-26,-8,7,12,'#ffa586');break;
    case '树':box(-8,7,16,54,5,'#a66941',ink);path('M-42 22 Q-73 -5 -36 -24 Q-24 -79 16 -56 Q40 -54 39 -25 Q76 9 39 26Z','#65bd75');break;
    case '书':path('M-62 -39 Q-26 -45 0 -27 Q25 -45 62 -39 L62 37 Q32 32 0 50 Q-32 32 -62 37Z',cream);stroke(0,-27,0,49);for(let i=-16;i<24;i+=13){stroke(-47,i,-14,i+6,teal);stroke(14,i+6,47,i,teal)}break;
    case '花':for(let i=0;i<6;i++)group(0,0,1,i*pi/3,()=>oval(0,31,16,22,'#ff8d87',ink,3));oval(0,0,22,22,yellow,ink);break;
    case '石头':path('M-56 19 L-36 -24 L1 -40 L44 -22 L55 13 L29 38 L-34 38Z','#8390ac');path('M-36 -24 L1 -40 L44 -22 L12 -6Z','#bccde1',null);break;
    case '船':path('M-75 -21 Q2 -6 75 -21 L46 24 Q0 39 -46 24Z','#ff875a');oval(0,-20,75,14,'#c75540',ink);break;
    case '木块':box(-56,-32,112,64,6,'#f8b75d',ink);oval(23,1,14,8,null,'#b77136');stroke(-41,-12,-6,-12,'#b77136');stroke(-38,12,2,12,'#b77136');break;
    case '地球':oval(0,0,55,55,'#49a7ef',ink);path('M-41 -32 Q-10 -65 15 -46 L11 -23 L-16 -8 L-22 19 L-34 -6Z M29 -1 L50 8 Q43 39 9 50 L21 26 L4 6Z','#94d876',null);break;
    case '泥团':oval(0,0,48,45,orange,ink);oval(-14,-16,14,7,'#ffb994');break;
    case '球':oval(0,0,49,49,color,ink);path('M-47 -9 Q0 30 47 -9 M-6 -46 Q32 -10 -6 46',null,ink);break;
    case '圆':oval(0,0,50,50,color,ink);break;
    case '方框':box(-55,-40,110,80,5,color,ink);break;
    case '三角':path('M0 -52 L-55 45 H55Z',color);break;
   }
  });
 }
 const night=s.kind==='orbit'||s.kind==='story'&&s.actors.some(a=>a[0]==='月亮');
 const bg=c.createLinearGradient(0,0,0,650);
 bg.addColorStop(0,night?'#182553':'#ace5f0');bg.addColorStop(1,night?'#5263a1':'#fff8d8');box(0,0,1280,720,0,bg);
 if(night){for(let i=0;i<44;i++)star(i*197%1280,i*i*43%610,3+2*sin(i+time),'#fff9ca')}
 else {
  cloud(110+time*6%1320,160,.83);cloud(1060+time*4%600,112,1.3);cloud(730+time*5%800,275,.69);
  path('M0 475 Q120 298 408 495 T900 466 Q1090 318 1280 436 V680 H0Z','#99d5b3',null);
  path('M0 510 Q330 422 687 528 T1280 464 V690 H0Z','#69bda3',null);
  path('M0 571 Q400 519 769 570 T1280 525 V690 H0Z','#d0e993',null);
  for(let i=0;i<23;i++){const x=i*223%1280,y=572+i*13%64;stroke(x,y,x+6,y-8,'#89b875',4)}
 }
 const t=(s.i+u)/s.length;
 const opening=ease(t*4);
 const isScene=s.kind==='story'||s.kind==='read';
 if(!isScene){
  animal(153,479,1.13);
  if(s.question)group(208,226,pop(u*3),.14,()=>label('?',0,0,96,night?yellow:ink));
 }
 const title=s.focus||s.topic;
 if(title){
  const width=Math.min(900,Math.max(220,Array.from(title).length*37+90));
  box(640-width/2,26,width,68,34,ink);label(title,640,58,36,cream,width-54);
 }
 if(s.kind==='sketch'){
  box(285,127,940,455,38,'#fffdf4',ink,5);
  for(let col=0;col<21;col++)for(let row=0;row<10;row++)oval(352+col*40,174+row*40,2,2,'#dbe5dc');
  const tags=[];
  for(const [mode,points,color,tag,delay,dx,dy] of s.paths){
   const f=ease((t-delay)/Math.min(1-delay,.34));
   if(!f)continue;
   const pts=[];
   for(let i=0;i<points.length;i+=2)pts.push([352+8*Math.max(0,Math.min(100,points[i]+dx*f)),174+3.6*Math.max(0,Math.min(100,points[i+1]+dy*f))]);
   const [x,y]=pts[0],end=pts.at(-1);
   if(mode==='点')oval(x,y,12*f,12*f,color,ink,3);
   else if(mode==='面'){
    const shape=new Path2D();shape.moveTo(x,y);pts.slice(1).forEach(p=>shape.lineTo(...p));shape.closePath();
    c.save();c.globalAlpha=f;path(shape,color,ink,4);c.restore();
   }else{
    const trace=(dx||dy)?1:f;
    for(let k=1;k<pts.length;k++){
     const a=unit(trace*(pts.length-1)-k+1);
     if(a<=0)continue;
     const [x0,y0]=pts[k-1],[X,Y]=pts[k];
     const tool=mode==='箭头'&&k===pts.length-1?arrow:stroke;
     tool(x0,y0,x0+(X-x0)*a,y0+(Y-y0)*a,color,6);
    }
   }
   if(tag&&f>.45){
    const w=Math.min(230,tag.length*24+32);
    const tx=Math.max(304+w/2,Math.min(1205-w/2,end[0]));
    let ty=end[1]<190?end[1]+36:end[1]-33;
    for(const prior of tags)if(Math.abs(tx-prior.x)<(prior.w+w)/2+4&&Math.abs(ty-prior.y)<46)ty=prior.y+47;
    tags.push({x:tx,y:Math.min(ty,553),w,tag});
   }
  }
  for(const a of tags){box(a.x-a.w/2,a.y-21,a.w,42,15,ink);label(a.tag,a.x,a.y-2,23,cream,a.w-14)}
 }else if(s.kind==='strip'){
  // A verbal cue must not refer to a guide that has yet to appear.
  const revealAtStart=/虚线|对齐|两格合起来|正好有/.test(s.line)&&!s.question;
  const stage=revealAtStart?Math.max(t,.52+.48*u):t;
  const rows=s.unequal?[[1,2],[1,2]]:s.values;
  const x=345,w=780;
  box(285,133,930,420,38,'#fffdf1',ink,5);
  rows.forEach(([a,b],r)=>{
   const y=rows.length===1?315:225+174*r,ratio=s.unequal&&r===1?.32:a/b;
   const p=ease((stage-.08-r*.13)*2.8);
   box(x,y,w,76,10,'#cceee7',ink,4);
   if(p)box(x+2,y+2,(w-4)*p*ratio,72,7,r?'#f9bb45':'#ff7955');
   for(let k=1;k<b;k++){
    const xx=x+w*(s.unequal&&r===1?.32:k/b);
    const h=ease((stage-.24*k/b-r*.12)*5);
    stroke(xx,y,xx,y+76*h,ink,4);
   }
   if(stage>.43){
    const center=x+w*ratio/2;
    stroke(x,y-13,x+w*ratio,y-13,ink,3);
    for(const xx of [x,x+w*ratio])stroke(xx,y-21,xx,y-9,ink,3);
    group(center,y-46,pop((stage-.43)*6),0,()=>label(s.unequal?(s.question?'?':r?'两份不等长':'两份等长'):a+' / '+b,0,0,38,ink,230));
   }
   if(!s.unequal&&stage>.45&&b<=10){
    for(let k=0;k<b;k++){
     const reveal=pop((stage-.45-k*.26/b)*10);
     if(reveal)group(x+w*(k+.5)/b,y+35,reveal,0,()=>label(k+1,0,0,29,k<a?ink:'#35635e'));
    }
   }
   if(rows.length===1&&stage>.58){
    const desc='平均分成 '+b+' 份，取其中 '+a+' 份';
    label(desc,735,460,36,teal);
   }
  });
  if(s.unequal&&stage>.53){
   const f=ease((stage-.53)*6);
   c.setLineDash([7,8]);stroke(x+w*.5,303,x+w*.5,304+175*f,'#b94c31',4);c.setLineDash([]);
   if(stage>.78)arrow(x+w*.32,509,x+w*.5,509,'#c95435');
  }
  if(rows.length===2&&stage>.61&&!s.unequal){
   const end=x+w*rows[0][0]/rows[0][1];
   c.setLineDash([8,10]);stroke(end,304,end,304+170*ease((stage-.61)*3),'#a73326',4);c.setLineDash([]);
  }
 }else if(s.kind==='tank'){
  const water=343;
  box(345,165,803,390,28,'#ffffffa8',ink,6);
  const predict=s.question&&/猜|预测|怎样|谁|哪|会浮|会沉|能浮/.test(s.line);
  const previous=s.i&&!s.previousQuestion;
  const fall=predict?0:previous?1:ease((u-.1)*2.4);
  const xx=[556,938],names=s.clay?['泥团','船']:['木块','石头'];
  names.forEach((name,i)=>{
   const sink=s.clay?!i:i,depth=water+(sink?150:-10);
   const y=246+(depth-246)*fall+(!sink?7*sin(time*4)+18*sin(16*(u-.5))*Math.exp(-6*Math.max(0,u-.5))*fall:0);
   prop(name,xx[i],y,71,sink?.25*fall:.05*sin(time*4));
   if(!previous&&!predict&&u>.21&&u<.47){
    const f=(u-.21)/.26;
    for(const side of [-1,1])oval(xx[i]+side*(65+f*42),water-55*sin(pi*f),6,9,'#47bdee');
   }
   if(sink&&fall>.6)for(let k=0;k<6;k++)oval(xx[i]+41*sin(k+time),490-(time*65+k*29)%140,5,5,'#ffffffc9');
  });
  c.beginPath();c.moveTo(350,water);
  for(let i=0;i<=794;i+=2)c.lineTo(350+i,water+5*sin(i/29+time*3));
  c.strokeStyle='#1288af';c.lineWidth=5;c.stroke();c.lineTo(1144,532);c.quadraticCurveTo(1144,551,1120,551);c.lineTo(372,551);c.quadraticCurveTo(350,551,350,530);c.fillStyle='#27b8e56b';c.fill();
  xx.forEach((x,i)=>{box(x-91,123,182,55,27,ink);label(s.clay?['实心泥团','薄壁泥船'][i]:names[i],x,149,29,cream)});
 }else if(s.kind==='cycle'){
  prop('太阳',395,193,70);cloud(867,222,1.4);
  path('M676 543 L1010 264 L1230 541Z','#51a79a',ink);
  path('M935 330 L1010 264 L1080 351 L1018 325 L990 345Z',cream,null);
  path('M297 525 Q512 474 715 530 Q880 570 1178 518 Q1062 635 576 601 Q355 599 297 525Z','#47bdee','#147ea4');
  for(let k=0;k<6;k++){
   const f=(time*.24+k/6)%1;
   oval(518+40*sin(f*6+k),524-255*f,9,9,'#ffffffb0');
  }
  arrow(595,449,595,285);label('蒸发',674,365,34);
  if(t>.24||/云|降水|下雨/.test(s.line)){cloud(782,229,opening);label('凝结',838,196,34)}
  if(t>.53||/降水|下雨/.test(s.line)){
   for(let i=0;i<14;i++)prop('水滴',735+i*16,274+(time*170+i*47)%146,10);
   label('降水',1058,421,32,cream);
  }
 }else if(s.kind==='sprout'){
  const h=223*ease((t-.2)*1.8);
  box(410,413,670,187,32,'#b8784d',ink);
  for(let k=0;k<50;k++)oval(436+k*179%615,431+k*31%147,7,4,'#945c38');
  stroke(738,449,730,453+125*ease(t*3),cream,10);
  for(const d of [-1,1])stroke(736,495,737+43*d*opening,497+55*opening,cream,6);
  oval(741,444,40,27,'#ffc35e',ink);
  stroke(740,423,740,423-h,'#20885f',16);
  for(const d of [-1,1])group(740,423-h,pop((t-.23)*3),d*.5,()=>oval(d*67,0,72,27,'#70c655',ink));
  if(t>.75&&/开花|花朵/.test(s.context))prop('花',740,399-h,53*pop((t-.75)*5));
 }else if(s.kind==='orbit'){
  oval(750,352,344,205,null,'#b4ceff77',4);prop('太阳',750,352,105);
  const a=-tau*t;prop('地球',750+344*cos(a),352+205*sin(a),54,time);
 }else{
  const read=s.kind==='read',custom=s.actors.some(a=>a[0]==='狐狸'||a[0]==='兔子');
  const focus=s.line.split(/[，。？！；：]/).filter(Boolean).sort((a,b)=>b.length-a.length)[0]||title;
  if(!custom){
   animal(157,480,1.09,false,false,!s.question);
   animal(1122,485,1,true,true,s.question);
  }
  if(read||!s.actors.length){
   group(640,301,pop(u*4),0,()=>{
    box(-360,-115,720,230,35,cream,ink,5);
    const side=s.question?1:-1;
    group(0,0,1,0,()=>{c.scale(side,1);path('M299 112 L384 151 L345 90',cream,ink)});
    const lines=focus.length>13?[focus.slice(0,Math.ceil(focus.length/2)),focus.slice(Math.ceil(focus.length/2))]:[focus];
    lines.forEach((v,k)=>{const y=lines.length===1?0:k*72-36;stroke(-v.length*21,y+19,-v.length*21+v.length*42*ease((u-k*.24)*2),y+19,yellow,16);label(v,0,y,47,ink,645)});
   });
   prop('书',640,513+sin(time*3)*6,74);
  }else for(const [name,x,y,X,Y,size,tag,color,delay] of s.actors){
   const a=306+x*6.7,b=180+y*3.21,v=ease((t-delay)/(1-delay)*1.38);
   const px=a+(X-x)*6.7*v,py=b+(Y-y)*3.21*v;
   if(name==='箭头'||name==='线'){if(v>.03)(name==='箭头'?arrow:stroke)(a,b,px,py,color,6)}
   else if(t>=delay)prop(name,px,py,size*pop((t-delay)*7),0,color);
   if(tag&&v>.5){box(px-96,py+size+2,192,42,18,ink);label(tag,px,py+size+21,24,cream,176)}
  }
 }
 if(s.question&&!voice){
  for(let i=0;i<3;i++)oval(597+43*i,607+sin(time*6+i)*6,10,10,ink)
 }
 box(0,644,1280,76,0,ink);label(s.line,640,678,34,cream,1180);
 box(0,715,1280*t,5,0,yellow);
 c.restore()
}
