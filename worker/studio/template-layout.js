// Work in native PDF coordinates. Do not store derived geometry on the account
// record: already imported PDFs have line positions but no font metadata.
export function analyseTemplate(src){
 const W=src.width,H=src.height;
 const fragments=src.lines.filter(l=>l.text?.trim()&&l.w>0&&l.h>0&&l.y<H&&l.x<W).map(l=>({...l,
  cx:l.x+l.w/2,cy:l.y+l.h/2})).sort((a,b)=>a.cy-b.cy||a.x-b.x);
 const lines=[];
 for(const line of fragments){
  const prev=lines.at(-1),gap=prev?line.x-prev.x-prev.w:0;
  if(prev&&Math.abs(prev.cy-line.cy)<line.font*.25&&Math.abs(prev.font-line.font)<line.font*.2&&
   gap>=-line.font*.15&&gap<Math.min(W*.043,line.font*1.65)){
   prev.w=line.x+line.w-prev.x;prev.cx=prev.x+prev.w/2;
   prev.text+=(gap>line.font*.2?' ':'')+line.text;
  }else lines.push(line);
 }
 const full=lines.map(l=>l.text).join('').replace(/\s/g,'');
 const display=lines.filter(l=>!/^(?:\d{1,2}|PART\s*\d+)$/i.test(l.text));
 const title=(display.length?display:lines).reduce((a,l)=>!a||l.font>a.font*1.1?l:a,null);
 const centered=l=>Math.abs(l.cx-W/2)<W*.07;
 const latin=l=>/^[a-z][a-z .&’'/:\d-]*$/i.test(l.text.trim());
 const english=lines.find(l=>l!==title&&latin(l)&&l.cy<H*.48&&(!title||Math.abs(l.cy-title.cy)<H*.23));
 const closing=/感谢聆听|谢谢观看|谢谢大家|谢谢聆听|THANKYOU/i.test(full);
 const cover=/课堂展示通用课件|主讲人|汇报人|CLASSROOMPRESENTATION/i.test(full)||
  (title&&centered(title)&&title.font>H*.105&&title.cy>H*.26&&lines.length<=9);
 const index=/^(目录|CONTENTS)/i.test(full);
 const label=lines.find(l=>l!==title&&l!==english&&l.cy>H*.57&&/主讲|教师|汇报人|授课|讲师|日期|时间/.test(l.text));
 const rest=lines.filter(l=>l!==title&&l!==english&&l!==label&&l.cy>=(title?.cy||0)-H*.018);
 const groups=[];
 // Lines of unequal length may share either a centre (captions) or a left
 // edge (paragraphs). Keep distinct columns and vertically separated cards.
 for(const l of rest){
  const target=groups.filter(g=>{
   const below=l.y-g.bottom;
   return below>=-l.h*.48&&below<Math.max(H*.058,l.h*1.45)&&
    (Math.abs(l.cx-g.cx)<W*.067||Math.abs(l.x-g.x)<W*.033);
  }).sort((a,b)=>Math.abs(a.cx-l.cx)-Math.abs(b.cx-l.cx))[0];
  if(!target)groups.push({lines:[l],x:l.x,cx:l.cx,top:l.y,bottom:l.y+l.h,w:l.w});
  else{
   target.lines.push(l);target.bottom=Math.max(target.bottom,l.y+l.h);
   if(l.w>target.w){target.x=l.x;target.w=l.w;target.cx=l.cx}
  }
 }
 const blocks=groups.filter(g=>g.top<H*.92&&g.lines.some(l=>!/^\d{1,2}$/.test(l.text.trim())));
 blocks.sort((a,b)=>Math.abs(a.top-b.top)<H*.14?a.cx-b.cx:a.top-b.top);
 const trio=blocks.length===3&&blocks.every(g=>g.top>H*.55)&&blocks[2].cx-blocks[0].cx>W*.4;
 const role=closing?'结束页':cover?'封面':index?'目录':trio?'三栏图文':blocks.length>1?blocks.length+' 组图文':!blocks.length?'章节页':'正文';
 return {title,english,label,lines,blocks,role,trio,cover,closing,index,center:!!title&&centered(title)};
}

export function templateParts(text,count){
 const body=text.trim();
 if(count<=1)return [{text:body}];
 const examples=body.match(/[（(]如([^）)]+)[）)]/);
 if(examples&&count===3&&/观察/.test(body)&&/实验/.test(body)&&/举例|列举/.test(body)&&/概念/.test(body)){
  const items=examples[1].split(/[、，,]/);
  if(items.length===count)return items.map((heading,i)=>({heading,text:[
   '在生活中找一个例子，描述你观察到的现象。',
   '用实验展示这一现象，说明它涉及的概念。',
   '再举一个生活实例，说出其中的原理。'
  ][i]||'举例说明，并解释其中的原理。'}));
 }
 let parts=body.split(/\n+|(?<=[。！？；])/).map(v=>v.trim()).filter(Boolean);
 if(parts.length<count){
  const finer=parts.flatMap(v=>v.split(/(?<=[，：,])/)).filter(Boolean);
  if(finer.length>=count)parts=finer;
 }
 if(parts.length===1&&parts[0].split('、').length===count)parts=parts[0].split('、');
 while(parts.length>count){
  let best=0;
  for(let i=1;i<parts.length-1;i++)if(parts[i].length+parts[i+1].length<parts[best].length+parts[best+1].length)best=i;
  parts.splice(best,2,parts[best]+parts[best+1]);
 }
 return parts.map(v=>{
  const m=v.match(/^([^：:]{1,9})[：:](.+)$/);
  return m?{heading:m[1],text:m[2]}:{text:v};
 });
}

