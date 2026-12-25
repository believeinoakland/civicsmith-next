import fs from 'fs';const P='/home/user/w10-docket-contracts/docs/engineering/slices/splits/contracts/';
const can=fs.readFileSync(process.argv[2],'utf8');const T=new Map([...can.matchAll(/^([a-z0-9]{6})  \w+ · \w+   (.*)$/gm)].map(m=>[m[1],m[2]]));
for(const f of ['slice-docket.ts','slice-docket-inbox.ts','slice-docket-signing.ts']){const t=fs.readFileSync(P+f,'utf8');const flat=t.replace(/\n(\/\/| \*) ? ?/g,' ').replace(/\s+/g,' ');
const heads=[...t.matchAll(/^\/\/ Rule: ([^.]+)\./gm)].map(m=>m[1]);const refs=new Set([...flat.matchAll(/\(rule: ([^)]+)\)/g)].map(m=>m[1]));console.log(f,'heads',heads,'missing',[...refs].filter(r=>!heads.includes(r)),'unused',heads.filter(h=>!refs.has(h)));
for(const m of t.matchAll(/canon:(\w+) — (.*)$/gm))if(T.get(m[1])!==m[2])console.log('TITLE',m[1],m[2],'|',T.get(m[1]));
const L=t.split('\n');L.forEach((l,i)=>{if(/^(export )?(declare )?(type|const) /.test(l.replace('export declare','export'))&&!/^( \*\/|\/\/ canon|\/\*\*.*\*\/| \*.*\*\/)/.test(L[i-1]))console.log('NOCOMMENT',f,i+1,l)});
// names in backticks not declared nor imported anywhere
const names=new Set([...t.matchAll(/(?:type|const) (\w+)/g)].map(m=>m[1]));const imp=new Set([...t.matchAll(/^  (\w+),$/gm)].map(m=>m[1]));
const bt=new Set([...flat.matchAll(/`([a-zA-Z_]+)`(?! of `)(?!'s)/g)].map(m=>m[1]));console.log('LOOSE',[...bt].filter(b=>!names.has(b)&&!t.includes('  '+b+',')&&!new RegExp('readonly '+b+'\\b|"'+b+'"|import type \\{[^}]*\\b'+b+'\\b').test(t)));}
