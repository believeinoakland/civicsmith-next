import {all} from './item.mjs';import fs from 'node:fs';
const E=new Map();const ev=all();const pp=new Set(ev.filter(x=>x.paper).map(x=>x.pkg));
for(const x of ev){if(!x.paper&&pp.has(x.pkg))continue;E.set(x.pkg,new Set([...fs.readFileSync(x.file,'utf8').matchAll(/from "@civicsmith\/([a-z]+)-([a-z-]+)"/g)].map(m=>m[1]+'/'+m[2])));}
for(const n of ['filings','counsel-packets'])E.set('slice/'+n,new Set([...fs.readFileSync(`slice-${n}.ts`,'utf8').matchAll(/from "@civicsmith\/([a-z]+)-([a-z-]+)"/g)].map(m=>m[1]+'/'+m[2])));
for(const s of ['slice/filings','slice/counsel-packets']){const seen=new Map(),q=[...E.get(s)].map(x=>[x,s]);while(q.length){const [x,f]=q.pop();if(seen.has(x))continue;seen.set(x,f);for(const y of E.get(x)??[])q.push([y,x]);}console.log(s,seen.has(s)?'CYCLE via '+seen.get(s):'no cycle',seen.size,[...E.get(s)].filter(x=>!E.has(x)));}
console.log('users',[...E].filter(([k,v])=>v.has('slice/filings')).map(x=>x[0]));
