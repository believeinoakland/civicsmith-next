import fs from 'fs';import path from 'path';
const R='/home/user/w10-docket-contracts/',P=R+'docs/engineering/slices/splits/contracts/';
const src=n=>{const o=[];const p=P+n.replace('/','-')+'.ts';if(fs.existsSync(p))o.push(['paper',fs.readFileSync(p,'utf8')]);const c=R+'packages/'+n+'/contract.ts';if(fs.existsSync(c))o.push(['main',fs.readFileSync(c,'utf8')]);return o};
const has=(t,x)=>new RegExp(`export (declare )?(type|const|function|interface|class) ${x}\\b|export (type )?\\{[^}]*\\b${x}\\b`).test(t);
for(const f of ['slice-docket.ts','slice-docket-inbox.ts','slice-docket-signing.ts']){const t=fs.readFileSync(P+f,'utf8');console.log('==',f,Buffer.byteLength(t));
 for(const m of t.matchAll(/import type \{([^}]*)\} from "@civicsmith\/(\w+)-([\w-]+)"/g)){const n=m[2]+'/'+m[3];const s=src(n);for(const x of m[1].split(',').map(x=>x.trim()).filter(Boolean)){const r=s.map(([k,c])=>k+':'+has(c,x)).join(' ');if(!r.includes('true')||r.includes('false'))console.log(' import',n,x,r||'NOPKG');
  const uses=(t.slice(m.index+m[0].length).match(new RegExp(`\\b${x}\\b`,'g'))||[]).length;if(uses<1)console.log(' UNUSED',x)}}
 const flat=t.replace(/\n(\/\/| \*) ? ?/g,' ').replace(/\s+/g,' ');
 const seen=new Set();
 for(const m of flat.matchAll(/`(\w+)`(?:,? (?:and|or) `(\w+)`)?(?:\)|) of `((?:slice|intake|kernel|found|substrate)\/[\w-]+)`/g))for(const x of [m[1],m[2]].filter(Boolean)){const k=x+' of '+m[3];if(seen.has(k))continue;seen.add(k);const s=src(m[3]);const r=s.map(([q,c])=>q+':'+(has(c,x)||(new RegExp(`\\b${x}\\b`).test(c)?'mention':false))).join(' ');console.log('  ref',k,r)}
 for(const m of flat.matchAll(/`((?:slice|intake|kernel|found|substrate)\/[\w-]+)`'s? `(\w+)`/g)){const k=m[2]+' of '+m[1];if(seen.has(k))continue;seen.add(k);const s=src(m[1]);console.log('  ref',k,s.map(([q,c])=>q+':'+has(c,m[2])).join(' '))}
}
