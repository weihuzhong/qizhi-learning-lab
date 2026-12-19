export function installPacks(pptBlob){
 async function sheet(title,rows,lesson){
  const D=window.docx;
  const compact=['学生学习单','分层练习'].includes(title);
  const text=(str,size=24,color='21372F',bold=false,space=125)=>new D.Paragraph({keepNext:bold,keepLines:true,
   spacing:compact?{before:bold?100:52,after:58,line:326}:{before:space,after:100,line:360},
   children:String(str).split('\n').map((line,i)=>new D.TextRun({text:line,break:i?1:0,font:'Microsoft YaHei',color,bold,size}))});
  const children=[text('启知未来     /     '+lesson.title,21,'167459',true),text(title,38,'153E34',true,220)];
  for(const [label,...lines] of rows){
   children.push(text(label,26,'14654D',true,220));
   for(const line of lines)children.push(text(line));
  }
  return D.Packer.toBlob(new D.Document({creator:'启知未来',sections:[{properties:{page:{margin:{top:1000,bottom:1000,left:1100,right:1100}}},children}]}));
 }
 function outline(p){
  const space='______________________________________________________';
  const group=[['小组与日期','小组 ____________　　 日期 ____________']];
  const unplug=adaptLesson(p,{screen:'仅黑板',network:'无网络',supplies:'共用一套材料'}).lesson;
  const refs=standardsFor(T().brief);
  const seq=classroomSequence(p,T().lessonBrief||T().brief);
  const tasks=p.phases.map((x,i)=>seq?.[i+2]?[seq[i+2].title,seq[i+2].body].join('\n'):readPhase(x).show);
  const support=readSupport(p);
  const structured=support.test&&support.solution;
  const three=[0,Math.floor(tasks.length/2),tasks.length-1];
  const records=seq?.some(x=>x.art==='water')?[
   ['松手后观察并记录','物体　　　　　我的预测　　　　　实际观察',...['木块','石块','实心橡皮泥','船形橡皮泥'].map(name=>name.padEnd(6,'　')+'__________　　　 __________')]
  ]:[];
  return {
   '学生学习单':[...group,...records,...p.phases.map((x,i)=>[(i+1)+'　'+x.name,tasks[i],space]),['我改变想法的依据',space]],
   '分层练习':structured?[...group,...three.map((n,i)=>[['基础 · 观察与表达','应用 · 说明依据','迁移 · 独立完成'][i],tasks[n],space,space]),['换一个条件',support.test,space,space]]:[...group,['基础题','用自己的话解释今天的核心问题。',...p.objectives,space],['应用题',p.phases.at(-1).teacher.match(/[“「]([^”」]*？)[”」]/)?.[1]||'结合本课的例子完成下面的任务。',p.phases.at(-1).student,space],['挑战题',...p.homework,'改变一个条件，原来的判断还成立吗？写下理由。',space]],
   '教师评价与参考答案':structured?[...three.map((n,i)=>[['基础','应用','迁移'][i]+' · '+p.phases[n].name,p.phases[n].check]),['换一个条件',support.solution],['常见误解与再教',support.misconception||p.difficulties?.[0]||'',support.repair||''],['课末记录','首轮作答 ____ 人　达标 ____ 人　复测 ____ 人　达标 ____ 人','仅填实际作答，不记录姓名。未参加复测时请留空。']]:[['基础题参考要点',...p.keypoints],['应用题参考依据',p.phases.at(-1).check],['挑战题评价','能说明新条件、给出例子并解释结论的适用范围。'],...p.phases.map(x=>[x.name,x.check,'□ 已达到　　□ 需支持　　观察记录 _____________________']),['课末评价',...p.assessment]],
   '板书设计':[['左区　课题与目标',p.title,...p.objectives],['中区　活动与证据',...p.board],['右区　归纳与追问',...p.keypoints,'学生问题 _____________________________________']],
   '材料与课标核对':[['课前逐项核对',...p.preparation.map(x=>'□ '+x)],['资源替代',...p.differentiation],['参考资料',...p.sources,...refs.map(x=>'《义务教育科学课程标准（2022年版）》第 '+x.page+' 页 '+x.id+'　'+x.quote)]],
   '无投影教学方案':[['课前','使用纸笔和黑板，先核实材料与安全条件。自动适配建议需教师复核。'],...unplug.phases.map(x=>[x.name+'　'+x.minutes+' 分钟',x.teacher,x.student,'观察依据　'+x.check]),['板书',...unplug.board]],
   '课后反思与交接':[['已有记录与反思问题',...p.reflection],...['学生最投入的环节和依据','理解困难与需要补充的例子','时间或材料的实际限制','下次改进建议'].map(x=>[x,space,space])]
  };
 }
 async function pack(kind){
  const p=lessonForBrief();if(!p)throw Error('请先准备一份教案');
  const documents=outline(p),name=safeName(p.title);
  if(kind)return exportBlob(await sheet(kind,documents[kind],p),name+'_'+kind+'.docx');
  const files={},word=await makeWordLesson(false),ppt=await pptBlob();
  files['01 教师教案.docx']=new Uint8Array(await word.blob.arrayBuffer());
  files['02 可编辑课件.pptx']=new Uint8Array(await ppt.arrayBuffer());
  let n=3;
  for(const [key,rows] of Object.entries(documents))files['0'+(n++)+' '+key+'.docx']=new Uint8Array(await (await sheet(key,rows,p)).arrayBuffer());
  files['10 离线课堂.html']=new TextEncoder().encode(portableRoom(roomData(p,T().lessonBrief||T().brief)));
  exportBlob(new Blob([window.fflate.zipSync(files,{level:0})],{type:'application/zip'}),name+'_教学包.zip');
 }
 function showPack(){
  const modal=document.createElement('dialog');modal.className='q-modal';
  modal.innerHTML='<form method="dialog"><button class="btn" style="float:right">关闭</button></form><h2>课堂教学包</h2><p>包含当前 Word 教案、本机可编辑 PPT、7 份 Word 材料和离线课堂。解压后用浏览器打开 HTML 即可断网授课，内含教师提示和答案。请先保存编辑，核对参考答案和课后记录。在线生成的课件需在任务页单独下载。</p><div class="q-grid">'+Object.keys(outline(T().lesson)).map(k=>'<button class="btn" data-doc="'+k+'">'+k+'</button>').join('')+'</div><p></p><button class="btn primary" data-doc="">打包下载 10 份文件</button><p role="status"></p>';
  document.body.append(modal);modal.onclose=()=>modal.remove();modal.showModal();
  modal.querySelectorAll('[data-doc]').forEach(b=>b.onclick=async()=>{
   b.disabled=true;const status=modal.querySelector('[role=status]');status.textContent='正在排版…';
   try{await pack(b.dataset.doc);status.textContent='文件已准备好，请查看浏览器下载记录。'}catch(e){status.textContent=e.message}finally{b.disabled=false}
  });
 }
 async function pilot(){
  const form=await sheet('匿名试用与盲评记录',[
   ['组织方式','建议招募 20 至 30 名教师或志愿者。取得自愿同意，允许随时退出。用随机编号标记作品，移除人员、学校和学生信息。'],
   ['对照方法','准备三道难度相近的课题。A 为传统备课，B 为通用 AI，C 为启知未来。轮换 ABC、BCA、CAB 顺序，并对调题目与工具。所有人采用相同时间限制和交付要求。'],
   ['记录口径','从看到题目到完成可上课教案、课件为止。保留失败和超时记录，等待和人工修改均计入。每次集中修改后保存算一次。'],
   ['盲评说明','去除工具标识，随机打乱。建议两名教师独立给分。1 分代表无法直接上课，3 分代表需部分调整，5 分代表可直接使用。2、4 分表示相邻等级的中间表现。'],
   ['评分项目','教学目标可观察，活动与评价一致，时间可执行，资源可获得，课件可读可改。每项记录一条作品依据。'],
   ['追问','哪一步最费时？哪些内容不准确？实际教学时修改了什么？是否愿意再次使用？'],
   ['报告','统计各组完成率、中位用时、修改次数和盲评分布。记录样本量、缺失值和局限。不得把满意度当作学生学习成效。']
  ],{title:'教师试用研究'});
  const csv='\uFEFF匿名编号,课题编号,方法,顺序,实际分钟,完成情况,修改次数,目标,活动评价,时间,资源,课件,评分依据,试用反馈,授权范围\r\n';
  const files={'试用说明.docx':new Uint8Array(await form.arrayBuffer()),'匿名记录.csv':new TextEncoder().encode(csv)};
  exportBlob(new Blob([fflate.zipSync(files)],{type:'application/zip'}),'启知未来_教师试用资料.zip');
 }
 return {showPack,pilot};
}
