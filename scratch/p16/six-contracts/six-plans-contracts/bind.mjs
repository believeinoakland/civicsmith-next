import fs from "node:fs";import {execSync} from "node:child_process";
for(const n of ["slice-plans","slice-plan-replies"]){let s=fs.readFileSync(`out/${n}.ts`,"utf8");const names=[...s.matchAll(/^export declare const (\w+)/gm)].map(m=>m[1]);
 const L=s.split("\n");let open=null;for(let i=0;i<L.length;i++){const m=/^export declare const (\w+)/.exec(L[i]);if(m)open=m[1];L[i]=L[i].replace("export declare const","export const");if(open&&/;$/.test(L[i])&&!/^ {2}/.test(L[i])){L[i]=L[i].slice(0,-1)+` = ${open}Impl;`;open=null}}
 s=L.join("\n").replace(/\nimport type /,()=>`\nimport { ${names.map(x=>`${x} as ${x}Impl`).join(", ")} } from "./src/index.ts";\nimport type `);
 fs.writeFileSync(`out/${n}.bound.raw.ts`,s);
 const o=execSync(`pnpm --dir /home/user/six-plans-contracts exec biome format --stdin-file-path=packages/x/contract.ts < out/${n}.bound.raw.ts`,{encoding:"utf8",stdio:["pipe","pipe","ignore"]});
 console.log(n,"formatted",fs.statSync(`out/${n}.ts`).size,"bound",Buffer.byteLength(o),names.length,"values");fs.writeFileSync(`out/${n}.bound.ts`,o)}
