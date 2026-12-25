import {all,parse} from './item.mjs';import fs from 'node:fs';
const S='./';const n=x=>x.replace(/\n \* +/g,' ').replace(/\n \*\n/g,' ').replace(/\s+/g,' ').replace(/([({[|]) /g,'$1').replace(/ ([)}\]|])/g,'$1').replace(/,([)}\]>])/g,'$1');
const ex=f=>parse(fs.readFileSync(f,'utf8')).filter(x=>x.exported||x.name==='ActRefused');
const A=ex(S+'source.ts');const P={filings:ex(S+'slice-filings.ts'),packets:ex(S+'slice-counsel-packets.ts')};
console.log('source',A.length);const used=new Set();
for(const [k,B] of Object.entries(P)){const M=new Map(B.map(x=>[x.name,x]));const st={same:[],changed:[],new:[]};for(const b of B){const a=A.find(x=>x.name===b.name);if(!a)st.new.push(b.name);else{used.add(b.name);(n(a.text)===n(b.text)?st.same:st.changed).push(b.name);}}
console.log('##',k,B.length);for(const s in st)console.log(s,st[s].length,st[s].join(' '));}
console.log('gone',A.filter(x=>!used.has(x.name)).map(x=>x.name).join(' '));
const every=all();const papers=new Set(every.filter(x=>x.paper).map(x=>x.pkg));
const wire=s=>s.replace(/([A-Z])/g,'_$1').toLowerCase();
for(const x of every){if(['slice/filings','slice/counsel-packets'].includes(x.pkg))continue;if(!x.paper&&papers.has(x.pkg))continue;for(const y of parse(fs.readFileSync(x.file,'utf8')))if(y.exported)for(const [k,B] of Object.entries(P))for(const b of B)if(b.name===y.name)console.log('CLASH',k,y.name,x.pkg,/: Op</.test(b.body)?'OP':'');}
for(const b of P.filings)for(const c of P.packets)if(b.name===c.name)console.log('BOTH',b.name);
// codes
const codes={};for(const [k,B] of Object.entries(P))for(const b of B){const m=/^export type \w+ = "([a-z_]+)";$/.exec(b.body.trim());if(m)codes[m[1]]=k+':'+b.name;}
for(const x of every){if(['slice/filings','slice/counsel-packets'].includes(x.pkg))continue;for(const y of parse(fs.readFileSync(x.file,'utf8'))){const m=/^export (?:declare )?type \w+ = "([a-z_]+)";$/.exec(y.body.trim());if(m&&codes[m[1]])console.log('CODE',m[1],codes[m[1]],x.pkg,y.name);}}
