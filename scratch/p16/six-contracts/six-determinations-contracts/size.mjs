// node size.mjs file.ts -> formatted and bound sizes
import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const W='/home/user/six-determinations-contracts';
const fmt=(t)=>execFileSync('pnpm',['exec','biome','format','--stdin-file-path=packages/x/contract.ts'],{cwd:W,input:t,encoding:'utf8',maxBuffer:1e8});
for(const f of process.argv.slice(2)){const t=fs.readFileSync(f,'utf8');const a=fmt(t);
 const names=[...a.matchAll(/^export declare const (\w+):/gm)].map(m=>m[1]);
 let b='',L=a.split('\n'),i=0;while(i<L.length){const m=/^export declare const (\w+):/.exec(L[i]);if(!m){b+=L[i++]+'\n';continue;}
  let e=i,d=0;for(;;){for(const c of L[e].replace(/"[^"]*"/g,'').replace(/=>/g,''))if('({[<'.includes(c))d++;else if(')}]>'.includes(c))d--;if(d<=0&&L[e].trimEnd().endsWith(';'))break;e++;}
  let x=L.slice(i,e+1).join('\n').replace('export declare const','export const').replace(/;$/,` = ${m[1]}Impl;`);b+=x+'\n';i=e+1;}
 const files=6;let imp='';const per=Math.ceil(names.length/files)||1;for(let k=0;k<names.length;k+=per)imp+=`import { ${names.slice(k,k+per).map(n=>`${n} as ${n}Impl`).join(', ')} } from "./src/section-${k}.ts";\n`;
 const at=b.lastIndexOf('\nimport type');b=b.slice(0,at+1)+imp+b.slice(at+1);const bf=fmt(b.replace(/\n+$/,'\n'));
 console.log(f.split('/').pop(),'raw',Buffer.byteLength(t),'formatted',Buffer.byteLength(a),'bound',Buffer.byteLength(bf),'consts',names.length);}
