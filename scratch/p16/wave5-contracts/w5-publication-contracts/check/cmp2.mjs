import fs from 'fs';
const R='/home/user/w5-publication-contracts/docs/engineering/slices/splits/';
function resolve(t){return t}
function items(file){const L=fs.readFileSync(file,'utf8').split('\n');const out=new Map();let c=[],i=0;
 while(i<L.length){const l=L[i];
  if(/^export (declare )?(const|type|function)/.test(l)){const n=l.match(/(?:const|type|function) (\w+)/)[1];const b=[l];let j=i;
    // until line that ends decl: next blank line at depth
    while(j+1<L.length && L[j+1]!=='' && !/^(\/\*\*|\/\/ canon|export )/.test(L[j+1])){j++;b.push(L[j]);}
    if(out.has(n))console.log('DUP',file,n);
    out.set(n,{doc:c.join('\n'),body:b.join('\n')});c=[];i=j+1;continue}
  if(l===''||/^\/\/ ----/.test(l)){c=[]} else c.push(l);
  i++;}
 return out}
const a=items(R+'contracts/slice-public-docket.ts'),b=items(R+'contracts/slice-publication.ts');
const m=items('main.ts'),h=items('held.ts');
const draw=fs.readFileSync(R+'publication.md','utf8');
const src=new Set([...m.keys(),...h.keys()]);
console.log('src',src.size,'main',m.size,'held',h.size,'A',a.size,'B',b.size);
console.log('both',[...a.keys()].filter(k=>b.has(k)));
console.log('missing',[...src].filter(k=>!a.has(k)&&!b.has(k)));
console.log('new A',[...a.keys()].filter(k=>!src.has(k)).join(' '));
console.log('new B',[...b.keys()].filter(k=>!src.has(k)).join(' '));
const [dA,dB]=draw.split('## `slice/publication`: 95 items');
const da=new Set([...dA.split('## `slice/public-docket`: 70 items')[1].matchAll(/`(\w+)`/g)].map(x=>x[1])),db=new Set([...dB.matchAll(/`(\w+)`/g)].map(x=>x[1]));
console.log('drawn A not in A',[...da].filter(k=>!a.has(k)));console.log('drawn B not in B',[...db].filter(k=>!b.has(k)));
const norm=s=>s.replace(/^\s*(\/\/|\/?\*+\/?)/gm,' ').replace(/\*\/|\/\*\*/g,' ').replace(/\s+/g,' ').trim();
const strip=s=>s.split('\n').filter(l=>!/^\s*\/\/ canon:/.test(l)).join('\n');
const can=s=>new Set([...s.matchAll(/canon:(\w+)/g)].map(x=>x[1]));
fs.mkdirSync('old2',{recursive:true});
let o='',n='';
for(const k of src){const neu=a.get(k)??b.get(k);if(!neu)continue;
 const H=h.get(k),M=m.get(k);const N=neu.doc+'\n'+neu.body;
 const f=x=>x?norm(strip(x.doc+'\n'+x.body)).replace(/export declare/,'export').replace(/ = \w+Impl;/,';').replace(/\s|,(?= ?\))/g,''):null;
 const same=(f(H)===f(neu)?'H':'')+(f(M)===f(neu)?'M':'');
 const cs=can(N);const lost=[...new Set([...(H?can(H.doc+H.body):[]),...(M?can(M.doc+M.body):[])])].filter(c=>!cs.has(c));
 if(lost.length)console.log('CANON LOST',k,lost.join(' '));
 if(!same){fs.writeFileSync('old2/changed.txt',(fs.existsSync('old2/changed.txt')?fs.readFileSync('old2/changed.txt','utf8'):'')+k+'\n');
  const w=x=>x===null?'':x.replace(/ /g,'\n');
  fs.writeFileSync('old2/'+k+'.h',w(f(H)??f(M)));fs.writeFileSync('old2/'+k+'.m',w(f(M)??f(H)));fs.writeFileSync('old2/'+k+'.n',w(f(neu)))}
}
