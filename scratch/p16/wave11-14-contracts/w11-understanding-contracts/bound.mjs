import {readFileSync} from "node:fs";import {execFileSync} from "node:child_process";
const R="/home/user/w11-understanding-contracts";
for(const f of ["slice-understanding","slice-reevaluation","slice-aspirations"]){let t=readFileSync(`${R}/docs/engineering/slices/splits/contracts/${f}.ts`,"utf8");
 const {parts}=await import("./lib.mjs");const {chunks}=await import("./items.mjs");
 const v=[];for(const c of chunks(t)){const m=/^export declare const (\w+): /m.exec(c.text);if(!m)continue;v.push(m[1]);const b=c.text.replace("export declare const","export const").replace(/;\s*$/,` = ${m[1]}Impl;`);t=t.replace(c.text,()=>b);}
 // one import a source file, about ten values each
 const im=[];for(let i=0;i<v.length;i+=6)im.push(`import { ${v.slice(i,i+6).map(x=>x+"Impl").join(", ")} } from "./src/part${i}.ts";`);
 const k=t.indexOf("\n// ---- ");t=t.slice(0,k)+im.join("\n")+"\n"+t.slice(k);
 const o=execFileSync(R+"/node_modules/.bin/biome",["format","--stdin-file-path=packages/slice/understanding/contract.ts"],{input:t,cwd:R,encoding:"utf8"});
 const plain=readFileSync(`${R}/docs/engineering/slices/splits/contracts/${f}.ts`);const again=execFileSync(R+"/node_modules/.bin/biome",["format","--stdin-file-path=packages/slice/understanding/contract.ts"],{input:plain,cwd:R});
 console.log(f,"formatted",plain.length,plain.equals(again),"bound",Buffer.byteLength(o),"values",v.length);}
