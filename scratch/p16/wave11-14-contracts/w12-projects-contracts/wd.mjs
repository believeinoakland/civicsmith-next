import {readFileSync,writeFileSync} from "node:fs";import {execFileSync} from "node:child_process";import {chunks} from "./items.mjs";import {byName} from "./lib.mjs";
const D="/home/user/w12-projects-contracts/docs/engineering/slices/splits/contracts/";const n=(t)=>t.replace(/\n \*  ?/g," ").replace(/\s+/g," ").trim().split(" ").join("\n")+"\n";
for(const f of ["slice-project-stances","slice-project-journal","slice-projects"])for(const c of chunks(readFileSync(D+f+".ts","utf8"))){const s=c.name&&byName.get(c.name);if(!s)continue;
 const h=c.text.replace(/stances: ProjectStances|journal: ProjectJournal/g,"projects: Projects");if(n(h)===n(s.text))continue;writeFileSync("a",n(s.text));writeFileSync("b",n(h));
 let o="";try{execFileSync("diff",["a","b"]);}catch(e){o=e.stdout.toString();}
 const r=o.split(/^[0-9,]+[acd][0-9,]+$/m).slice(1).map(x=>"-"+[...x.matchAll(/^< (.*)$/gm)].map(m=>m[1]).join(" ")+" +"+[...x.matchAll(/^> (.*)$/gm)].map(m=>m[1]).join(" ")).join(" || ");console.log(c.name+": "+r.slice(0,420));}
