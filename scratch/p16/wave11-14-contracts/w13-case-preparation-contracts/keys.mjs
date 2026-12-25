import {readFileSync} from "node:fs";
const j=JSON.parse(readFileSync("under.json","utf8"));
const K=process.argv.slice(2);const T=JSON.parse(readFileSync("titles.json","utf8"));
// parent map from any object with key and in/parent
const kids=new Map();const seen=new Set();
for(const x of j)if(x.parent)kids.set(x.parent,(kids.get(x.parent)??new Set()).add(x.key));
const desc=(k,s=new Set())=>{for(const c of kids.get(k)??[])if(!s.has(c)){s.add(c);desc(c,s);}return s;};
const D="/home/user/w13-case-preparation-contracts/docs/engineering/slices/splits/contracts/";const F=["slice-case-evidence","slice-case-checks","slice-case-preparation"];
const C=Object.fromEntries(F.map(f=>[f,new Set([...readFileSync(D+f+".ts","utf8").matchAll(/canon:([a-z0-9]{6})/g)].map(m=>m[1]))]));
for(const k of K){const d=desc(k);d.add(k);console.log(k,(T[k]??"").slice(0,60),"|",d.size,"|",F.map(f=>{const h=[...d].filter(x=>C[f].has(x));return h.length?f.replace("slice-","")+":"+h.slice(0,4).join(","):null;}).filter(Boolean).join(" ; "));}
