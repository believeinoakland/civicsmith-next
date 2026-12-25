import fs from 'fs';import {execSync} from 'child_process';
const R='/home/user/w9-registers-contracts/';
const src=execSync('git -C '+R+' show origin/main:packages/slice/registers/contract.ts',{maxBuffer:1e8}).toString();
const P='docs/engineering/slices/splits/contracts/';
const papers=['found-register-files','slice-registers','slice-register-imports'];
function items(t){ // split into chunks: leading comments + decl
 const L=t.split('\n');const out=new Map();let sec='';let buf=[];let i=0;const head=[];
 while(i<L.length){const l=L[i];
  if(/^\/\/ ----/.test(l)){sec=l;buf=[];i++;continue}
  if(/^(\/\/|\/\*\*| \*)/.test(l)){buf.push(l);i++;continue}
  if(l===''){if(buf.length)head.push(buf.join('\n'));buf=[];i++;continue}
  if(/^(export|import|declare|const|type)/.test(l)){let d=[l];
   while(!/;\s*(\/\/.*)?$/.test(d[d.length-1])||(i+1<L.length&&L[i+1]!==''&&!/^(export|import|\/\/|\/\*\*)/.test(L[i+1]))){i++;if(i>=L.length)break;d.push(L[i])}
   i++;const m=d[0].match(/export (?:declare )?(?:type|const|function|interface|abstract class|class) (\w+)/);
   const k=m?m[1]:d.join(' ');out.set((m&&d[0].includes('export type')&&!0?k:k),(out.has(k)?out.get(k)+'\n@@':'')+[sec.replace(/^/,'S:')+'',...buf,...d].join('\n'));buf=[];continue}
  buf.push(l);i++}
 return out}
const S=items(src);const where=new Map();
const all=papers.map(p=>{const t=fs.readFileSync(R+P+p+'.ts','utf8');const m=items(t);for(const k of m.keys()){if(/^import/.test(k))continue;where.set(k,[...(where.get(k)||[]),p])}return m});
console.log('source items',[...S.keys()].filter(k=>!/^import/.test(k)).length, all.map(m=>[...m.keys()].filter(k=>!/^import/.test(k)).length));
const strip=x=>x.split('\n').slice(1).join('\n');
const norm=x=>N0(x).replace(/ = implementation\.\w+;$|(?<=[>\w\])}"])\s*=\s*[\w.]+;$/,';')
const N0=x=>strip(x).replace(/\n ?\*? */g,' ').replace(/\s+/g,' ').replace('export declare const','export const');
let o='';
for(const k of S.keys()){if(/^import/.test(k))continue;const w=where.get(k);if(!w){console.log('MISSING',k);continue}if(w.length>1)console.log('DOUBLE',k,w);
 const n=all[papers.indexOf(w[0])].get(k);if(norm(n)!==norm(S.get(k))){fs.writeFileSync('a',strip(S.get(k))+'\n');fs.writeFileSync('b',strip(n)+'\n');let d='';try{execSync('git diff --no-index -U1 --word-diff=plain a b')}catch(e){d=e.stdout.toString().split('\n').slice(4).join('\n')}o+='#### '+k+' '+w+'\n'+d+'\n'}}
fs.writeFileSync('changed.txt',o);
let nw='';papers.forEach((p,i)=>{for(const k of all[i].keys())if(!S.has(k)&&!/^import/.test(k))nw+='NEW '+p+' '+k.slice(0,150)+'\n'});console.log(nw);
