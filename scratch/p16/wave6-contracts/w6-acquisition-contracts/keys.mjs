import fs from 'node:fs';const S=import.meta.dirname;
const cites={};for(const p of ['text','interpretation','acquisition']){cites[p]=new Set([...fs.readFileSync(`${S}/intake-${p}.ts`,'utf8').matchAll(/canon:([0-9a-z]{6,9})/g)].map(m=>m[1]))}
const covered={text:new Set,interpretation:new Set,acquisition:new Set};
const rows=[];for(const f of fs.readdirSync(S+'/under')){const k=f.slice(0,6);const t=fs.readFileSync(S+'/under/'+f,'utf8');const ks=new Set([k,...[...t.matchAll(/^\s*([0-9a-z]{6,9})  +(?:rule|group|definition|design|structure|principle|requirement|package|\w+)\s/gm)].map(m=>m[1])]);
 const title=(new RegExp('^'+k+'\\s+(\\w+) · \\w+\\s+(.*)$','m').exec(t)??[])[2];
 rows.push([k,title?.slice(0,70),ks.size,...['text','interpretation','acquisition'].map(p=>{const h=[...ks].filter(x=>cites[p].has(x));h.forEach(x=>covered[p].add(x));return p[0]+':'+h.length+(h.length&&h.length<4?'('+h.join(',')+')':'')})])}
for(const r of rows)console.log(r.join(' | '));
for(const p in cites)console.log(p,'cites under no key:',[...cites[p]].filter(x=>!covered[p].has(x)).join(' '));
