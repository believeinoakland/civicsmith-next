import {src,P} from './cmp.mjs'; import fs from 'node:fs'; import {execSync} from 'node:child_process';
const S=process.argv[2].replace(/source.ts$/,'check/');
console.log('src',src.m.size,'bytes',src.t.length);
for(const [k,p] of Object.entries(P)){console.log(k,p.m.size,'pass',p.pass.map(x=>x[0]+':'+x[1]?.length));}
const norm=s=>s.replace(/export declare (const|function)/g,'export $1').replace(/^export (const|function)/m,'export $1');
let out='';
for(const [n,t] of src.m){const w=Object.entries(P).filter(([k,p])=>p.m.has(n)).map(x=>x[0]);const same=w.map(k=>P[k].m.get(n)===t);
if(!w.length)console.log('ABSENT',n);if(w.length>1)console.log('MULTI',n,w.join());
w.forEach((k,i)=>{if(!same[i]){fs.writeFileSync(S+'a',t+'\n');fs.writeFileSync(S+'b',P[k].m.get(n)+'\n');let d='';try{execSync(`git diff --no-index --word-diff=plain -U1 ${S}a ${S}b`)}catch(e){d=e.stdout.toString().split('\n').slice(4).join('\n')}out+=`##### ${n} [${k}]\n${d}\n`}})}
for(const [k,p] of Object.entries(P))for(const n of p.m.keys())if(!src.m.has(n))out+=`##### NEW ${n} [${k}]\n${p.m.get(n)}\n\n`;
fs.writeFileSync(S+'diffs.txt',out);console.log(out.length);