// Prefer a fresh page with matching content density. Do not use an agenda,
// section divider or closing slide for a full paragraph.
export function templatePlan(source,pages,slots={}){
 const layouts=source.slides.map(analyseTemplate),used=new Map();
 return pages.map((p,n)=>{
  const kind=n===0?'cover':p.layout==='提问'?'question':p.layout==='对照'?'compare':'body';
  let selected=slots.picks?.get(p)??slots[kind];
  if(!source.slides[selected]){
   if(!n)selected=0;
   else{
    let best=-Infinity;
    layouts.forEach((l,i)=>{
     if(!i&&layouts.length>1)return;
     const count=l.blocks.length;
     const parts=templateParts(p.body,count);
     const match=count>1&&parts.length===count;
     let score=match?20:count===1?10:count===0?-10:-20;
     if(l.cover||l.closing)score-=80;
     if(l.closing&&n===pages.length-1&&p.body.length<=25&&/结束|下课|再见|感谢/.test(p.title))score+=160;
     if(count>parts.length)score-=15;
     if(l.index)score-=n===1&&match?0:35;
     if(p.layout==='对照'&&count===2)score+=15;
     if(p.layout==='提问'&&count===1)score+=7;
     if(p.body.length>45&&count===1&&l.blocks[0].w<source.slides[i].width*.3)score-=8;
     score-=Math.min(24,14*(used.get(i)||0))+.06*Math.abs(i-n);
     if(score>best){best=score;selected=i}
    });
   }
  }
  used.set(selected,(used.get(selected)||0)+1);
  return {src:source.slides[selected],layout:layouts[selected],index:selected};
 });
}

