import fs from 'fs';import path from 'path';
const P='docs/engineering/slices/splits/contracts';const src=new Map();
for(const t of ['kernel','found','substrate','intake','slice','edge','ui','app','fleet']){const d='packages/'+t;if(fs.existsSync(d))for(const p of fs.readdirSync(d)){const f=`${d}/${p}/contract.ts`;if(fs.existsSync(f))src.set(`${t}-${p}`,fs.readFileSync(f,'utf8'))}}
for(const f of fs.readdirSync(P)){src.set(f.replace('.ts',''),fs.readFileSync(`${P}/${f}`,'utf8'))}
const exp=t=>new Set([...t.matchAll(/^export (?:declare )?(?:const|type) (\w+)/gm)].map(x=>x[1]).concat([...t.matchAll(/^export (?:type )?\{([^}]*)\}/gm)].flatMap(x=>x[1].split(',').map(s=>s.replace(/type /,'').trim()))));
const imports=t=>[...t.matchAll(/import type \{([^}]*)\} from "@civicsmith\/([\w-]+)"/g)].map(m=>[m[2],m[1].split(',').map(s=>s.trim()).filter(Boolean)]);
for(const n of ['slice-determinations','slice-success-records']){const t=src.get(n);for(const [p,names] of imports(t)){const s=src.get(p);if(!s){console.log(n,'NO PKG',p);continue}const e=exp(s);for(const x of names){if(!e.has(x))console.log(n,'missing',p,x);const body=t.replace(/import type[^;]*;/g,'').replace(/\/\*\*[\s\S]*?\*\//g,'').replace(/^\/\/.*$/gm,'');if(!new RegExp('\\b'+x+'\\b').test(body))console.log(n,'unused',x)}}
for(const x of exp(t))for(const [o,s] of src){if(o!==n&&exp(s).has(x))console.log('dup',n,x,o)}}
// cycles
const reach=(a)=>{const seen=new Set(),q=[a],from={};while(q.length){const c=q.pop();for(const [p] of imports(src.get(c)||''))if(p===a){let r=[c];while(from[r[0]])r.unshift(from[r[0]]);return r}else if(!seen.has(p)){seen.add(p);from[p]=c;q.push(p)}}return null};
for(const n of ['slice-determinations','slice-success-records'])console.log(n,'cycle',reach(n));
