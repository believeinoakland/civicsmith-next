import {readFileSync,readdirSync,existsSync,writeFileSync} from "node:fs";
import {execSync} from "node:child_process";
export const R="/home/user/w10-docket-contracts";
export const PAPERS=R+"/docs/engineering/slices/splits/contracts/";
// blocks of a contract: name -> {name, section, text(comment+canon+statement)}
export function blocks(src){
  const L=src.split("\n"); const out=[]; let section=""; let i=0;
  // skip head and imports: start at first section line
  while(i<L.length&&!/^\/\/ ---- /.test(L[i]))i++;
  let buf=[];
  const flush=()=>{while(buf.length&&buf[0]==="")buf.shift();while(buf.length&&buf.at(-1)==="")buf.pop();
    if(buf.length){const m=buf.find(l=>/^(export )?(declare )?(const|type|function) /.test(l));
      const name=m?.match(/(?:const|type|function) (\w+)/)?.[1]; if(!name)throw new Error("no name: "+buf.join("\n")); out.push({name,section,text:buf.join("\n")});} buf=[];};
  let inStmt=false;
  for(;i<L.length;i++){const l=L[i]; const s=l.match(/^\/\/ ---- (.*) ----$/);
    if(s){flush();inStmt=false;section=s[1];continue}
    if(inStmt&&(/^\/\*\*/.test(l)||/^\/\/ canon:/.test(l)||/^export /.test(l)||/^type /.test(l))){flush();inStmt=false}
    if(/^(export )?(const|type|function) /.test(l)||/^export declare /.test(l))inStmt=true;
    buf.push(l);}
  flush(); return out;}
export function exportsOf(src){return [...src.matchAll(/^export (?:declare )?(?:const|type|function|interface) (\w+)/gm)].map(m=>m[1]).concat([...src.matchAll(/^export (?:type )?\{([^}]*)\}/gm)].flatMap(m=>m[1].split(",").map(x=>x.trim().split(/ as /).at(-1).replace(/^type /,"").trim()).filter(Boolean)))}
export function sourcesIndex(){ // package -> exports, papers first
  const idx=new Map();
  for(const tier of readdirSync(R+"/packages"))for(const p of readdirSync(R+"/packages/"+tier)){const f=`${R}/packages/${tier}/${p}/contract.ts`;if(existsSync(f))idx.set(`${tier}/${p}`,exportsOf(readFileSync(f,"utf8")));}
  for(const f of readdirSync(PAPERS)){const m=f.match(/^(\w+)-(.*)\.ts$/);idx.set(`${m[1]}/${m[2]}`,exportsOf(readFileSync(PAPERS+f,"utf8")));}
  return idx;}
// comment <-> paragraphs
export function unwrap(text){
  const L=text.split("\n"); const a=L.findIndex(l=>/^\/\*\*/.test(l)); if(a!==0)return {pre:null,rest:text};
  const b=L.findIndex(l=>/\*\/\s*$/.test(l)); const c=L.slice(0,b+1).map((l,i)=>l.replace(i?/^ \* ?/:/^\/\*\* ?/,"").replace(/\s*\*\/\s*$/,""));
  const paras=[]; for(let l of c){const t=l.replace(/^ {1,2}(?! )/,"").trimEnd(); if(t.trim()===""){paras.push("");continue}
    const isBul=/^\s*- /.test(t)||/^\s*\| /.test(t)||/^\s*\|-/.test(t); 
    if(isBul||!paras.length||paras.at(-1)===""){paras.push(t.trim())}else paras[paras.length-1]+=" "+t.trim();}
  while(paras.at(-1)==="")paras.pop();
  return {pre:paras.join("\n"),rest:L.slice(b+1).join("\n")};}
export function wrap(pre,rest){
  const out=[]; const W=117;
  for(const p of pre.split("\n")){ if(p===""){out.push("");continue}
    if(/^\|/.test(p)){out.push(p);continue}
    const ind=/^- /.test(p)?"  ":""; let line=""; for(const w of p.split(" ")){ if(line&&(line+" "+w).length>W-1){out.push(line);line=ind+w}else line=line?line+" "+w:w;} out.push(line);}
  const L=out.map((l,i)=>i?(l?` *  ${l}`:" *"):`/** ${l}`);
  if((L.at(-1)+" */").length<=120)L[L.length-1]+=" */";else L.push(" *  */");
  return L.join("\n")+(rest?"\n"+rest:"");}
export const headWrap=(t)=>t.trim().split("\n").map(p=>{if(p==="")return "//";if(/^\|/.test(p)||/^----/.test(p))return "// "+p;const out=[];let line="";const ind=/^- /.test(p)?"  ":"";for(const w of p.split(" ")){if(line&&(line+" "+w).length>116){out.push(line);line=ind+w}else line=line?line+" "+w:w}out.push(line);return out.map(l=>"// "+l).join("\n")}).join("\n");
