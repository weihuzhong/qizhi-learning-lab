export function segments(text){
 const lines=[];
 for(let s of text.trim().split(/\n+|(?<=[。？！!?；])/)){
  s=s.trim();
  while(s.length>28){
   const cut=s.slice(0,28).search(/[，、：,][^，、：,]*$/);
   let end=cut>=8?cut+1:27;
   if(cut<8)while(end>12&&/[0-9./%a-z]/i.test(s[end]))end--;
   lines.push(s.slice(0,end));s=s.slice(end).trim();
  }
  if(s)lines.push(s);
 }
 return lines.filter(line=>/[\u3400-\u9fffa-z0-9]/i.test(line));
}
