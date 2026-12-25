import fs from 'fs';
const W='/home/user/six-plans-contracts/';
const parse=f=>{const L=fs.readFileSync(f,'utf8').split('\n');const items=new Map();let i=L.findIndex(l=>l.startsWith('// ---- '));let sec='',buf=[];const push=()=>{const t=buf.join('\n');const m=t.match(/^(?:export )?(?:declare )?(?:const|type|function|interface) (\w+)/m);if(m)items.set(m[1],{sec,t});else if(t.trim())console.log('??',f.slice(-20),t.slice(0,100));buf=[]};
for(;i<L.length;i++){const l=L[i];if(l.startsWith('// ---- ')){push();sec=l;continue}
if(l.startsWith('/** ')&&buf.length)push(); else if(/^(export|type|declare)/.test(l)&&buf.some(b=>/^(export|type|declare)/.test(b)))push();buf.push(l)}push();return items};
const norm=t=>{const canon=[...t.matchAll(/^\/\/ canon:.*$/gm)].map(x=>x[0]);const com=(t.match(/\/\*\*[\s\S]*?\*\//)||[''])[0].replace(/\n \*  ?/g,' ').replace(/\n \*\n/g,' ').replace(/\s+/g,' ');const code=t.replace(/^\/\/ canon:.*$/gm,'').replace(/\/\*\*[\s\S]*?\*\//,'').trim();return{canon,com,code}};
const s=parse(W+'packages/slice/plans/contract.ts'),a=parse(W+'docs/engineering/slices/splits/contracts/slice-plans.ts'),b=parse(W+'docs/engineering/slices/splits/contracts/slice-plan-replies.ts');
console.log(s.size,a.size,b.size);
let same=[];
for(const[k,v]of s){const w=k=='readPlan'?'readActionPlan':k;const h=a.get(w)||b.get(w);if(!h){console.log('GONE',k);continue}const x=norm(v.t),y=norm(h.t);if(x.com==y.com&&x.code==y.code&&x.canon.join()==y.canon.join()){same.push(k);continue}
console.log('\n=====',k,a.get(w)?'A':'B');if(x.com!=y.com)console.log('OLD:',x.com,'\nNEW:',y.com);if(x.code!=y.code)console.log('OLDC:',x.code,'\nNEWC:',y.code);const lost=x.canon.filter(c=>!y.canon.includes(c)),add=y.canon.filter(c=>!x.canon.includes(c));if(lost.length)console.log('CANON LOST',lost);if(add.length)console.log('CANON ADD',add)}
console.log('\nSAME',same.join(' '));
for(const[n,m]of[['A',a],['B',b]])console.log('NEW in',n,[...m.keys()].filter(k=>!s.has(k)).join(' '));
