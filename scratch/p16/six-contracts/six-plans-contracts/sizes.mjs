import fs from "node:fs";
for(const n of ["slice-plans","slice-plan-replies"]){const s=fs.readFileSync(`out/${n}.ts`,"utf8");const idx=[...s.matchAll(/^\/\/ ---- (.*) ----$/gm)].map(m=>[m[1],m.index]);console.log(n,"head",s.indexOf("\nimport type"),"imports",idx[0][1]-s.indexOf("\nimport type"));idx.forEach(([t,i],j)=>console.log("  ",t,Buffer.byteLength(s.slice(i,idx[j+1]?.[1]??s.length)),"at",Buffer.byteLength(s.slice(0,i))))}
const k=x=>new Set([...x.matchAll(/canon:(\w{6})/g)].map(m=>m[1]));const src=fs.readFileSync("source.ts","utf8"),lo=fs.readFileSync("out/slice-plans.ts","utf8"),up=fs.readFileSync("out/slice-plan-replies.ts","utf8");
console.log("lost keys",[...k(src)].filter(x=>!k(lo).has(x)&&!k(up).has(x)).join(),"| only upper",[...k(up)].filter(x=>!k(lo).has(x)).join(" "),"| both",[...k(up)].filter(x=>k(lo).has(x)).join(" "));
const E="export declare const ";const ops=(s)=>[...s.matchAll(/^export declare const (\w+): Op</gm)].length;console.log(ops(src),ops(lo),ops(up));
const {items}=await import("./x.mjs");const its=items(src);const by=new Map(its.map(i=>[i.name,i]));
const r=JSON.parse(fs.readFileSync("out/report.json"));console.log("cites",r.cites.join(", "));console.log("changed",r.changed.join(", "));