export function templateRegions(src,p,layout=analyseTemplate(src),n=0,serif=false){
 const W=src.width,H=src.height,regions=[];
 const {title,english,label,blocks,lines,center}=layout;
 const ink=title?.color||'24211E';
 const units=v=>Array.from(v).reduce((s,c)=>s+(/[ -~]/.test(c)?.57:1),0);
 function put(value,x,y,w,h,size,style,bold=false,align='center',latin=false,tracking=0){
  if(!value?.trim())return;
  x=Math.max(0,x);y=Math.max(0,y);w=Math.min(w,W-x);h=Math.min(h,H-y);
  if(w<=0||h<=0)return;
  const exact=style?.originalFont&&!style.substitute;
  const face=exact?style.face:latin?'Georgia':serif?'Noto Serif CJK SC':style?.face||'Microsoft YaHei';
  // A short original heading may sit next to a photograph. Stop any
  // expansion at its edge, except where the source itself overlays the image.
  for(const pic of src.pictures||[]){
   if(y+h<=pic.y||y>=pic.y+pic.h)continue;
   if(style&&style.x<pic.x+pic.w&&style.x+style.w>pic.x&&style.y<pic.y+pic.h&&style.y+style.h>pic.y)continue;
   const edge=W*.008;
   if(style?.x+style?.w<=pic.x)w=Math.min(w,pic.x-x-edge);
   else if(style?.x>=pic.x+pic.w&&x<pic.x+pic.w){const shift=pic.x+pic.w+edge-x;x+=shift;w-=shift}
  }
  if(w<=0)return;
  const rows=value.split('\n');
  let font=Math.min(size,h/1.26);
  while(font>5&&rows.reduce((v,r)=>v+Math.max(1,Math.ceil((units(r)*font*1.055+tracking*Math.max(0,r.length-1))/w)),0)*font*1.29>h)font*=.968;
  // Balance a two-line caption at a natural pause instead of leaving a
  // single character or punctuation mark on the last line.
  if(align==='center'&&rows.length===1&&/[\u3400-\u9fff]/.test(value)&&font*2.66<=h&&units(value)*font>w*.96&&units(value)*font<w*1.86){
   const chars=Array.from(value),cuts=[];
   for(let i=2;i<=chars.length-2;i++){
    const a=chars.slice(0,i).join(''),b=chars.slice(i).join('');
    if(/^[，。、；：？！）》]/.test(b)||/[（《]$/.test(a)||Math.max(units(a),units(b))*font>w*.95)continue;
    const score=Math.abs(units(a)-units(b))-(/[，。、；：？！]$/.test(a)?6:0);
    cuts.push({score,text:a+'\n'+b});
   }
   cuts.sort((a,b)=>a.score-b.score);
   if(cuts.length)value=cuts[0].text;
  }
  regions.push({value,x,y,w,h,size:font,originalSize:size,italic:!!style?.italic,bold:exact?!!style.bold:bold||!!style?.bold,c:style?.color||ink,align,face,tracking});
 }
 const englishText=/目标|做到/.test(p.title)?'Learning objectives':/作业/.test(p.title)?'Homework':/小结|总结/.test(p.title)?'Lesson summary':/练习|试一试/.test(p.title)?'Practice':({提问:'Think and discuss',对照:'Compare and contrast',步骤:'Activity steps',记录表:'Observation record'})[p.layout]||'Classroom activity';
 const hero=layout.cover||layout.closing||(n===0&&center&&lines.length>=3&&title.cy>H*.25);
 if(hero&&title){
  const badge=label||lines.find(l=>l.cy>H*.65&&l.w<W*.32&&Math.abs(l.cx-W/2)<W*.08&&l!==title);
  const sub=lines.find(l=>l!==badge&&l!==english&&l!==title&&l.cy>title.cy+title.h*.25);
  const meta=p.body.split('\n');
  const short=badge&&meta.length>1&&meta.at(-1).length<=13?meta.pop():null;
  const top=english&&english.cy<title.cy?english:null;
  const anchor=(l,defaultY)=>l?l.cy:defaultY*H;
  const titleY=anchor(title,.42),above=top?top.cy+top.h*.64:H*.08;
  const subY=anchor(sub,Math.min(.74,titleY/H+.145));
  const badgeY=anchor(badge,.73);
  const low=badge?badgeY-badge.h*.72:H*.91;
  const mainBottom=Math.min(low,subY-Math.max(.033*H,(sub?.h||0)*.54));
  const mainH=Math.max(.08*H,Math.min(mainBottom-above,Math.max(title.h*1.31,.135*H)));
  const mainY=Math.max(above,Math.min(mainBottom-mainH,titleY-mainH/2));
  function line(text,l,y,h,size,bold=false,en=false,wide=.78,track=0){
   const cx=center?title.cx:l?.cx||title.cx;
   const mid=center||Math.abs(cx-W/2)<W*.09;
   const x=mid?Math.max(W*.045,cx-W*wide/2):l?.x??title.x;
   const w=mid?Math.min(W*wide,2*(W-cx-W*.04)):W*.94-x;
   put(text,x,y,w,h,size,l,bold,mid?'center':'left',en,track);
  }
  if(top)line(n?englishText:/CLASSROOM PRESENTATION/i.test(top.text)?top.text:'CLASSROOM PRESENTATION',top,top.cy-top.h*.63,top.h*1.26,top.font,false,true);
  line(p.title,title,mainY,mainH,title.font,true,false,.81);
  const subTop=Math.max(mainY+mainH,Math.min(low-.05*H,subY-(sub?.h||H*.05)*.76));
  line(meta.join('\n'),sub,subTop,Math.min(low-subTop,Math.max((subY-subTop)*2,H*(p.body.length>22 ? .155 : .075))),sub?.font||H*.044,false,false,.75,p.body.length<25?W*.004:0);
  if(badge)line(short||(/主讲|讲师|教师/.test(badge.text)?'课堂学习':'课堂活动'),badge,badge.cy-badge.h*.73,badge.h*1.46,badge.font,false,false,Math.min(.185,badge.w/W*1.35));

  return regions;
 }
 const headY=title?.cy||H*.15;
 const mid=center||!title;
 const firstTop=blocks.length?Math.min(...blocks.map(b=>b.top)):Math.max(H*.48,headY+H*.12);
 const headerEnd=Math.min(firstTop,english&&english.cy>headY?english.cy-english.h*.62:H*.98);
 const headH=Math.max(H*.048,Math.min((title?.h||H*.095)*1.32,headerEnd,2*(headerEnd-headY)));
 const headX=mid ? .055*W : Math.max(0,title.x);
 const rightAligned=title&&!mid&&title.cx>W*.62&&title.x+title.w>W*.85;
 const leftEdge=rightAligned?Math.max(W*.06,title.x-title.w*.1):headX;
 const top=Math.max(0,Math.min(headerEnd-headH,headY-headH/2));
 put(p.title,leftEdge,top,mid?W*.89:rightAligned?title.x+title.w-leftEdge:Math.min(W*.95-headX,Math.max(title.w*1.15,.39*W)),headH,title?.font||H*.075,title,true,mid?'center':rightAligned?'right':'left');
 if(english)put(englishText,mid ? .1*W : english.x,english.cy-english.h*.6,mid ? .8*W : W*.94-english.x,english.h*1.22,english.font,english,false,mid?'center':'left',true);
 if(!blocks.length){
  const y=Math.max(top+headH+.04*H,H*.38);
  put(p.body,W*.105,y,W*.79,Math.min(.4*H,.95*H-y),H*.05,src.main,false,mid?'center':'left');
  return regions;
 }
 const parts=templateParts(p.body,blocks.length);
 const cues=({提问:['你的判断是什么？','用哪条证据支持你的判断？','同伴的理由有什么不同？'],对照:['两者有哪些相同点？','两者有哪些不同点？','哪条差异最关键？'],步骤:['需要准备什么？','如何验证结果？','如何记录发现？']})[p.layout]||['你观察到了什么？','举一个相关的例子。','用自己的话解释原因。'];
 for(const [i,g] of blocks.entries()){
  const part=parts[i]||{heading:'想一想',text:cues[(i-parts.length)%cues.length]};
  const [first,second]=g.lines;
  const hasHeading=second&&first.font>=second.font*1.17;
  const centered=layout.trio||g.lines.every(a=>Math.abs(a.cx-g.cx)<.03*W)&&
    (g.lines.length>1||Math.abs(g.cx-W*.5)<W*.07);
  const neighbors=blocks.filter(b=>b!==g&&b.top<g.bottom+H*.05&&b.bottom>g.top-H*.05);
  const right=Math.min(W*.966,...neighbors.filter(b=>b.cx>g.cx).map(b=>(b.cx+g.cx)/2-W*.014));
  const left=Math.max(.034*W,...neighbors.filter(b=>b.cx<g.cx).map(b=>(b.cx+g.cx)/2+W*.014));
  const below=Math.min(H*.96,...blocks.filter(b=>b.top>=g.bottom&&Math.abs(b.cx-g.cx)<W*.15).map(b=>b.top-H*.015));
  const w=centered?Math.min(2*(g.cx-left),2*(right-g.cx),Math.max(g.w*1.12,neighbors.length ? .19*W : W*.58)):Math.min(right-g.x,Math.max(g.w*1.08,neighbors.length ? .18*W : W*.4));
  const x=centered?g.cx-w/2:g.x,align=centered?'center':'left';
  const end=Math.min(below,Math.max(g.bottom+H*.025,g.top+H*(blocks.length===1 ? .21 : .10)));
  let start=g.top;
  if(hasHeading){
   const label=part.heading||(/^学习(重点|目标|难点)$/.test(first.text)?first.text:
    (p.layout==='步骤'?'步骤 ':p.layout==='提问'?'问题 ':'要点 ')+String(i+1).padStart(2,'0'));
   put(label,x,start,w,Math.min(second.y-start,first.h*1.22),first.font,first,true,align);
   start=second.y;
  }
  const body=hasHeading?second:first;
  const value=!hasHeading&&part.heading?part.heading+'：'+part.text:part.text;
  const needed=value.split('\n').reduce((r,row)=>r+Math.max(1,Math.ceil(units(row)*body.font*1.06/w)),0);
  put(value,x,start,w,Math.min(end-start,(needed+.1)*body.font*1.36),body.font,body,false,align);
 }
 return regions;
}
