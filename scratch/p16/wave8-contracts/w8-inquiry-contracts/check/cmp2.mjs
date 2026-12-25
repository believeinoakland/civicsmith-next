import fs from 'fs';import {spawnSync} from 'child_process';
const R='/home/user/w8-inquiry-contracts/';const P=R+'docs/engineering/slices/splits/contracts/slice-';
const items=f=>{const T=fs.readFileSync(f,'utf8').split('\n');const m=new Map();
 const starts=[];T.forEach((l,i)=>{const d=/^(?:export )?(?:declare )?(?:type|const) (\w+)/.exec(l);if(d&&!/^import/.test(l))starts.push([d[1],i])});
 for(const [n,i] of starts){let a=i;while(a>0&&/^( \*|\/\*\*|\/\/ canon:)/.test(T[a-1]))a--;let b=i;let n0=0;for(;b<T.length;b++){const s=T[b].replace(/\/\*\*.*\*\/|\/\/.*$/,'').replace(/=>/g,'');if(/^\s*(\*|\/\*)/.test(T[b]))continue;for(const c of s){if('({[<'.includes(c))n0++;if(')}]>'.includes(c))n0--}if(n0===0&&/;\s*$/.test(s))break}
 m.set(n,T.slice(a,b+1))}return m};
const norm=a=>{let com='',canon=[],code='';for(const l of a){if(/^\/\/ canon/.test(l))canon.push(l);else if(/^\s*(\/\*\*|\*)/.test(l))com+=' '+l.replace(/^\s*(\/\*\*|\*(?!\/))/,'').replace(/\*\/$/,'');else code+=' '+l}
 code=code.replace(/export declare const/,'export const').replace(/ = \w+Impl;$/,';');
 const w=s=>s.replace(/\s+/g,' ').trim();return w(com).split(' ').join('\n')+'\n---\n'+canon.join('\n')+'\n---\n'+w(code).split(' ').join('\n')+'\n'};
const src=items(R+'packages/slice/inquiry/contract.ts');const pp={};for(const n of ['question-keeping','inquiry','question-reading','citing'])pp[n]=items(P+n+'.ts');
console.log(src.size,Object.values(pp).map(x=>x.size));let out='',c=0;
for(const [k,v] of src){const h=Object.keys(pp).filter(n=>pp[n].has(k));if(h.length!==1)console.log('HOMES',k,h);
 for(const h1 of h){const a=norm(v),b=norm(pp[h1].get(k));if(a!==b){c++;fs.writeFileSync('/tmp/a.txt',a);fs.writeFileSync('/tmp/b.txt',b);
 const d=spawnSync('diff',['-U4','/tmp/a.txt','/tmp/b.txt'],{encoding:'utf8'}).stdout.split('\n').slice(2);
 // merge
 let s='',mode=' ';for(const l of d){if(/^@@/.test(l)){s+=(mode!==' '?(mode==='-'?'-]':'+}'):'')+'\n   … ';mode=' ';continue}if(!l)continue;const m=l[0]=='\\'?' ':l[0];if(m!==mode){if(mode==='-')s+='-]';if(mode==='+')s+='+}';if(m==='-')s+=' [-';if(m==='+')s+=' {+';mode=m}s+=(/^.\/\/ canon/.test(l)?'\n':' ')+l.slice(1)}
 out+=`\n## ${k} -> ${h1}${s}${mode==='-'?'-]':mode==='+'?'+}':''}\n`}}}
console.log('changed',c);fs.writeFileSync('changed2.txt',out);
