import fs from 'fs';import {execFileSync} from 'child_process';
const R='/home/user/w9-contradiction-contracts/';
function parse(f){const L=fs.readFileSync(f,'utf8').split('\n');const m=new Map();let sec='';let i=0;let com=[];
 while(i<L.length){const l=L[i];
  if(/^\/\/ ---- /.test(l)){sec=l;com=[];i++;continue}
  if(l===''){com=[];i++;continue}
  if(/^(\/\/|\/\*\*| \*)/.test(l)){com.push(l);i++;continue}
  const x=l.match(/^(?:export )?(?:declare )?(const|type) (\w+)/);
  if(x&&!/^import/.test(l)){const b=[l];i++;let dep=0;const cnt=s=>{for(const c of s.replace(/=>/g,'').replace(/"[^"]*"/g,'')){if('({[<'.includes(c))dep++;if(')}]>'.includes(c))dep--}};cnt(l);
   while(!(dep===0&&b.at(-1).endsWith(';'))){b.push(L[i]);cnt(L[i]);i++;if(b.length>200)throw x[2]}
   if(m.has(x[2]))console.log('DUP',x[2]);m.set(x[2],{sec,com:com.join('\n'),b:b.join('\n'),exp:/^export/.test(l)});com=[];continue}
  com=[];i++}
 return m}
const src=parse(R+'packages/slice/contradiction/contract.ts');
const d=R+'docs/engineering/slices/splits/contracts/';
const lo=parse(d+'slice-contradiction.ts'),up=parse(d+'slice-contradiction-acts.ts');
const draw=fs.readFileSync(R+'docs/engineering/slices/splits/contradiction.md','utf8').split('## Full assignment')[1];
const [dl,du]=draw.split('### `slice/contradiction-acts`').map(s=>new Set([...s.matchAll(/`(\w+)` \d+/g)].map(x=>x[1])));
console.log('src',src.size,'lo',lo.size,'up',up.size,'draw',dl.size,du.size);
const w=(a,b)=>{fs.writeFileSync('/tmp/claude-0/a.txt',a+'\n');fs.writeFileSync('/tmp/claude-0/b.txt',b+'\n');try{execFileSync('git',['diff','--no-index','--word-diff=plain','-U0','/tmp/claude-0/a.txt','/tmp/claude-0/b.txt']);return ''}catch(e){return e.stdout.toString().split('\n').slice(4).join('\n')}};
for(const [n,s] of src){const inl=lo.has(n),inu=up.has(n);if(inl===inu)console.log('##PLACE',n,inl,inu);
 if(!dl.has(n)&&!du.has(n))console.log('##NOT IN DRAWING',n);
 if(dl.has(n)&&!inl||du.has(n)&&!inu)console.log('##MOVED against drawing',n,inl?'lower':'upper');
 for(const p of [lo.get(n),up.get(n)])if(p){if(p.exp!==s.exp)console.log('##EXP',n,s.exp,p.exp);
  const norm=x=>x.replace(/^export const (\w+)(:[^]*?) = (\w+Impl);$/,'export declare const $1$2;');
  if(norm(s.b)!==p.b||s.com!==p.com)console.log('==== ',n,'\n',w(s.com+'\n'+norm(s.b),p.com+'\n'+p.b));}}
for(const n of dl)if(!src.has(n))console.log('##gone',n);for(const n of du)if(!src.has(n))console.log('##gone',n);
for(const [k,m] of [['lo',lo],['up',up]])console.log('NEW',k,[...m.keys()].filter(n=>!src.has(n)).join(' '));
