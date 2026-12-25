import {parse,assignment} from "./parse.mjs";
const it=parse("source.ts");const a=assignment("/home/user/w5-sources-contracts/docs/engineering/slices/splits/sources.md");
console.log(it.length,a.size,it.filter(x=>!a.has(x.name)).map(x=>x.name),[...a.keys()].filter(n=>!it.some(x=>x.name===n)));
const by=n=>a.get(n);
for(const p of ["intake/inbox","intake/sources"]){console.log("==",p,it.filter(x=>by(x.name)===p).reduce((s,x)=>s+x.text.length+2,0));
 for(const x of it.filter(x=>by(x.name)===p)){
  const com=x.text.split("\n").filter(l=>/^(\/\*\*| \*|  \/\*\*)/.test(l)).join("\n");
  const o=new Set([...com.matchAll(/`(\w+)(?:\.\w+)?`/g)].map(m=>m[1]).filter(n=>a.has(n)&&by(n)!==p));
  const code=x.text.split("\n").filter(l=>!/^\s*(\/\*\*|\*|\/\/)/.test(l)).join(" ");
  const u=new Set([...code.matchAll(/\b[A-Za-z_]\w+\b/g)].map(m=>m[0]).filter(n=>a.has(n)&&by(n)!==p));
  if(o.size||u.size)console.log(x.name,"C:",[...o].join(","),"| T:",[...u].join(","))}}
