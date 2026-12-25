// every exported name, consumer word, id prefix and edge/type word in the contracts, the papers, wave 10 and 11
import {readFileSync,readdirSync,existsSync} from "node:fs";import {execFileSync} from "node:child_process";
const R="/home/user/w12-projects-contracts";const files=[];
for(const t of readdirSync(R+"/packages"))for(const p of readdirSync(R+"/packages/"+t)){const c=`${R}/packages/${t}/${p}/contract.ts`;if(existsSync(c)&&p!=="projects")files.push([t+"/"+p,readFileSync(c,"utf8")]);}
const D=R+"/docs/engineering/slices/splits/contracts";for(const f of readdirSync(D))if(!/project/.test(f))files.push(["paper "+f,readFileSync(D+"/"+f,"utf8")]);
for(const [b,fs] of [["claude/w11-understanding-contracts",["slice-understanding","slice-reevaluation","slice-aspirations"]],["claude/w10-docket-contracts",["slice-docket","slice-docket-inbox","slice-docket-signing"]]])for(const f of fs){try{files.push([b+" "+f,execFileSync("git",["show",`${b}:docs/engineering/slices/splits/contracts/${f}.ts`],{cwd:R,encoding:"utf8",stdio:["ignore","pipe","ignore"],maxBuffer:1e8})])}catch{}}
export const taken=new Map();for(const [w,t] of files)for(const m of t.matchAll(/^export (?:declare )?(?:const|type|function) (\w+)/gm))taken.set(m[1],[...(taken.get(m[1])??[]),w]);
export const where=(re)=>files.flatMap(([w,t])=>[...t.matchAll(re)].map(m=>w+": "+m[0].trim().slice(0,120)));
if(process.argv[1].endsWith("names.mjs")){const a=process.argv.slice(2);if(a[0]==="-g")console.log(where(new RegExp(a[1],"g")).slice(0,60).join("\n"));else for(const n of a)console.log(n,(taken.get(n)??["free"]).join("; "));}
