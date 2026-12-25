import fs from 'fs';
const R='/home/user/w8-inquiry-contracts/';
const P=R+'docs/engineering/slices/splits/contracts/slice-';
const items=f=>{const L=fs.readFileSync(f,'utf8').split('\n');const m=new Map();let buf=[],cur=null;
 for(let i=0;i<L.length;i++){const l=L[i];
  const d=/^(?:export )?(?:declare )?(?:type|const|function) (\w+)/.exec(l);
  if(cur){m.get(cur).push(l); if(/^(\}|\)|>).*;$/.test(l)||(/;$/.test(l)&&!/^ {4,}/.test(l)&&!/^  (readonly|\|) .*;$/.test(l)&&!/^  \}/.test(l)&&/^\S|^  /.test(l)&&bal(m.get(cur))))cur=null;continue}
  if(d){cur=d[1];m.set(cur,[...buf,l]);buf=[];if(/;$/.test(l)&&bal(m.get(cur)))cur=null;continue}
  if(/^\/\*\*|^ \*|^\/\/ canon:|^  \*/.test(l))buf.push(l);else buf=[];
 }return m};
const bal=a=>{const s=a.filter(x=>!/^\s*(\/\/|\/\*|\*)/.test(x)).join('\n').replace(/=>/g,'');let n=0;for(const c of s){if('({['.includes(c))n++;if(')}]'.includes(c))n--}return n===0};
const norm=a=>a.join('\n').replace(/export declare const/g,'export const').replace(/\n \*\s+/g,' ').replace(/\s+/g,' ').trim();
const src=items(R+'packages/slice/inquiry/contract.ts');
const pp={};for(const n of ['question-keeping','inquiry','question-reading','citing'])pp[n]=items(P+n+'.ts');
console.log('src',src.size,Object.entries(pp).map(([k,v])=>k+' '+v.size).join(', '));
const changed=[];
for(const [k,v] of src){const h=Object.keys(pp).filter(n=>pp[n].has(k));if(h.length!==1)console.log('HOMES',k,h);
 for(const h1 of h){if(norm(v)!==norm(pp[h1].get(k)))changed.push([k,h1])}}
console.log('new:');for(const n in pp)console.log(n,[...pp[n].keys()].filter(k=>!src.has(k)).join(' '));
console.log('changed',changed.length);
let out='';for(const [k,h] of changed){fs.writeFileSync('/tmp/a.txt',src.get(k).join('\n')+'\n');fs.writeFileSync('/tmp/b.txt',pp[h].get(k).join('\n')+'\n');
 const {spawnSync}=await import('child_process');out+=`\n##### ${k} -> ${h}\n`+spawnSync('git',['diff','--no-index','--word-diff=plain','-U0','/tmp/a.txt','/tmp/b.txt'],{encoding:'utf8'}).stdout.split('\n').slice(4).join('\n')}
fs.writeFileSync(process.argv[2],out);
