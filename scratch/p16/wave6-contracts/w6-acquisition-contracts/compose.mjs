import fs from 'node:fs';import {execFileSync} from 'node:child_process';
import {parse,assignment} from './parse.mjs';import {edits} from './edits.mjs';
const ROOT='/home/user/w6-acquisition-contracts';
const {items}=parse('resolved.ts');const {of,secs}=assignment();
const MOVE={TextLookStands:{pkg:'text',frag:true},NothingReads:{pkg:'text',frag:true}}; // stand in text's fragment
const HANDLE={text:['text','TextKeeping'],interpretation:['interpreting','Interpreting'],acquisition:['acquiring','Acquiring']};
const PK=['text','interpretation','acquisition'];
const frag={};for(const p of PK){frag[p]={};const s=fs.readFileSync(p+'.frag.ts','utf8');for(const c of s.split(/^\/\/@@ /m).slice(1)){const nl=c.indexOf('\n');frag[p][c.slice(0,nl)]=c.slice(nl+1).replace(/\n+$/,'')}}
const NAME=/^export (?:declare )?(?:const|type) (\w+)/gm;
const home={};for(const n in of) home[n]=MOVE[n]?.pkg??of[n].pkg;
for(const p of PK)for(const k in frag[p])for(const m of frag[p][k].matchAll(NAME)) if(!home[m[1]]) home[m[1]]=p;
// flatten a comment into paragraphs and wrap it again
const flat=c=>{const t=c.join('\n').replace(/^\/\*\* ?/,'').replace(/ ?\*\/$/,'');return t.split('\n').map(l=>l.replace(/^ \* ? ?/,'')).join('\n').split(/\n\s*\n/).map(p=>p.replace(/\s*\n\s*/g,' ').trim())};
const wrap=(paras,first,rest,end,w=120)=>{const out=[];paras.forEach((p,pi)=>{if(pi)out.push(rest.trimEnd());let line=(out.length===0?first:rest);let empty=true;for(const x of p.split(' ')){if(!empty&&(line+' '+x).length>w-(0)){out.push(line);line=rest+x}else{line+=(empty?'':' ')+x}empty=false}out.push(line)});
 if(end){const l=out.at(-1);if((l+end).length>w){const words=l.slice(rest.length).split(' ');const last=words.pop();out[out.length-1]=rest+words.join(' ');out.push(rest+last+end)}else out[out.length-1]=l+end}return out};
