import {pinyin} from 'pinyin-pro';
import symbols from './tokens.txt';

const ids=new Map(symbols.trim().split('\n').map(row=>{const [phone,n]=row.trim().split(' ');return [phone,Number(n)]}));
function numberCN(v){
 const digits='零一二三四五六七八九';
 if(v.length>4||v.startsWith('0'))return Array.from(v,x=>digits[x]).join('');
 let out='',gap=false;
 for(const [i,d] of Array.from(v).entries()){
  const n=v.length-i-1;
  if(d==='0'){gap=true;continue}
  if(gap)out+='零';
  if(!(d==='1'&&n===1&&!i))out+=digits[d];
  out+=['','十','百','千'][n];gap=false;
 }
 return out;
}
export function spoken(text){
 return text.replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248))
  .replace(/(\d)\s*[-−]\s*(?=\d)/g,'$1减').replace(/[-−](?=\d)/g,'负')
  .replace(/≤|<=/g,'小于等于').replace(/≥|>=/g,'大于等于').replace(/</g,'小于').replace(/>/g,'大于').replace(/≠/g,'不等于').replace(/≈/g,'约等于')
  .replace(/℃/g,'摄氏度').replace(/²/g,'的平方').replace(/³/g,'的立方').replace(/π/g,'派')
  .replace(/(\d+)\s*\/\s*(\d+)/g,'$2分之$1').replace(/(\d+(?:\.\d+)?)%/g,'百分之$1')
  .replace(/(\d)\.(\d+)/g,(_,int,frac)=>int+'点'+Array.from(frac,numberCN).join('')).replace(/\d+/g,numberCN)
  .replace(/×/g,'乘以').replace(/÷/g,'除以').replace(/=/g,'等于').replace(/\+/g,'加').replace(/→/g,'然后')
  .replace(/[，、；：:;\n]/g,',').replace(/。/g,'.').replace(/？/g,'?').replace(/！/g,'!')
  .replace(/[—…]+/g,',').replace(/[^\u3400-\u9fffA-Za-z,.?!]/g,'');
}
const letters='诶 比 西 迪 伊 艾弗 吉 艾尺 艾 杰 开 艾勒 艾姆 恩 欧 皮 丘 阿尔 艾斯 提 优 维 达布流 艾克斯 歪 贼德'.split(' ');
export function phonemes(text){
 const input=spoken(text).replace(/[a-z]/gi,c=>letters[c.toUpperCase().charCodeAt(0)-65]);
 const parts=pinyin(input.replace(/[,?.!]+/g,s=>s.at(-1)),{type:'array',toneType:'num',v:true});
 const phones=[0,0,0],tones=[0,0,0];
 const add=(name,tone)=>{if(!ids.has(name))throw Error('未能读出“'+text+'”，请将生僻字或公式改成读音。');phones.push(ids.get(name),0);tones.push(tone,0)};
 for(const [i,item] of parts.entries()){
  if(/^[,.?!]$/.test(item)){add(item,0);continue}
  const match=item.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?([a-zü]+)(\d)$/);
  if(!match)throw Error('请检查“'+text+'”中的特殊读音');
  let [,initial,final,tone]=match;
  if(!initial)initial=final[0].toUpperCase().repeat(2);
  if(final==='i'&&/^(zh|ch|sh|r)$/.test(initial))final='ir';
  if(final==='i'&&/^[zcs]$/.test(initial))final='i0';
  if(initial==='y'&&final==='an')final='En';
  if(initial==='y'&&final==='e')final='E';
  if(/^[yjqx]$/.test(initial))final=final.replace(/^u/,'v');
  final=final.replace('ü','v');
  if(tone==='3'&&parts[i+1]?.endsWith('3'))tone='2';
  add(initial,Number(tone)||5);add(final,Number(tone)||5);
 }
 add('_',0);
 if(phones.length<8)throw Error('这句讲稿没有可朗读的文字，请补充中文内容。');
 return {phones,tones};
}
