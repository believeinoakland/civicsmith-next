import fs from 'fs';
const P='/home/user/w10-docket-contracts/docs/engineering/slices/splits/contracts/';
function parse(f){const t=fs.readFileSync(f,'utf8');const L=t.split('\n');const m=new Map();let buf=[];let i=0;
 while(i<L.length){const l=L[i];
  const d=l.match(/^(?:export )?(?:declare )?(?:type|const|function|interface) (\w+)/);
  if(d){let body=[l];let j=i;let depth=0;const cnt=s=>{for(const c of s.replace(/=>/g,'').replace(/"[^"]*"/g,''))if('{([<'.includes(c))depth++;else if('})]>'.includes(c))depth--};cnt(l);while(!(L[j].endsWith(';')&&depth<=0)&&j<L.length-1){j++;body.push(L[j]);cnt(L[j]);}
   m.set(d[1],{line:i+1,com:buf.filter(x=>!x.startsWith('// canon')&&!x.startsWith('// ----')).join('\n'),canon:buf.filter(x=>x.startsWith('// canon')).map(x=>x.slice(3)),body:body.join('\n').replace('declare ','').replace(/ = \w+Impl;$/,';')});buf=[];i=j+1;continue;}
  if(l.startsWith('/**')||l.startsWith(' *')||l.startsWith('//'))buf.push(l);else buf=[];
  i++;}
 return m;}
const norm=s=>s.replace(/^\/\*\*|\*\/$/g,'').replace(/^ \* ?/gm,' ').replace(/\*\//,'').replace(/\s+/g,' ').trim();
const src=new Map();for(const f of ['docket.ts','signing.ts'])for(const [k,v] of parse(f)){if(src.has(k))console.log('dup in src',k);src.set(k+(src.has(k)?'#2':''),v)}
const pap=new Map();for(const f of ['slice-docket.ts','slice-docket-inbox.ts','slice-docket-signing.ts'])for(const [k,v] of parse(P+f)){if(pap.has(k))console.log('dup in papers',k,pap.get(k).f,f);v.f=f;pap.set(k+(pap.has(k)?'#2':''),v)}
console.log(src.size,pap.size);
console.log('LOST',[...src.keys()].filter(k=>!pap.has(k)));console.log('NEW',[...pap.keys()].filter(k=>!src.has(k)).map(k=>k+':'+pap.get(k).f));
let out='';
for(const [k,v] of pap){const s=src.get(k);if(!s)continue;const a=norm(s.com),b=norm(v.com);const c1=s.canon.filter(x=>!v.canon.includes(x)),c2=v.canon.filter(x=>!s.canon.includes(x));
 const n=x=>x.replace(/\s+/g,'');if(a!==b||n(s.body)!==n(v.body)||c1.length||c2.length){out+=`\n#### ${k} ${v.f}:${v.line}\n`;c1.forEach(x=>out+='  -C '+x+'\n');c2.forEach(x=>out+='  +C '+x+'\n');
 if(a!==b){fs.writeFileSync('a.tmp',a.split(/(?<=[.:;]) /).join('\n')+'\n');fs.writeFileSync('b.tmp',b.split(/(?<=[.:;]) /).join('\n')+'\n');const {spawnSync}=await import('child_process');out+=spawnSync('diff',['-U0','a.tmp','b.tmp'],{encoding:'utf8'}).stdout.split('\n').slice(2).filter(x=>!x.startsWith('@@')).join('\n')}
 if(n(s.body)!==n(v.body)){fs.writeFileSync('a.tmp',s.body+'\n');fs.writeFileSync('b.tmp',v.body+'\n');const {spawnSync}=await import('child_process');out+='\n BODY\n'+spawnSync('diff',['-U0','a.tmp','b.tmp'],{encoding:'utf8'}).stdout.split('\n').slice(2).filter(x=>!x.startsWith('@@')).join('\n')}}}
fs.writeFileSync('diff.txt',out);
