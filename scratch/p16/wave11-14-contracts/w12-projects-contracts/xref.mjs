import {readFileSync} from "node:fs";import {chunks} from "./items.mjs";
const D="/home/user/w12-projects-contracts/docs/engineering/slices/splits/contracts/";const F=["slice-project-stances","slice-project-journal","slice-projects"];
const t=Object.fromEntries(F.map(f=>[f,readFileSync(D+f+".ts","utf8")]));const own=Object.fromEntries(F.map(f=>[f,new Set(chunks(t[f]).map(c=>c.name))]));
for(const f of F){const all=t[f];for(const c of chunks(all)){if(!c.name)continue;const seen=new Set();for(const m of c.text.matchAll(/`([A-Za-z]\w+)(?:\.\w+)?`/g)){const n=m[1];if(seen.has(n)||own[f].has(n))continue;seen.add(n);const g=F.filter(x=>x!==f&&own[x].has(n));if(g.length&&!c.text.includes("`slice/"+g[0].slice(6)+"`"))console.log(f,c.name,"names",n,"of",g[0]);}}}
