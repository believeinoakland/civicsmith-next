import fs from 'node:fs';
const P='docs/engineering/slices/splits/contracts/';
function parse(f){const L=fs.readFileSync(f,'utf8').split('\n');const items=new Map();let com=[],i=0;const imports=[];
 while(i<L.length){const l=L[i];
  if(/^(\/\*\*| \*|\s+\*|\/\/ canon)/.test(l)&&!/^import/.test(l)){com.push(l);i++;continue}
  const m=l.match(/^(?:export )?(?:declare const|type|declare function) (\w+)/);
  if(m){const s=[l];let j=i;const done=()=>{const t=s.join('\n');let d=0;const c=t.replace(/"[^"]*"/g,'').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,'').replace(/=>/g,'');for(const ch of c){if('({[<'.includes(ch))d++;if(')}]>'.includes(ch))d--}return d===0&&/;\s*$/.test(t)};while(!done()){j++;s.push(L[j])}
   const doc=com.join('\n');items.set(m[1],{prose:doc.split('\n').filter(x=>!x.startsWith('// canon')).join(' ').replace(/\/\*\*|\*\/|^\s*\*|\s\*\s/g,' ').replace(/\s+/g,' ').trim(),canon:com.filter(x=>x.startsWith('// canon')),sig:s.join('\n').replace(/\s+/g,' '),exp:l.startsWith('export')});com=[];i=j+1;continue}
  if(l.trim()==='' )com=com.length?com:[]; else com=[]; i++}
 return items}
const src=parse('packages/slice/action/contract.ts');
const ps=['slice-action','slice-action-keeping','slice-litigation-holds','slice-action-dates'].map(n=>[n,parse(P+n+'.ts')]);
console.log('src',src.size,ps.map(([n,p])=>n+':'+p.size).join(' '));
const draw=fs.readFileSync('docs/engineering/slices/splits/action.md','utf8');
for(const [k,v] of src){const w=ps.filter(([,p])=>p.has(k)).map(([n])=>n);if(w.length!==1){console.log('##',k,'in',w.join(',')||'NONE');if(!w.length)continue}
 for(const n of w){const q=ps.find(([m])=>m===n)[1].get(k);const o=[];if(q.prose!==v.prose)o.push('prose');if(q.sig!==v.sig)o.push('sig');const lost=v.canon.filter(c=>!q.canon.includes(c)),add=q.canon.filter(c=>!v.canon.includes(c));if(lost.length)o.push('LOSTCANON '+lost.join(' | '));if(add.length)o.push('add '+add.join(' | '));if(v.exp!==q.exp)o.push('export');if(o.length)console.log(k,'['+n+']',o.join('; '))}}
console.log('--- new');for(const [n,p] of ps)console.log(n,[...p.keys()].filter(k=>!src.has(k)).join(' '));
for(const [n,p] of ps)for(const [k,v] of p)if(!v.prose)console.log('nodoc',n,k);
