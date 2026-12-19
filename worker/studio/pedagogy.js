import {courseGaps} from './course.js';
// Page numbers refer to the printed text. The ministry PDF has seven front-matter pages.
export function standardsFor(brief) {
 const grade=String(brief.grade||''), subject=String(brief.subject||'');
 if(!/科学|物理|工程|综合实践/.test(subject)||/初中|高中|大学|幼儿|七年|八年|九年|初[一二三]|高[一二三]/.test(grade))return [];
 const corpus=[
  ['56',20,'1.1','沉浮 沉与浮 沉和浮 浮沉 浮力 材料 导热','观察常见材料在水中的沉浮现象、导热性等，说出它们的主要用途。'],
  ['34',20,'1.1','测量 质量 体积 温度 长度','使用简单的仪器测量一些物体的长度、质量、体积、温度等常见特征，并使用恰当的计量单位进行记录。'],
  ['34',20,'1.2','空气 风的形成 热空气','知道风是一种空气流动的现象，列举生活中常见的风的实例。'],
  ['34',35,'3.2','电路 电池 灯泡 导线 开关','知道电源、导线、用电器和开关是构成电路的必要元件'],
  ['34',35,'3.2','磁铁 磁极 磁力','知道磁铁同时存在两个不同的磁极，相同的磁极互相排斥，不同的磁极互相吸引。'],
  ['34',36,'3.3','声音 振动 发声','举例说明声音因物体的振动而产生，可以在气体、液体和固体中传播。'],
  ['56',36,'3.1','弹力 浮力 摩擦力 受力','知道日常生活中常见的摩擦力、弹力、浮力等都是直接施加在物体上的力。'],
  ['56',36,'3.3','光的传播 光线 直线传播','知道光在空气中沿直线传播。'],
  ['56',36,'3.3','彩虹 色散 三棱镜','描述太阳光穿过三棱镜后形成的彩色光带，知道太阳光中包含不同颜色的光。'],
  ['12',102,'13.2','设计 制作 模型','学会使用简单的草图，说明自己的思路。'],
  ['34',103,'13.2','承重 设计 制作 模型','根据需求和限制条件，比较多种可能的解决方案，并初步判断其合理性。'],
  ['56',103,'13.1','承重 设计 制作 模型','定义简单工程问题，包括材料、时间或成本等限制条件，提出验收标准。'],
  ['56',103,'13.3','承重 设计 制作 模型','利用工具制作简单的实物模型，根据实际反馈结果进行改进并展示。']
 ];
 const bands='一二三四五六'.split('').flatMap((ch,i)=>grade.includes(ch)||grade.includes(String(i+1))?[i+1]:[]);
 if(/[一二三四五六1-6][到至~～—-][一二三四五六1-6]/.test(grade)&&bands.length===2){
  for(let n=bands[0]+1;n<bands[1];n++)bands.push(n);
 }
 const q=String(brief.topic||'');
 return corpus.map(([ages,page,id,tags,quote])=>({
  ages:ages[0]+' 至 '+ages[1]+' 年级',page,id,quote,
  url:'https://www.moe.gov.cn/srcsite/A26/s8001/202204/W020220420582355009892.pdf#page='+(page+7),
  rank:bands.some(n=>ages.includes(String(n)))?tags.split(' ').reduce((a,k)=>a+(q.includes(k)?k.length:0),0):0
 })).filter(x=>x.rank>0).sort((a,b)=>b.rank-a.rank).slice(0,3);
}
export function matchContext(b){
 const hits=standardsFor(b);
 return hits.length?'以下为教育部《义务教育科学课程标准（2022年版）》的相关原文片段，按实际学段选用，不推断完全符合课标。\n'+hits.map(x=>x.ages+' 第'+x.page+'页 '+x.id+' '+x.quote).join('\n'):'';
}
export function classroomOptions(){
 return {
  network:['网络','网络稳定','弱网','无网络'],screen:['设备','有投影','仅黑板'],
  supplies:['材料','常规器材','生活用品','共用一套材料'],size:['人数','小班','普通班','大班'],
  level:['基础','需要支持','基础一般','学有余力'],scene:['场景','常规教学','乡村支教','混龄课堂'],experience:['授课者','新手教师','志愿者','经验教师']
 };
}
export function adaptLesson(lesson,mode){
 const p=structuredClone(lesson),changes=[];
 const low=mode.screen==='仅黑板',offline=low||['弱网','无网络'].includes(mode.network);
 const swap=(key,x,i)=>{
  let after=x;
  if(offline)after=after.replace(/(?:在线|上网|联网)(?:搜索|查找|查阅|检索)/g,'查阅课前资料').replace(/扫码答题|线上提交|在线答题|在线提交|手机投票|在线投票/g,'举手表态并口述理由').replace(/(?:网络|线上|在线)平台/g,'纸质记录表');
  if(low)after=after.replace(/(?:播放|观看|投放|放映|出示|演示|浏览|打开|展示)?(?:一段)?([^，。！？；、\s]{0,10}?)(?:教学视频|视频|动画|短片)/g,'结合板书讲述$1情境').replace(/(?:使用|利用)?(?:多媒体|投影仪|投影屏幕|电子白板|投影|课件|PPT|幻灯片)/gi,'板书').replace(/平板电脑|手机端/g,'练习本');
  if(after!==x)changes.push({label:key,from:x,to:after,i});
  return after;
 };
 const append=(x,key,extra,label,i)=>{
  if(!extra||x[key].includes(extra))return;
  const from=x[key];x[key]+=' '+extra;
  const existing=changes.find(change=>change.i===i&&change.to===from);
  if(existing)existing.to=x[key];
  else changes.push({label,from,to:x[key],i});
 };
 p.phases.forEach((x,i)=>{
  for(const field of ['teacher','student','check'])x[field]=swap(x.name,x[field],i);
  if(i===0){
   append(x,'teacher',low?'在黑板左侧写出核心问题，右侧留给学生记录证据。':offline?'课前离线保存图文材料，准备一份纸质备份。':'',x.name,i);
   if(mode.level==='需要支持')append(x,'student','先用图画或关键词作答，再用“我认为……因为……”补充。',x.name,i);
   if(mode.experience==='志愿者'||mode.experience==='新手教师')append(x,'teacher','示范一个回答，留出五秒思考时间，再请学生复述任务。',x.name,i);
   if(mode.scene==='乡村支教')append(x,'teacher','请学生先从家乡生活中举一个相关例子，再介绍本课问题。',x.name,i);
  }
  if(i===Math.floor(p.phases.length/2)){
   if(mode.scene==='混龄课堂')append(x,'student','低龄同学画出观察结果，高龄同学补充理由，交换复述。',x.name,i);
   if(mode.size)append(x,'teacher',({'大班':'六人一组，设记录员和发言人，随机抽两组交流。','小班':'两人结对轮流表述，相互追问一次。','普通班':'四人一组，轮流记录、说明和追问。'})[mode.size],x.name,i);
   if(mode.supplies==='共用一套材料')append(x,'teacher','各组轮流使用材料，其余同学先画方案，再核对观察。',x.name,i);
   if(mode.supplies==='生活用品')append(x,'teacher','先核对日常物品能否安全替代原材料，不能替代时改用示意图讨论。',x.name,i);
   if(mode.level==='学有余力')append(x,'student','提出一个反例并解释适用条件。',x.name,i);
  }
 });
 for(const k of ['preparation','assessment','homework','board','differentiation'])p[k]=p[k].map(v=>/无投影|无网络|无需|不使用/.test(v)?v:swap(k,v));
 return {lesson:p,changes};
}
export function diagnose(p,b){
 const gaps=courseGaps(p);
 const total=p.phases.reduce((a,x)=>a+x.minutes,0);
 const text=p.phases.map(x=>x.teacher+' '+x.student).join(' ');
 const weak=p.objectives.filter(v=>!/(说出|比较|解释|画出|辨认|提出|写出|判断|完成|记录|设计|区分|制作|指出|列出|举例|描述|演示|表达)/.test(v));
 const risky=/实验|剪刀|用水|户外|测试|积木/.test(text);
 const electronic=/投影|播放|视频|幻灯|PPT|动画/i.test(text),web=/在线|上网|扫码|联网|网络平台/.test(text);
 return [
 ['教学目标',p.objectives.length&&!weak.length,'每条目标都有可观察动作','补充具体动作，例如“比较两个方案并说明理由”'],
 ['课堂时间',total===Number(b.minutes),total+' 分钟，与课时一致','环节合计 '+total+' 分钟，计划 '+b.minutes+' 分钟'],
 ['活动与评价',!gaps.length&&p.phases.every(x=>x.student?.trim()&&x.teacher?.trim()&&x.check?.trim())&&p.assessment.length,'各环节含师生活动和检查依据，已填写课末评价',gaps.join(' ')||'请补全师生活动、检查依据和课末评价'],
 ['课堂参与',/交流|分组|讨论|小组|同桌|结对|互评|提问|合作|分享/.test(text),'检测到交流或合作任务','可增加一次同伴交流或复述'],
 ['资源适配',!((/仅黑板|无投影/.test(b.resources)&&electronic)||(/无网络|弱网/.test(b.resources)&&web)),'未发现已知设备冲突','有活动需要当前缺少的设备或网络，请检查并替换'],
 ['操作安全',!risky||/安全|远离|提醒|风险|不站人|不饮|防|看护|钝头/.test(p.preparation.join(' ')),risky?'课前准备含安全提示':'未触发操作类检查','补充材料使用、教师看护和清理要求'],
 ['分层支持',p.differentiation?.length,'已填写差异化教学支持','补充基础任务和挑战任务'],
 ['板书与课后',p.board?.length&&p.homework?.length,'板书和课后任务已填写','补充板书或课后任务']
 ].map(([name,ok,yes,no])=>({name,ok:!!ok,detail:ok?yes:no}));
}
export function quickLesson(b){
 const q=b.topic;
 const mins=[.12,.24,.34,.18].map(x=>Math.round(b.minutes*x));mins.push(b.minutes-mins.reduce((a,x)=>a+x,0));
 const data=[
 ['已有经验','板书“'+q+'”，请学生说出见过的相关现象，区分观察和猜测。','写下一个已知事实和一个想弄清的问题。','能提出一个和课题有关的问题。'],
 ['建立解释','给出已核实的教材例子，示范如何从例子中找依据。追问哪些是事实。','圈画关键证据，用自己的话解释它和课题的关系。','能从材料中找到具体依据。'],
 ['合作验证','请各组比较两个例子，巡视并追问判断依据。','小组画出比较表，分别记录相同点、不同点和理由。','表中至少出现一项有依据的比较。'],
 ['交流修正','组织同伴追问，板书两种观点，保留争议。','先复述同伴观点，再用证据修改自己的解释。','能指出修改的依据。'],
 ['课堂出口题','提问“你会用哪个例子向同伴解释这一课？为什么？”','独立写下例子和理由。','举例切题，理由引用本课证据。']
 ];
 return {title:q,objectives:['能结合一个具体例子解释“'+q+'”，并说出依据。'],preparation:['补充经教师核实的教材例子两则、纸笔，课前检查活动安全。'],keypoints:['从具体例子中提取依据。'],difficulties:['区分观察与推断，提供对照样例。'],phases:data.map(([name,teacher,student,check],i)=>({name,teacher,student,check,minutes:mins[i]})),assessment:['完成出口题并给出与材料一致的理由。'],differentiation:['基础任务可画图，进阶任务补充反例。'],board:[q,'事实 → 证据 → 解释','疑问与修正'],homework:['将本课方法用于一个新例子，记录不确定之处。'],reflection:['哪条证据最有助于学生理解？'],sources:['本机通用框架，请补充教材例子并核对学科内容。']};
}
