import {readFileSync,writeFileSync} from 'fs';import {execSync} from 'child_process';
const R='/home/user/w11-understanding-contracts/';
const D=R+'docs/engineering/slices/splits/contracts/';
function parse(t){const L=t.split('\n');const items=[];let buf=[],sec='head';let i=0;
 for(;i<L.length;i++){const l=L[i];
  if(/^\/\/ ---- /.test(l)){sec=l;buf=[];continue}
  const m=/^(?:export )?(?:declare )?(?:const|type|interface|function) (\w+)/.exec(l);
  if(m){let start=i;let depth=0;let body=[];let inC=false;
   for(;i<L.length;i++){body.push(L[i]);
     // end when next line blank or new top-level comment/decl
     const n=L[i+1];if(n===undefined||n===''||/^(\/\*\*|\/\/|export |type |declare )/.test(n)){break}}
   items.push({n:m[1],exp:/^export/.test(l),sec,doc:buf.join('\n').trim(),body:body.join('\n')});buf=[];continue}
  if(l===''){ if(buf.length&&buf.every(x=>x.startsWith('// ')&&!x.startsWith('// canon'))){items.push({n:'§note '+sec,exp:false,sec,doc:buf.join('\n'),body:''});buf=[]} continue}
  buf.push(l)}
 return items}
const src=parse(execSync('git show origin/main:packages/slice/understanding/contract.ts',{cwd:R,maxBuffer:1e8}).toString());
const P={};for(const p of['understanding','reevaluation','aspirations'])P[p]=parse(readFileSync(D+'slice-'+p+'.ts','utf8'));
console.log('src exports',src.filter(x=>x.exp).length);
const same=[],ch=[],missing=[];let out='';
for(const s of src){const hits=[];for(const p in P)for(const x of P[p])if(x.n===s.n&&(s.n.startsWith('§')?x.doc===s.doc:true))hits.push([p,x]);
 if(!hits.length){missing.push(s.n);out+=`\n##### MISSING ${s.n} (${s.sec})\n${s.doc}\n${s.body}\n`;continue}
 for(const[p,x]of hits){if(x.doc===s.doc&&x.body===s.body){same.push(p+':'+s.n);continue}
  ch.push(p+':'+s.n);writeFileSync('a.txt',s.doc+'\n'+s.body+'\n');writeFileSync('b.txt',x.doc+'\n'+x.body+'\n');
  let d='';try{execSync('diff -U1 a.txt b.txt')}catch(e){d=e.stdout.toString().split('\n').slice(2).join('\n')}
  out+=`\n##### ${p}:${s.n}\n${d}`}}
const names=new Set(src.map(x=>x.n));
for(const p in P){const e=P[p].filter(x=>x.exp);console.log(p,'exports',e.length,'new',e.filter(x=>!names.has(x.n)).map(x=>x.n).join(' '));
 const s=new Set();for(const x of e){if(s.has(x.n))console.log('DUP in',p,x.n);s.add(x.n)}}
console.log('same',same.length,'changed',ch.length,'missing',missing.join(' '));
const cnt={};for(const p in P)for(const x of P[p])if(x.exp)(cnt[x.n]??=[]).push(p);for(const n in cnt)if(cnt[n].length>1)console.log('TWICE',n,cnt[n].join());
writeFileSync('diff.txt',out);
