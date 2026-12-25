import {readFileSync} from "node:fs";import {chunks} from "./items.mjs";import {byName} from "./lib.mjs";
const D="/home/user/w12-projects-contracts/docs/engineering/slices/splits/contracts/";const ch=JSON.parse(readFileSync("changes.json","utf8"));
const n=(t)=>t.replace(/\n \*  ?/g," ").replace(/\s+/g," ").trim();
for(const f of ["slice-project-stances","slice-project-journal","slice-projects"]){const out=[];let handleOnly=[];
 for(const c of chunks(readFileSync(D+f+".ts","utf8"))){if(!c.name)continue;const s=byName.get(c.name);const w=ch.find(x=>x.paper===f&&x.item===c.name);
  if(!s){out.push(c.name+" ["+(w?.kind??"new?")+"] "+w?.why);continue;}
  const h=c.text.replace(/stances: ProjectStances|journal: ProjectJournal/g,"projects: Projects");
  if(n(h)!==n(s.text))out.push(c.name+" [changed] "+(w?.why??"FIX"));else if(n(c.text)!==n(s.text))handleOnly.push(c.name);}
 console.log("\n"+f,out.length,"handle alone:",handleOnly.join(", "));console.log(out.join("\n"));}
