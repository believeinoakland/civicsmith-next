import fs from 'fs';import {execSync} from 'child_process';
const C='docs/engineering/slices/splits/contracts/';const P=JSON.parse('{}');
for(const f of fs.readdirSync('packages')){try{for(const g of fs.readdirSync('packages/'+f))if(fs.existsSync(`packages/${f}/${g}/contract.ts`))P[`${f}-${g}`]=`packages/${f}/${g}/contract.ts`}catch{}}
const ex=t=>new Set([...t.matchAll(/^export (?:declare )?(?:const|type|function|class) (\w+)/gm)].map(m=>m[1]));
for(const f of ['intake-inbox','intake-sources','intake-source-parts']){const t=fs.readFileSync(C+f+'.ts','utf8');const body=t.replace(/^import[\s\S]*?;$/gm,'');console.log('==',f,Buffer.byteLength(t));
 for(const m of t.matchAll(/^import type \{([\s\S]*?)\} from "@civicsmith\/([\w-]+)";/gm)){const p=m[2];const paper=fs.existsSync(C+p+'.ts')?ex(fs.readFileSync(C+p+'.ts','utf8')):null;const pk=P[p]?ex(fs.readFileSync(P[p],'utf8')):null;
  for(const n of m[1].split(',').map(x=>x.trim()).filter(Boolean)){const u=new RegExp('\\b'+n+'\\b').test(body.replace(/\/\*\*[\s\S]*?\*\/|\/\/.*$/gm,''));console.log(p,n,'paper:'+(paper?paper.has(n):'-'),'pkg:'+(pk?pk.has(n):'-'),u?'':'UNUSED')}}
 // backticked refs
 const own=ex(t);const refs=[...new Set([...t.matchAll(/`([A-Za-z_][\w]*)(?:\.\w+)?` of\s*(?:\/\/|\*)?\s*`(\w+\/[\w-]+)`/g)].map(m=>m[1]+' @ '+m[2]))];
 for(const r of refs){const[n,p0]=r.split(' @ ');const p=p0.replace('/','-');const a=fs.existsSync(C+p+'.ts')&&ex(fs.readFileSync(C+p+'.ts','utf8')).has(n);const b=P[p]&&ex(fs.readFileSync(P[p],'utf8')).has(n);if(!a&&!b)console.log('REF?',r)}
 const flat=t.replace(/\n\s*(\*|\/\/)\s*/g,' ');
 for(const m of flat.matchAll(/`([a-z][A-Za-z]+|[A-Z][A-Za-z_]+)`(?! of `)/g)){if(!own.has(m[1])&&!new RegExp('readonly '+m[1]+'\\b').test(t)&&/[A-Z]/.test(m[1]))console.log('BARE',m[1], flat.slice(m.index-40,m.index+50).replace(/\n/g,' '))}
}
