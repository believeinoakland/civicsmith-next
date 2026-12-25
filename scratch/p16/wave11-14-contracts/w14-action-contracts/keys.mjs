import fs from "node:fs";const S=new URL(".",import.meta.url).pathname,P="/home/user/w14-action-contracts/docs/engineering/slices/splits/contracts/";
const c={};for(const f of ["slice-action-keeping","slice-action","slice-litigation-holds","slice-action-dates"])c[f]=new Set([...fs.readFileSync(P+f+".ts","utf8").matchAll(/canon:(\w+)/g)].map(m=>m[1]));
const src=new Set([...fs.readFileSync(S+"source.ts","utf8").matchAll(/canon:(\w+)/g)].map(m=>m[1]));
for(const l of fs.readFileSync(S+"under.txt","utf8").trim().split("\n")){const [k,r]=l.split(": ");const m=[k,...r.split(" ")];console.log(k,m.length,Object.entries(c).map(([f,s])=>f.replace("slice-","")+":"+m.filter(x=>s.has(x)).join(",")).join(" | "))}
console.log("lost keys",[...src].filter(k=>!Object.values(c).some(s=>s.has(k))));console.log("new keys",[...new Set(Object.values(c).flatMap(s=>[...s]))].filter(k=>!src.has(k)));
