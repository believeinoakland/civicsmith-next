// prints items of a contract or paper: node x.mjs [-c] file name...   (-c keeps canon lines)
import fs from "node:fs";
let a=process.argv.slice(2); const keep=a[0]==="-c"; if(keep)a.shift();
export function items(src){ // split at top-level declarations with their comments
  const L=src.split("\n"); const out=[]; let start=null;
  for(let i=0;i<L.length;i++){
    const m=/^(?:export )?(?:declare )?(?:const|type|function|class) (\w+)/.exec(L[i]);
    if(m){ let s=i; while(s>0 && (/^(\/\/ canon|\/\*\*| \*)/.test(L[s-1]))) s--; 
      let e=i; const col=()=>{return /^[^\s/]/.test(L[e+1]??"x")===false && L[e+1]!=="" && !/^\/\//.test(L[e+1]) && !/^\/\*\*/.test(L[e+1])};
      while(e+1<L.length && L[e+1]!=="" && !/^(\/\*\*|\/\/|export |type |import |declare )/.test(L[e+1])) e++;
      out.push({name:m[1],text:L.slice(s,e+1).join("\n"),s,e}); i=e; } }
  return out; }
if(process.argv[1].endsWith("x.mjs")){
const its=items(fs.readFileSync(a[0],"utf8"));
if(a.length===1) console.log(its.map(i=>i.name).join(" "));
for(const n of a.slice(1)){const it=its.filter(i=>i.name===n); if(!it.length)console.log("?? "+n); for(const i of it)console.log(keep?i.text:i.text.split("\n").filter(l=>!l.startsWith("// canon")).join("\n"));}
}
