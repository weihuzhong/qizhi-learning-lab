// Scene identifiers are local layout instructions, never taken from model output.
export function fractionLesson(b){
 if(!/数学/.test(b.subject)||! /^(分数的初步认识|分数初步认识|认识分数|认识几分之一|分数的意义|分数的大小比较|比较分数大小|分数大小比较|同分子分数大小比较|分数的大小|分数)$/.test(b.topic.trim()))return;
 const mins=[.12,.24,.28,.2].map(x=>Math.round(b.minutes*x));mins.push(b.minutes-mins.reduce((a,x)=>a+x,0));
 const rows=[
 ['判断平均分','展示对半分和偏分的两条等长纸带，追问两份是否一样长。','指认哪条涂了二分之一，说出依据。','能指出两份必须同样长。'],
 ['读懂分数','把同样长的纸带分别对折一次、两次并展开，标出其中一份。','给涂色部分标数，解释分母和分子。','说出平均分成几份，取了几份。'],
 ['对齐比较','两条纸带左端对齐，把二分之一与四分之一的右端作比较。','用涂色部分的长度说明哪一个分数更大。','能在相同整体上比较一份的大小。'],
 ['变式验证','改涂四份中的两份，追问分数写法不同，涂色能一样长吗？','对齐折痕，用图解释结果。','指出两小份合起来与一大份等长。'],
 ['独立迁移','让学生独立画两条等长纸带，一条三等分，另一条六等分。','各涂一份，比较三分之一与六分之一。','图中整体等长、每条平均分，正确比较并说明理由。']
 ];
 return {title:b.topic,objectives:['在同样长的纸带上表示几分之一，用平均分和涂色长度解释比较结果。'],keypoints:['相同的整体与平均分'],difficulties:['区分份数与每份大小'],preparation:['每人几条同样长的纸带、铅笔和直尺。无投影可在黑板画图。'],phases:rows.map(([name,teacher,student,check],i)=>({minutes:mins[i],name,teacher,student,check})),assessment:[rows.at(-1)[3]],board:['平均分 → 取一份 → 对齐比较','1/2 > 1/4，2/4 = 1/2'],homework:['画两条同样长的纸带，比较 1/4 和 1/8。'],differentiation:['先折再涂，进阶尝试解释两条纸带长度不同时的情况。'],reflection:['哪种错误来自没有平均分？'],sources:['启知未来原创纸带活动，适合初识分数，课前请核对教材进度。']};
}

