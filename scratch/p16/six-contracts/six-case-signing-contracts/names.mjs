import {all,parse} from './item.mjs';import fs from 'node:fs';
const S='/tmp/claude-0/s/952222146101/scratchpad/six-contracts/six-case-signing-contracts/';
const a=parse(fs.readFileSync(S+'source.ts','utf8')),b=parse(fs.readFileSync(S+'paper.ts','utf8'));
const n=x=>x.replace(/\s+/g,' ').replace(/ \* /g,' ');
const A=new Map(a.filter(x=>x.exported).map(x=>[x.name,n(x.text)])),B=new Map(b.filter(x=>x.exported).map(x=>[x.name,n(x.text)]));
console.log('source',A.size,'paper',B.size);
console.log('same',[...A].filter(([k,v])=>B.get(k)===v).map(x=>x[0]).join(', '));
console.log('changed',[...A].filter(([k,v])=>B.has(k)&&B.get(k)!==v).map(x=>x[0]).join(', '));
console.log('gone',[...A.keys()].filter(k=>!B.has(k)).join(', '));
console.log('new',[...B.keys()].filter(k=>!A.has(k)).join(', '));
const papers=new Set(all().filter(x=>x.paper).map(x=>x.pkg));
for(const x of all()){if(x.pkg==='slice/case-signing')continue;if(!x.paper&&papers.has(x.pkg))continue;for(const y of parse(fs.readFileSync(x.file,'utf8')))if(y.exported&&B.has(y.name)&&!['RegistrationRefused','PositionMalformed','SlotFilled'].includes(y.name))console.log('CLASH',y.name,x.pkg,x.paper?'paper':'');}
// imports exist
const src=fs.readFileSync(S+'paper.ts','utf8');for(const m of src.matchAll(/import type \{([^}]*)\} from "@civicsmith\/([a-z]+)-([a-z-]+)"/g)){for(const i of m[1].split(',').map(s=>s.trim()).filter(Boolean)){const used=(src.match(new RegExp('\\b'+i+'\\b','g'))||[]).length;if(used<2)console.log('UNUSED',i);}}
