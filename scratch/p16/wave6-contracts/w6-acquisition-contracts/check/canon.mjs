import {readFileSync} from "node:fs"
const P="/home/user/w6-acquisition-contracts/docs/engineering/slices/splits/contracts/"
const g=t=>{const m=new Map;for(const l of t.split("\n")){const x=l.match(/^\s*\/\/ canon:(\w+)(.*)/);if(x){const e=m.get(x[1])??[0,new Set];e[0]++;e[1].add(x[2]);m.set(x[1],e)}}return m}
const s=g(readFileSync("source.ts","utf8"));const p=["text","interpretation","acquisition"].map(n=>g(readFileSync(P+`intake-${n}.ts`,"utf8")))
for(const [k,e] of s){const c=p.map(m=>m.get(k)?.[0]??0);const t=c[0]+c[1]+c[2];if(t!=e[0])console.log(k,e[0],c.join("/"),[...e[1]][0])}
for(const [i,m] of p.entries())for(const [k,e] of m)if(!s.has(k))console.log("NEWKEY",i,k,e[0],[...e[1]][0])
console.log("allkeys",[...new Set([...s.keys(),...p.flatMap(m=>[...m.keys()])])].join())