const changes=[];const autos=[];const left=[];
function names(t,p){ // name the package of an item that stands in another
 const seen=new Set();
 return t.replace(/`(\w+)`('s)?/g,(m,n,poss,off)=>{const h=home[n];if(!h||h===p||seen.has(n)||of[n]===undefined&&!home[n])return m;
  if(ROOTSKIP.has(n))return m;
  const after=t.slice(off+m.length,off+m.length+20),before=t.slice(Math.max(0,off-30),off);
  if(/^ of `intake\//.test(after)||/`intake\/\w+`'s $/.test(before)){seen.add(n);return m}
  seen.add(n);
  if(poss){left.push(p+': '+t.slice(Math.max(0,off-40),off+60));return m}
  if(n==='ACQUISITION_PAGE_MAX'&&after.startsWith(' documents'))return m+' DOCS';
  return m+' of `intake/'+h+'`'}).replace(/ DOCS documents/g,' documents (`intake/text`)')}
const ROOTSKIP=new Set(['text']);
const body={};const used=new Set();
for(const p of PK){
 const f=frag[p];const out=[];const usedF=new Set(['head']);
 const take=k=>{if(f[k]!==undefined){usedF.add(k);out.push(f[k])}};
 const secList=secs[p];
 for(const sec of secList){
  let title=sec;if(sec==='reading again'&&p==='text')title='why a reading again is refused';
  if(sec==='the slots that follow a reading'&&p==='acquisition')title='the order of work';
  out.push(`// ---- ${title} ----`+(f['table:'+sec]?'\n'+f['table:'+sec].replace(/\n*$/,''):''));usedF.add('table:'+sec);
  take(sec+':start');
  for(const it of items){const a=of[it.name];if(a.pkg!==p||a.sec!==sec)continue;
   used.add(it.name);take('before:'+it.name);
   if(MOVE[it.name]&&MOVE[it.name].pkg!==p){changes.push([p,it.name,'moved to '+MOVE[it.name].pkg]);take('after:'+it.name);continue}
   let {comment,decl}=it;
   const doc=comment.filter(l=>!l.startsWith('// canon:'));let canon=comment.filter(l=>l.startsWith('// canon:'));
   let paras=doc.length?flat(doc):null;const orig=paras?.join('\n\n');let why=[];let force=false;
   const r=f['replace:'+it.name];
   if(r!==undefined){usedF.add('replace:'+it.name);
     if(NAME.test(r)){NAME.lastIndex=0;out.push(r);changes.push([p,it.name,'written anew (fragment)']);take('after:'+it.name);continue}
     NAME.lastIndex=0;paras=flat(r.split('\n'));why.push('comment written anew')}
   for(const e of edits.filter(e=>e.item===it.name)){e.done=true;
     if(e.from!==undefined&&!e.decl){let t=paras.join('\n\n');if(!t.includes(e.from))throw new Error('no match '+it.name+': '+e.from);t=t.replace(e.from,()=>e.to);paras=t.split('\n\n');}
     if(e.decl){if(!decl.includes(e.from))throw new Error('no decl '+it.name+': '+e.from);decl=decl.replace(e.from,()=>e.to)}
     if(e.dropCanon)canon=canon.filter(l=>!e.dropCanon.some(k=>l.includes(k)));
     if(e.addCanon)canon.push(...e.addCanon);
     why.push(e.why)}
   // handle and binding
   const [pn,ht]=HANDLE[p];
   decl=decl.replace(/^export const /,'export declare const ').replace(/\s*=\s*\w+Impl;$/,';');
   if(p!=='acquisition'){decl=decl.replace(/\bacquiring: Acquiring\b/g,`${pn}: ${ht}`).replace(/\bAcquiring\b/g,ht)}
   if(/^export declare const \w+$/.test(decl.trim()))throw it.name;
   let t2=null;if(paras){const b=paras.join('\n\n');t2=names(b,p);if(t2!==b){autos.push(p+' '+it.name);paras=t2.split('\n\n')}}
   if(paras&&paras.join('\n\n')!==orig){out.push([...wrap(paras,'/** ',' *  ',' */'),...canon,decl].join('\n'))}
   else out.push([...doc,...canon,decl].join('\n'));
   if(why.length)changes.push([p,it.name,why.join('; ')]);
   take('after:'+it.name);
  }
  take('end:'+sec);
 }
 for(const k in f)if(k.startsWith('section:')){usedF.add(k);out.push(`// ---- ${k.slice(8)} ----\n`+f[k])}
 for(const k in f)if(!usedF.has(k))throw new Error(p+' unused fragment '+k);
 body[p]=out;
}
for(const e of edits)if(!e.done)throw new Error('unused edit '+e.item);
for(const n in of)if(!used.has(n))throw new Error('unplaced '+n);
// imports
const from={};const src=fs.readFileSync('resolved.ts','utf8');
for(const m of src.matchAll(/import type \{([^}]*)\} from "([^"]+)";/g))for(const n of m[1].split(',').map(x=>x.trim()).filter(Boolean))from[n]=m[2];
Object.assign(from,{Reviewing:'@civicsmith/intake-review',WithholdingActs:'@civicsmith/intake-withholding'});
for(const n of ['ReadingPiece','FinishedReading','PictureRead','HeldReading'])from[n]='@civicsmith/found-reading';
from.Detection='@civicsmith/found-formats';for(const n of ['AiId','Recipient','Estimate'])from[n]='@civicsmith/slice-ai-catalog';
const sizes={};
for(const p of PK){
 const text=body[p].join('\n\n')+'\n';
 const code=text.replace(/\/\*\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'').replace(/"[^"]*"/g,'""');
 const ids=new Set(code.match(/\b[A-Za-z_]\w*\b/g));const own=new Set([...text.matchAll(NAME)].map(m=>m[1]));
 const imp={};for(const id of ids){if(own.has(id))continue;let q=home[id]&&home[id]!==p&&/^[A-Z]/.test(id)?'@civicsmith/intake-'+home[id]:from[id];if(id==='text'||!q)continue;
  if(/^[a-z]/.test(id))continue;(imp[q]??=[]).push(id)}
 // typeof of constants none
 const head=frag[p].head+'\n\n'+Object.keys(imp).sort().map(q=>`import type { ${imp[q].sort().join(', ')} } from "${q}";`).join('\n')+'\n\n';
 let whole=head+text;
 whole=execFileSync('pnpm',['exec','biome','check','--write','--stdin-file-path=packages/x/contract.ts'],{cwd:ROOT,input:whole,stdio:['pipe','pipe','pipe'],maxBuffer:1e8}).toString();
 whole=execFileSync('pnpm',['exec','biome','format','--stdin-file-path=packages/x/contract.ts'],{cwd:ROOT,input:whole,maxBuffer:1e8}).toString();
 fs.writeFileSync(`intake-${p}.ts`,whole);
 // binding: `declare` goes, ` = nameImpl` comes, and one import line a name
 let add=0;for(const m of whole.matchAll(/^export declare const (\w+)/gm)){const n=m[1];add+=-8+` = ${n}Impl`.length+`  ${n} as ${n}Impl,\n`.length}
 add+=4*42;
 sizes[p]=[Buffer.byteLength(whole),Buffer.byteLength(whole)+add];
}
console.log(sizes);fs.writeFileSync('changes.json',JSON.stringify(changes,null,1));
if(left.length)console.log('possessives left:\n'+left.join('\n'));
fs.writeFileSync('autos.txt',autos.join('\n'));
// every item in one paper
const cnt={};for(const p of PK)for(const m of fs.readFileSync(`intake-${p}.ts`,'utf8').matchAll(NAME))(cnt[m[1]]??=[]).push(p);
const src206=items.map(i=>i.name);console.log('source',src206.length,'missing',src206.filter(n=>!cnt[n]),'twice',Object.entries(cnt).filter(([,v])=>v.length>1),'new',Object.keys(cnt).filter(n=>!src206.includes(n)).length,'autos',autos.length,'changes',changes.length);
