import {segments} from './segments.js';
export const kinds={auto:'跟随讲稿',sketch:'动态图解',strip:'纸带分份',tank:'水中沉浮',cycle:'水循环',sprout:'种子萌发',orbit:'地球公转',story:'情境演绎',read:'词句探究'};
export const props='狐狸 兔子 苹果 树 云 太阳 月亮 星星 水滴 书 花 石头 船 木块 球 地球 箭头 线 圆 方框 三角'.split(' ');
const clamp=(v,min,max,f)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):f;
// A bounded list of drawing instructions. No HTML, network assets or executable model output.
function drawing(row){
 if(!Array.isArray(row))throw Error('图解数据无效');
 const [mode,points,col,tag,delay,dx,dy]=row;
 if(!['线','面','箭头','点'].includes(mode)||!Array.isArray(points)||points.length%2||points.length>48||
   points.length<({'线':4,'面':6,'点':2,'箭头':4})[mode]||!points.every(n=>Number.isFinite(n)&&n>=0&&n<=100)){
  throw Error('图解坐标无效，请重新设计');
 }
 return [mode,points,/^#[0-9a-f]{6}$/i.test(col)?col:'#117a78',String(tag||'').slice(0,12),
  clamp(delay,0,.85,0),clamp(dx,-100,100,0),clamp(dy,-100,100,0)];
}
export function validateShot(raw){
 if(!raw||typeof raw.text!=='string'||!raw.text.trim()||raw.text.length>400)throw Error('分镜缺少有效讲稿');
 if(typeof raw.kind!=='string'||!Object.hasOwn(kinds,raw.kind))throw Error('未知动画类型');
 const actors=(Array.isArray(raw.actors)?raw.actors:[]).slice(0,9).map(a=>{
  if(!Array.isArray(a)||!props.includes(a[0]))throw Error('无法绘制此角色');
  const [name,x,y,toX,toY,size,label,color,delay]=a;
  const X=clamp(x,0,100,50),Y=clamp(y,0,100,50);
  return [name,X,Y,clamp(toX,0,100,X),clamp(toY,0,100,Y),clamp(size,10,130,65),String(label||'').slice(0,10),/^#[a-f0-9]{6}$/i.test(color)?color:'#f58a45',clamp(delay,0,.75,0)];
 });
 const paths=raw.kind==='sketch'&&Array.isArray(raw.paths)?raw.paths.slice(0,14).map(drawing):[];
 if(raw.kind==='sketch'&&!paths.length)throw Error('图解缺少坐标');
 if(!segments(raw.text).length)throw Error('分镜需要可朗读的文字');
 return {kind:raw.kind,text:raw.text.trim(),actors,paths,focus:String(raw.focus||'').slice(0,16)};
}
const num=n=>'零一二三四五六七八九十'.indexOf(n);
export function fractions(text){
 const normalized=text.replace(/([二三四五六七八九十])分之([一二三四五六七八九])/g,(_,d,n)=>num(n)+'/'+num(d));
 const matches=Array.from(normalized.matchAll(/(\d+)\s*\/\s*(\d+)/g),m=>[+m[1],+m[2]]);
 if(matches.length)return matches.filter(([a,b],i)=>!matches.slice(0,i).some(([n,d])=>n===a&&d===b));
 const groups=Array.from(normalized.matchAll(/([二两三四五六七八九十]|\d+)\s*(?:等分|份)/g),m=>m[1]==='两'?2:num(m[1])>0?num(m[1]):+m[1]);
 const take=normalized.match(/(?:取|涂|拿走)(?:其中|了|其中的)?\s*([一二两三四五六七八九十]|\d+)\s*份/);
 if(take&&groups.length)return [[take[1]==='两'?2:num(take[1])>0?num(take[1]):+take[1],groups[0]]];
 return [...new Set(groups)].filter(n=>n!==1).map(d=>[1,d]);
}
function infer(page,line,text){
 const s=page.title+' '+text, topic=page.topic||'';
 if(/木块|泥船|橡皮泥|泥团|沉与浮|沉浮|水中.*[沉浮]/.test(s))return 'tank';
 if(/水循环|水的循环|水的蒸发|降雨的形成|凝结成云/.test(topic+s))return 'cycle';
 if(/种子.*(发芽|萌发|生长)|发芽/.test(topic+s))return 'sprout';
 if(/地球.*公转|地球绕太阳/.test(topic+s))return 'orbit';
 if(/纸带|几分之一|分数的初步认识|认识分数|平均分|分数大小/.test(s+topic)&&!/负数|假分数/.test(s))return 'strip';
 if(/诗|短文|文中|句子|词语|词句|原文|人物/.test(s+topic))return 'read';
 return 'story';
}
export function shots(page){
 const lines=segments(page.text);
 return lines.map((line,i)=>{
  const scene=page.scene||{},all=page.text;
  let kind=scene.kind&&scene.kind!=='auto'?scene.kind:infer(page,line,all);
  const values=fractions(all);
  if(!values.length&&/纸带|平均分|分数|涂色|分成/.test(all))values.push(...fractions(page.body||''));
  const unequal=/两条[^。]{0,12}一半|没有平均分|不一样长的两份|怎样才是二分之一/.test(page.title+all);
  if(kind==='strip'&&(!values.length&&!unequal||values.length>2||values.some(([a,b])=>a>b||b>16||b<2)))kind='story';
  const context=page.title+all;
  const clay=/橡皮泥|实心团|船|泥/.test(context)&&!/木块/.test(context);
  if(kind==='tank'&&!/木块|石块|橡皮泥|泥团|泥船|沉与浮|沉浮/.test(context)&&scene.kind!=='tank')kind='story';
  const focus=scene.focus||page.title;
  const question=/[？?]$/.test(line);
  const actors=scene.actors?.length?scene.actors:autoActors(context);
  const paths=scene.paths||[];
  return {kind,paths,line,i,previousQuestion:/[？?]$/.test(lines[i-1]||''),length:lines.length,values:values.slice(0,2),unequal,clay,focus,question,actors,topic:page.topic,index:page.index,context};
 });
}
function autoActors(s){
 const found=props.slice(2,16).filter(name=>s.includes(name));
 if(/下雨|雨水|雨滴/.test(s))found.push('云','水滴');
 if(/月光|明月|月色/.test(s))found.push('月亮');
 if(/花朵|鲜花/.test(s))found.push('花');
 const list=[...new Set(found)].slice(0,3);
 return list.map((name,i)=>[name,50+(i-(list.length-1)/2)*27,5,50+(i-(list.length-1)/2)*27,55,76,'','#fc8a47',i*.18]);
}