export function classroomSequence(p,b){
 const a=p.phases,labels=a.map(x=>x.name).join('|'),source=a.map(x=>x.teacher+' '+x.student).join(' ');
 let rows;
 if(labels==='阅读设问|事实与推断|证据配对|比较观点|独立表达'&&/小林在出发前两次检查工具清单/.test(source))rows=[
 ['说一个人的特点，要拿得出证据。','先请学生说说怎样知道一个人细心。','封面','book'],
 ['出发之前','小林出发前，两次检查工具清单。\n发现同伴少带了水，他提醒同伴，又停下来等他。','原创短文。先默读，第二遍只圈出动作词，暂不提示性格。','要点','passage'],
 ['小林给你什么印象？','先写一个词。\n再回到短文，给让你这样想的词句画线。','接受不同判断。追问哪句话让你这样想。','提问'],
 ['哪句话说的是文中的事实？','小林检查了两次清单。\n小林从来不犯错。','第一句复述事实，第二句超出了文本。追问“从来”需要多少证据。','对照'],
 ['从动作读到人物','两次检查清单 → 怕遗漏 → 做事细心。\n他停下来等同伴，又能说明什么？','示范证据到判断的中间一步。可答体贴，因为他愿意花时间等同伴。','要点'],
 ['检查两次，哪种解释更有依据？','他做事很细心。\n他担心自己会出错。','哪一个细节能把两种解释区分开？两者都可能，不能把推测写成事实。','对照'],
 ['让你的判断经得起追问','我觉得小林可能很____。\n从____和____可以看出，因为____。','独立写或说，检查是否有两个具体动作，能否说明两者与判断的关系。','提问'],
 ['换一个故事试试','小雨把伞往同桌那边挪了挪，自己的肩头淋湿了。\n你怎样评价小雨？哪个动作支持你的判断？','原创迁移。可以从“挪”推断她在照顾同桌，提醒学生避免“她总是这样”。','要点','passage']
 ];
 if(labels==='判断平均分|读懂分数|对齐比较|变式验证|独立迁移'&&/纸带/.test(source))rows=[
 ['同样长的纸带，平均分的份数越多，每份越长吗？','准备等长纸带，允许学生先用手比画。','封面','ribbon'],
 ['两条纸带都涂了一半吗？','两条纸带一样长。\n先选一条，再说说怎样验证。','折一折，首尾重合，看两段能否完全重合。暂不展示分数。','要点','unequal'],
 ['怎样才是二分之一？','把一整条平均分成两份，其中一份就是 1/2。\n另一条虽然也分成两份，为什么不行？','下边一条没有平均分。让学生指着分界线说明要往哪边移。','要点','unequal'],
 ['读懂四分之一','平均分成 4 份，涂其中的 1 份，写作 1/4。\n在图上指一指，4 和 1 各表示什么？','分母记录平均分的总份数，分子记录取了几份。请学生再指一个不同位置的四分之一。','要点','quarter'],
 ['哪一段更长？','把两条纸带的左端对齐。\n1/2 和 1/4，哪一个大？用图说理由。','等长的整体，平均分成的份数越多，每一份越短。1/2 大于 1/4。不要把结论扩展到任意两个分数。','提问','half'],
 ['再涂一小格，会怎样？','四份中涂两份，正好和半条一样长。\n你能用两个分数表示同一段长度吗？','沿着中线折叠验证。2/4 与 1/2 相等。分母变大，涂的份数也变了。','要点','equal'],
 ['自己画一画','画两条等长纸带，分别三等分、六等分。\n各涂一份，比较 1/3 和 1/6。','给独立作答时间。先看是否等长、平均分，再看比较符号。请同伴指出理由。','提问'],
 ['用图检查你的答案','1/3 比 1/6 大，一段 1/3 正好有两段 1/6 那么长。\n如果纸带原本不一样长，还能直接比涂色长度吗？','分数大小不变，但不同整体的涂色实际长度不能只看分数。可用一条两倍长的纸带演示。','要点','third']
 ];
 if(labels==='生活问题与预测|分组观察与记录|同一材料的形状挑战|交流证据与修正解释|迁移与出口题|总结与材料整理'&&/橡皮泥/.test(source))rows=[
 ['只看轻重，就能猜出谁沉谁浮吗？','出示材料，先不入水，分别收集判断。','封面','clay'],
 ['先猜，再试','在纸上画出记录表。\n只填预测一栏，给同桌说一个理由。','先预测，后观察。若预测和观察不同，两栏都保留。','要点','water'],
 ['木块和石块放进水里会怎样？','先独立选沉或浮。\n你的依据是轻重、材料，还是别的特点？','让学生把判断变成能观察到的现象。不要提前宣布答案。','提问'],
 ['松开手，再观察','木块、石块、实心橡皮泥，依次轻放入水。\n手完全松开，等物体稳定后记录。\n不喝实验水，不泼水，洒水立即擦干。','保证水深足够，检查物体是否被手托住或卡在容器侧面。','步骤'],
 ['同一块泥，能换一种结果吗？','不增不减，只改变形状。\n画出你的方案，试一试，再记下现象。','先让学生构思，再提示捏成薄壁船形，检查是否漏水。失败也是证据。','提问'],
 ['用现象修正猜想','实心团和空心船，哪种能在进水前排开更多水？\n用你们的观察说说，单看轻重够吗？','船形在进水前可能排开更多水。当水的浮力能托住它时就会浮起来。进水、破洞会影响结果。','要点','clay'],
 ['大轮船很重，为什么还能浮？','用橡皮泥的实验回应“重的一定沉”。\n小船一放就沉，你会先检查哪里？','看学生能否用同一块泥的比较来解释，能否提出检查进水、形状或水深。','提问'],
 ['离开实验桌前','我原来以为____，观察到____，现在我想____。\n收好材料，擦干桌面和地面。','收集还不能解释的现象，下次再测。','要点'],
 ['换一种材料试一试','画一条锡纸小船。\n如果边缘有个缺口，可能发生什么？','只画图预测。进水会改变船内情况，注意缺口与水面的位置。','提问']
 ];
 if(!rows)return null;
 return rows.map((row,i)=>{
  const [title,body,note,layout,art]=i?row:[p.title,...row];
  const phase=a[i-2];
  const notes=[phase?phase.name+' · '+phase.minutes+' 分钟':(i?p.objectives:p.preparation).join('\n'),note,
   ...(phase?[phase.teacher,phase.student,'观察依据　'+phase.check]:[]),...(i===rows.length-1?[...p.assessment,...p.homework]:[])].join('\n');
  return {title,body,notes,layout,art};
 });
}

