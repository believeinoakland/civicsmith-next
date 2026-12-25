// prints items of papers / contracts with comments: node item.mjs [-h] name...
import fs from 'node:fs';import path from 'node:path';
const R='/home/user/six-determinations-contracts';
export function parse(txt){const L=txt.split('\n');const out=[];let i=0;const re=/^(?:export\s+(?:declare\s+)?)?(?:declare\s+)?(const|type|interface|function|class)\s+([A-Za-z0-9_$]+)/;
 while(i<L.length){const m=re.exec(L[i]);if(m&&!L[i].startsWith(' ')){let s=i;while(s>0&&/^(\/\*\*| \*|\/\/ canon:)/.test(L[s-1]))s--;let d=0,e=i;for(;;){for(const c of L[e].replace(/"(?:[^"\\]|\\.)*"/g,'').replace(/=>/g,'').replace(/\/\/.*$/,'')){if('({[<'.includes(c))d++;if(')}]>'.includes(c))d--;}if(d<=0&&L[e].trimEnd().endsWith(';'))break;e++;if(e>=L.length)break;}
 out.push({name:m[2],exported:L[i].startsWith('export'),start:s,decl:i,end:e,text:L.slice(s,e+1).join('\n'),body:L.slice(i,e+1).join('\n')});i=e+1;}else i++;}return out;}
export function all(){const m=[];for(const t of ['found','kernel','substrate','intake','slice','edge','app','ui','tool']){const p=`${R}/packages/${t}`;if(!fs.existsSync(p))continue;for(const d of fs.readdirSync(p)){const f=`${p}/${d}/contract.ts`;if(fs.existsSync(f))m.push({pkg:`${t}/${d}`,file:f,paper:false});}}
 const P=`${R}/docs/engineering/slices/splits/contracts`;for(const f of fs.readdirSync(P))if(f.endsWith('.ts')){const pkg=f.replace('.ts','').replace('-','/');m.push({pkg,file:`${P}/${f}`,paper:true});}return m;}
if(process.argv[1].endsWith('item.mjs')){const a=process.argv.slice(2);const heads=a[0]==='-w';if(heads)a.shift();
 const A=all();for(const q of a){let [pk,n]=q.includes(':')?q.split(':'):[null,q];for(const x of A){if(pk&&x.pkg!==pk)continue;const it=parse(fs.readFileSync(x.file,'utf8')).filter(y=>y.name===n&&y.exported);for(const y of it){console.log(`### ${x.pkg}${x.paper?' [PAPER]':''} ${n}`);if(!heads)console.log(y.text);}
 if(heads){const t=fs.readFileSync(x.file,'utf8');if(!it.length&&new RegExp(`export (type )?\\{[^}]*\\b${n}\\b[^}]*\\}`).test(t))console.log(`    passes on: ${x.pkg}${x.paper?' [PAPER]':''} ${n}`);}}}}
