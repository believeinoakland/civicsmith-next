import {readFileSync} from "node:fs"; import {sourcesIndex,PAPERS} from "./lib.mjs";
const idx=sourcesIndex(); const all=new Set([...idx.values()].flat());
for(const f of ["slice-docket","slice-docket-inbox","slice-docket-signing"]){const t=readFileSync(PAPERS+f+".ts","utf8");const own=new Set(idx.get(f.replace("-","/")));
 const code=t.replace(/\/\*\*[\s\S]*?\*\//g,"").replace(/^\/\/.*$/gm,"");
 const seen=new Set();for(const m of t.matchAll(/(?:^\/\/.*|^ ?\*.*|^\/\*\*.*)/gm))for(const k of m[0].matchAll(/`([A-Za-z_]\w+)`/g)){const n=k[1];if(seen.has(n))continue;seen.add(n);if(own.has(n)||new RegExp(`\\b${n}\\b`).test(code))continue;
  const where=[...idx].filter(([a,v])=>v.includes(n)).map(x=>x[0]);const line=m[0];console.log(f,n,where.slice(0,4).join(",")||"NOWHERE","|",line.slice(0,130))}}
