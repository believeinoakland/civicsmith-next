import { readFileSync, writeFileSync } from "node:fs"; import { execFileSync } from "node:child_process";
const W="/home/user/w8-inquiry-contracts", D=W+"/docs/engineering/slices/splits/contracts/slice-";
const unwrap=(c)=>{const b=c.replace(/^\/\*\*\s?/,"").replace(/\s*\*\/$/,"").split("\n").map((l,i)=>i?l.replace(/^\s*\* ?/,""):l);const o=[];let cur=null;for(const r of b){const l=r.trim();if(!l){cur=null;o.push("");continue}if(cur===null||l.startsWith("- ")){o.push(l);cur=1}else o[o.length-1]+=" "+l}return o.join("\n")};
const wrap=(t,ind)=>{const ls=[];for(const p of t.split("\n")){if(!p){ls.push("");continue}const h=p.startsWith("- ")?"  ":"";let c="";for(const w of p.split(" ")){if(c&&(c+" "+w).length>120-ind.length-7){ls.push(c);c=h+w}else c=c?c+" "+w:w}ls.push(c)}return ls.map((l,i)=>i?(l?` *  ${l}`:" *"):`/** ${l}`).map((l,i)=>i?ind+l:l).join("\n")+" */"};
const {C,R}=await import("./patches.mjs");
for(const p of ["question-keeping","inquiry","question-reading","citing"]){
  let t=execFileSync("git",["show","cb181e409:docs/engineering/slices/splits/contracts/slice-"+p+".ts"],{cwd:W,maxBuffer:1e8}).toString();
  for(const [a,b,k=1] of R[p]??[]){const n=t.split(a).length-1;if(n!==k)throw Error(`${p} raw ${n}x: ${a.slice(0,90)}`);t=t.replaceAll(a,()=>b)}
  const used=new Set();const l=C[p]??[];
  t=t.replace(/^([ \t]*)\/\*\*[\s\S]*?\*\//gm,(c,ind)=>{let u=unwrap(c.trimStart().replaceAll("\n"+ind,"\n"));const u0=u;for(const e of l)if(u.includes(e[0])){if(used.has(e)||u.split(e[0]).length!==2)throw Error(p+" twice: "+e[0]);u=u.replace(e[0],()=>e[1]);used.add(e)}return u===u0?c:ind+wrap(u,ind)});
  const un=l.filter(e=>!used.has(e));if(un.length)throw Error(p+" unused: "+un.map(e=>e[0]).join("\n"));
  t=execFileSync("pnpm",["exec","biome","format","--stdin-file-path=packages/slice/inquiry/contract.ts"],{cwd:W,input:t,maxBuffer:1e8}).toString();
  writeFileSync(D+p+".ts",t);writeFileSync(`../slice-${p}.ts`,t);console.log(p,Buffer.byteLength(t),"longest",Math.max(...t.split("\n").filter(l=>!/canon:/.test(l)).map(l=>[...l].length)));
}
