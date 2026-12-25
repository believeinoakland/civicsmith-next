import fs from "node:fs"; import {parse} from "./items.mjs"; const P="/home/user/w9-registers-contracts/docs/engineering/slices/splits/contracts/";
const old=new Map(parse(fs.readFileSync("source.ts","utf8")).map(i=>[i.name,i.text.length]));
for(const f of process.argv.slice(2)){ let sec="",sum=0; const t=fs.readFileSync(P+f+".ts","utf8"); const it=parse(t); console.log(f,"head+imports",t.length-it.reduce((a,i)=>a+i.text.length+2,0));
 const by={}; for(const i of it) by[i.section]=(by[i.section]??0)+i.text.length; console.log(by);
 console.log(it.map(i=>[i.name.slice(0,30),i.text.length,old.get(i.name)?i.text.length-old.get(i.name):"new"]).filter(x=>x[2]==="new"||x[2]>150).sort((a,b)=>(b[2]==="new"?b[1]:b[2])-(a[2]==="new"?a[1]:a[2])).map(x=>x.join(" ")).join("; ")); }