export function classroomScene(page,index,total,theme,photo){
 const [,ink,paper,pop,wash,font,style]=theme;
 const dark=page.layout==='提问',bg=dark?ink:paper,fg=dark?paper:ink;
 const night=ink==='DFEEFF',light=dark===night;
 const accent=style==='journal'?ink:light?(ink==='123F36'?'19755D':fg):pop;
 const panel=dark?(night?'F6FDFF':'FFFFFF'):wash;
 const nodes=[];
 const rect=(x,y,w,h,c)=>nodes.push({x,y,w,h,c});
 const poly=(points,c)=>{
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys);
  nodes.push({x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y,points,c});
 };
 const txt=(value,x,y,w,h,size,bold=false,c=fg)=>{
  const lines=value.split('\n');
  // Prevent a one-character second line on the cover; keep short titles unbroken.
  if(page.layout==='封面'&&value===page.title&&lines.length===1&&value.length<=14){
   size=Math.min(size,Math.floor(w/(Math.max(1,value.length)*1.045)));
  }
  while(size>24&&lines.reduce((n,s)=>n+Math.max(1,Math.ceil(s.length*size*1.04/w)),0)*size*1.34>h)size--;
  nodes.push({value,x,y,w,h,size,bold,c});
 };
 const {title,body,layout}=page,art=page.art;
 const num=i=>String(i).padStart(2,'0');
 const label=({explain:'核对思路',area43:'看图验证',area54:'看图验证',vibrate:'放慢观察',cycle:'梳理过程',passage:'原创短文',water:'观察记录',clay:'观察',quarter:'读图',half:'比较',equal:'验证',third:'核对',unequal:'观察'})[art]||({封面:'课堂导入',提问:'想一想',步骤:'动手试试',对照:'比一比',要点:'读一读',推理图:'找联系',记录表:'记一记'})[layout];
 const circle=(x,y,d,c)=>nodes.push({x,y,w:d,h:d,c,circle:true});
 if(style==='journal'&&!photo&&layout==='封面'){
  rect(0,0,1280,720,paper);
  rect(84,85,66,7,pop);txt('课 堂 笔 记',173,65,470,50,26,true,ink);
  rect(85,145,1110,2,ink);
  txt(title,78,211,1123,240,104,true,ink);
  txt(body,86,476,1030,82,34,false,ink);
  rect(85,610,1110,2,ink);
  for(let i=0;i<56;i++)rect(85+i*20,611,2,i%5?13:28,ink);
  circle(1130,51,66,pop);rect(1109,82,108,4,ink);
  return {nodes,font,bg};
 }
 if(style==='journal'&&!photo&&layout==='提问'&&body.includes('\n')){
  const [q,...rest]=body.split('\n');
  txt(num(index+1)+'   /   '+num(total),1038,65,166,48,25,true,paper);
  circle(79,69,21,pop);txt(title,124,55,853,79,34,true,paper);
  rect(80,145,1116,2,'719083');
  const fitLine=(value,width,cap)=>Math.min(cap,Math.floor(width/(Math.max(1,value.length)*1.06)));
  function phrase(value){
   if(value.length<=20)return value;
   const points=Array.from(value.matchAll(/[，。？、：！]/g),m=>m.index+1)
    .filter(i=>i>=value.length*.3&&i<=value.length*.7).sort((a,b)=>Math.abs(a-value.length/2)-Math.abs(b-value.length/2));
   return points.length?value.slice(0,points[0])+'\n'+value.slice(points[0]):value;
  }
  txt(phrase(q),79,204,1104,224,q.length<=20?fitLine(q,1104,68):62,true,paper);
  rect(80,485,8,126,pop);txt(rest.join('\n'),121,477,1054,184,rest.length===1&&rest[0].length<33?fitLine(rest[0],1054,37):37,false,'F0EEDC');
  return {nodes,font,bg};
 }
 if(style==='journal'&&!photo&&art==='explain'){
  rect(84,77,38,7,pop);txt('核 对 思 路',145,56,460,50,26,true,ink);
  txt(num(index+1)+'   /   '+num(total),1038,57,170,48,25,true,ink);
  rect(84,141,1112,2,ink);
  txt(title,80,186,1116,115,55,true,ink);
  const cut=body.match(/^(.{5,21}?。)(.{8,})$/);
  if(cut&&cut[1].endsWith('。')){
   rect(80,326,507,245,wash);txt(cut[1],110,364,452,184,43,true,ink);
   txt(cut[2],655,336,535,272,40,false,ink);
  }else{
   rect(82,314,1112,279,wash);rect(82,314,10,279,pop);txt(body,128,350,1026,230,body.length<29?Math.min(45,Math.floor(965/Math.max(body.length,1))):45,true,ink);
  }
  return {nodes,font,bg};
 }
 if(style&&layout==='封面'&&!photo){
  if(style==='folio'){
   rect(70,68,1140,5,ink);rect(70,629,1140,2,ink);
   txt('课 堂 讲 义',72,93,620,52,30,true);
   txt(num(index+1),860,118,365,280,210,true,pop);
   rect(836,73,2,556,ink);
   txt(title,68,192,738,254,94,true);txt(body,72,468,730,150,34);
   for(let i=0;i<9;i++)rect(866+i*40,446,18,163,pop);
  }else if(style==='lecture'){
   rect(0,0,1280,720,ink);
   for(let i=0;i<5;i++)poly([[832+i*70,720],[1190,52+i*117],[1244,52+i*117],[886+i*70,720]],i===4?pop:wash);
   rect(74,80,56,10,pop);txt('公 开 课',153,64,400,56,30,true,paper);
   txt(title,72,173,820,255,90,true,paper);txt(body,76,461,740,197,37,false,paper);
  }else if(style==='landscape'){
   circle(940,110,175,pop);
   for(let i=0;i<3;i++){
    const pts=[[0,720]];
    for(let x=0;x<=1280;x+=10){
     const y=620+i*44-(315-i*64)*Math.exp(-(((x-1040-i*105)/285)**2))+18*Math.sin(x/60+i)+5*Math.cos(x/18);
     pts.push([x,Math.min(y,718)]);
    }
    poly([...pts,[1280,720]],[wash,'70958A',ink][i]);
   }
   rect(78,79,7,51,pop);txt('课 堂 研 读',105,83,520,54,29,true);
   txt(title,72,166,758,232,89,true);txt(body,79,410,670,165,32);
  }else{
   rect(0,0,1280,720,wash);rect(45,45,1190,630,paper);
   circle(859,108,162,pop);rect(1032,108,151,162,'6EAD97');
   poly([[860,456],[1021,283],[1021,456]],'668FDD');
   circle(1031,294,162,'F28B72');rect(860,470,325,125,pop);
   txt('探 索 课 堂',101,103,580,60,34,true);
   txt(title,98,202,720,241,85,true);txt(body,102,469,712,175,35);
  }
  return {nodes,font,bg};
 }
 if(style==='folio')rect(80,90,1120,3,fg);
 if(style==='lecture'){rect(0,0,19,720,dark?pop:ink);rect(19,0,7,220,pop)}
 if(style==='landscape'){circle(1172,655,33,pop);rect(80,671,1064,2,fg)}
 if(style==='primary'){circle(975,46,28,pop);rect(1014,46,28,28,'6EAD97')}
 rect(80,58,30,8,pop);txt(label,125,42,540,44,25,true,accent);
 txt(num(index+1)+'   /   '+num(total),1058,43,162,42,24,true,accent);
 function strip(x,y,w,count,filled,ratio){
  rect(x,y,w,78,light?'D3E5DA':'456875');
  rect(x,y,w*(ratio||filled/count),78,pop);
  for(let i=1;i<count;i++)rect(x+w*(ratio||i/count)-3,y,6,78,bg);
 }
 function artPanel(x,y,w){
  if(art==='book'){
   poly([[x,y],[x+w/2,y+50],[x+w,y],[x+w,y+240],[x+w/2,y+290],[x,y+240]],wash);
   rect(x+w/2-3,y+50,6,240,accent);
   for(const i of [0,1,2,3])for(const j of [0,1])rect(x+32+j*w/2,y+85+i*32,w/2-68,6,accent);
   rect(x+w-92,y+16,38,96,pop);
  }else if(art==='clay'){
   rect(x,y+234,w,6,accent);
   nodes.push({x:x+20,y:y+102,w:132,h:132,c:pop,circle:true});
   poly([[x+190,y+110],[x+w,y+110],[x+w-45,y+234],[x+235,y+234]],pop);
   poly([[x+213,y+110],[x+w-23,y+110],[x+w-55,y+213],[x+248,y+213]],bg);
   txt('实心团',x+30,y+254,138,55,28,true);
   txt('空心船',x+259,y+254,158,55,28,true);
  }else{
   strip(x,y+42,w,2,1);strip(x,y+168,w,4,1);
  }
 }
 const cap=layout==='封面',hero=cap||photo;
 if(hero){
  const graphic=photo||['clay','book','ribbon'].includes(art),width=graphic?523:1100;
  if(photo)nodes.push({x:646,y:146,w:560,h:420,photo});
  else if(graphic)artPanel(685,192,490);
  const heading=cap&&title==='用文本证据理解人物'?'用文本证据\n理解人物':title;
  txt(heading,78,153,width,230,graphic?72:78,true);
  rect(82,404,72,8,pop);
  txt(body,80,451,width,202,graphic?34:37);
 }else{
  txt(title,78,111,1128,114,56,true);
  if(art==='area43'||art==='area54'){
   const cols=art==='area43'?4:5,rows=cols-1,step=cols===4?104:84;
   const ox=112,oy=270;
   for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    rect(ox+col*step,oy+row*step,step-4,step-4,row?panel:pop);
    if(!row)txt(String(col+1),ox+col*step+step*.37,oy+step*.24,59,54,31,true,ink);
   }
   txt('每格 1 平方厘米',ox,612,445,50,26,false,fg);
   txt(cols+' × '+rows+' = '+(cols*rows),618,265,545,115,78,true);
   rect(620,397,510,4,pop);txt(body,619,438,564,206,36);
  }else if(art==='vibrate'){
   rect(88,409,371,45,ink);rect(398,452,41,149,ink);
   rect(156,384,303,24,pop);
   for(const end of [-98,98,0]){
    const edge=Array.from({length:21},(_,n)=>[459+n*13,384+end*(n/20)**2*(1.5-n/40)]);
    poly([...edge,...edge.slice().reverse().map(([x,y])=>[x,y+22])],end?accent:pop);
   }
   rect(202,308,78,75,ink);txt('压紧',195,246,129,51,28,true);
   txt('桌沿',257,480,116,52,27,true);txt('尺端振动示意',521,547,246,65,28,true);
   txt(body,787,271,406,327,38,true);
  }else if(art==='cycle'){
   ['水面蒸发','遇冷凝结','降水回流'].forEach((v,i)=>{
    const x=80+i*392;
    rect(x,249,319,148,i===1?ink:panel);txt(v,x+67,294,236,66,40,true,i===1?paper:ink);
    if(i<2)poly([[x+333,316],[x+357,316],[x+357,303],[x+379,323],[x+357,343],[x+357,330],[x+333,330]],accent);
   });
   txt(body,82,476,1118,175,40);
  }else if(art==='water'){
   const rows=[['物体','我的预测','实际观察'],['木块','',''],['石块','',''],['实心橡皮泥','','']];
   const rh=rows.length===4?69:88;
   rows.forEach((row,i)=>row.forEach((s,j)=>{
    const x=80+j*375,y=225+rh*i;
    rect(x,y,370,rh-5,i?panel:ink);
    if(s)txt(s,x+26,y+(rh-46)/2-3,320,50,30,true,i?fg:paper);
    else rect(x+62,y+rh-27,244,2,accent);
   }));
   txt(body,80,534,1125,148,34,true);
  }else if(art==='clay'){
   txt(body,80,264,586,348,37,true);
   artPanel(704,240,488);
  }else if(['unequal','half','third','quarter','equal'].includes(art)){
   if(art==='quarter')strip(146,307,988,4,1);
   else{
    strip(146,248,988,art==='third'?3:2,1);
    strip(146,362,988,art==='third'?6:art==='unequal'?2:4,art==='equal'?2:1,art==='unequal'?.32:0);
   }
   txt(body,80,496,1120,178,37,true);
  }else if(art==='passage'){
   rect(82,254,9,300,pop);txt(body,140,254,1010,355,43);
  }else{
   const bits=body.split('\n').map(v=>v.trim()).filter(Boolean);
   if(layout==='推理图'&&bits.length===3&&bits.every(v=>v.length<=15)){
    bits.forEach((v,i)=>{
     const x=80+i*397;
     rect(x,290,324,238,i===2?ink:wash);
     txt(v,x+26,339,272,157,35,true,i===2?paper:ink);
     if(i<2)poly([[x+338,403],[x+365,403],[x+365,390],[x+384,410],[x+365,430],[x+365,417],[x+338,417]],accent);
    });
   }else if(layout==='记录表'&&bits.length===3&&bits.slice(1).every(v=>v.length<=12)&&bits[0].length<=32){
    txt(bits[0],80,229,1120,104,34,true);
    [['对象','我的判断','证据与理由'],[bits[1],'',''],[bits[2],'','']].forEach((r,i)=>r.forEach((v,j)=>{
     const x=80+j*375,y=347+i*97;
     rect(x,y,370,92,i?wash:ink);
     if(v)txt(v,x+15,y+18,340,65,29,true,i?ink:paper);
     else rect(x+35,y+69,300,2,accent);
    }));
   }else if(layout==='步骤'&&bits.length>=2&&bits.length<=4){
    const step=Math.floor(430/bits.length);
    bits.forEach((v,i)=>{
     const y=222+i*step;
     rect(80,y,1118,3,wash);
     txt(num(i+1),86,y+22,88,68,38,true,accent);
     txt(v,202,y+24,990,step-29,35,true);
    });
   }else if(layout==='对照'&&bits.length===2){
    bits.forEach((v,i)=>{
     const x=80+i*571;
     rect(x,258,548,322,panel);rect(x,258,548,8,i?pop:accent);
     txt(i?'B':'A',x+32,292,98,65,38,true,accent);
     txt(v,x+32,365,484,193,38,true);
    });
   }else if(dark&&bits.length===2&&bits[0].length<42&&bits[1].length<46){
    rect(82,266,81,8,pop);
    txt(bits[0],80,306,1118,190,51,true);
    txt(bits[1],80,523,1118,135,33,false,night?ink:'D4ECE2');
   }else{
    if(style==='folio'){
     rect(80,248,3,385,pop);txt(body,135,270,1040,370,47);
    }else if(style==='lecture'||style==='primary'){
     rect(80,250,1120,375,dark?paper:wash);rect(80,250,12,375,pop);
     txt(body,131,296,1016,306,46,true,ink);
    }else{
     rect(80,245,86,9,pop);txt(body,80,306,1118,334,46,true);
    }
   }
  }
 }
 return {nodes,font,bg};
}
