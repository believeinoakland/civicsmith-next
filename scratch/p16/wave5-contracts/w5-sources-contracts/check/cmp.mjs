import fs from 'fs';
const W='/home/user/w5-sources-contracts/docs/engineering/slices/splits/';
function parse(f){const L=fs.readFileSync(f,'utf8').split('\n');const items={};let head=[];let buf=[];let i=0;let inDoc=false;
 // skip imports
 let start=L.findIndex(l=>/^\/\/ ---- /.test(l)); head=L.slice(0,start);
 for(i=start;i<L.length;i++){const l=L[i];
  if(/^\/\/ ---- /.test(l)){buf=[];continue}
  const m=l.match(/^export (?:declare )?(?:const|type|function) (\w+)/);
  if(m){let j=i;const b=[l];while(j+1<L.length&&L[j+1]!==''&&!/^(\/\*\*|\/\/ canon|export )/.test(L[j+1])){j++;b.push(L[j])}
   items[m[1]]={doc:buf.filter(x=>!/^\/\/ canon/.test(x)).map(x=>x.replace(/^\s*(\/\*\*|\*\/|\*)?/,'').replace(/\*\/$/,'').trim()).join(' ').replace(/\s+/g,' ').trim(),canon:buf.filter(x=>/^\/\/ canon/.test(x)),body:b.join('\n'),raw:buf.join('\n').length+b.join('\n').length+3};buf=[];i=j;continue}
  if(l!=='')buf.push(l)}
 return {head,items}}
const s=parse('source.ts'),a=parse(W+'contracts/intake-inbox.ts'),b=parse(W+'contracts/intake-sources.ts'),p=parse(W+'contracts/intake-source-parts.ts');
const draw=fs.readFileSync(W+'sources.md','utf8');const [d1,d2]=draw.split('### `intake/inbox` (71')[1].split('### `intake/sources` (75');
const g=t=>[...t.matchAll(/- \*\*.*?\*\* \(\d+\): (.*)/g)].flatMap(m=>m[1].split(',').map(x=>x.trim()));
const A=g(d1),B=g(d2);console.log('source',Object.keys(s.items).length,'inbox',Object.keys(a.items).length,'src',Object.keys(b.items).length,'parts',Object.keys(p.items).length, A.length,B.length);
for(const n of Object.keys(s.items)){const w=[a.items[n]&&'I',b.items[n]&&'S',p.items[n]&&'P'].filter(Boolean).join('');const dr=A.includes(n)?'I':B.includes(n)?'S':'?';if(w!==dr)console.log('place',n,w,dr)}
for(const[k,x]of[['I',a],['S',b]])console.log('new in',k,Object.keys(x.items).filter(n=>!s.items[n]).join(', '));
import {execFileSync} from 'child_process';
let out='';
for(const n of Object.keys(s.items)){const o=s.items[n],w=a.items[n]||b.items[n];if(!w){out+='LOST '+n+'\n';continue}
 const d=[];if(o.doc!==w.doc){fs.writeFileSync('x1',o.doc.split(' ').join('\n')+'\n');fs.writeFileSync('x2',w.doc.split(' ').join('\n')+'\n');let r;try{execFileSync('git',['diff','--no-index','--word-diff=plain','--word-diff-regex=[^ ]+','-U4','x1','x2'])}catch(e){r=e.stdout.toString()}d.push('DOC '+r.split('\n').filter(l=>!/^(diff|index|---|\+\+\+)/.test(l)).join(' '))}
 if(o.canon.join()!==w.canon.join())d.push('CANON -'+o.canon.filter(c=>!w.canon.includes(c)).join('|')+' +'+w.canon.filter(c=>!o.canon.includes(c)).join('|'));
 if(o.body!==w.body)d.push('BODY\n'+o.body+'\n=>\n'+w.body);
 if(d.length)out+='## '+n+'\n'+d.join('\n')+'\n'}
fs.writeFileSync('diff.txt',out);fs.writeFileSync('head.txt',s.head.join('\n'));
