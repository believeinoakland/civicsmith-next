import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {parse,assignment} from "./parse.mjs";import {changes} from "./changes.mjs";
const R="/home/user/w5-sources-contracts";
const items=new Map(parse("source.ts").map(x=>[x.name,x]));const a=assignment(R+"/docs/engineering/slices/splits/sources.md");
const divided=new Set(["SOURCES_PACKAGE","Sources","SourcesStart","startSources"]);
const W=120;
// split comment /** ... */ at top-level into words
function rewrap(text){ // only the first doc comment is wrapped again
  const m=/^\/\*\* ([\s\S]*?) \*\/\n/.exec(text); if(!m) return text;
  const paras=m[1].split(/\n \*\n/).map(p=>p.replace(/^ \*  /,"").replace(/\n \*  /g," ").split(" "));
  const out=[];paras.forEach((ws,k)=>{let l=k===0?"/** ":" *  ";let empty=true;const last=k===paras.length-1;
    ws.forEach((w,j)=>{const tail=last&&j===ws.length-1?3:0;
      if(!empty&&l.length+1+w.length+tail>W){out.push(l);l=" *  "+w}else{l+=(empty?"":" ")+w}empty=false});
    if(!last){out.push(l,(" *"))}else out.push(l+" */")});
  return out.join("\n")+"\n"+text.slice(m[0].length);
}
const used=new Set();
function wrapLines(ws){const o=[];let l="//";for(const w of ws){if(l!=="//"&&l.length+1+w.length>W){o.push(l);l="//"}l+=" "+w}o.push(l);return o}
function tidy(s){ // wraps what is written by hand
  s=s.replace(/^\/\*\* [\s\S]*? \*\/\n/gm,m=>rewrap(m));
  const out=[];let buf=[];const flush=()=>{if(buf.length){out.push(...wrapLines(buf.join(" ").split(" ")));buf=[]}};
  for(const l of s.split("\n")){if(/^\/\/ (?!canon:|----|\|)/.test(l))buf.push(l.slice(3));else{flush();out.push(l)}}
  flush();return out.join("\n");}
function final(name){let x=items.get(name);let t=x.text;
  t=t.replace(/^export const /m,"export declare const ").replace(/;?$/,"");
  // binding away
  t=t.replace(new RegExp(`(?: =|\\n  )\\s*${name}Impl$`),"").replace(new RegExp(`\\s*=\\s*${name}Impl$`),"")+";";
  if(/Impl\b/.test(t)) throw new Error("impl left in "+name);
  const cs=changes.filter(c=>c[0]===name);
  if(cs.length){
    // join the first comment to one line per paragraph so that a text is found across lines
    let m=/^\/\*\* ([\s\S]*?) \*\/\n/.exec(t);
    let com=m?m[1]:"",rest=m?t.slice(m[0].length):t;
    com=com.split(/\n \*\n/).map(p=>p.replace(/\n \*  /g," ")).join("\n *\n");
    for(const c of cs){const inCom=com.split(c[1]).length-1,inRest=rest.split(c[1]).length-1;
      if(inCom+inRest!==1) throw new Error(`change of ${name}: "${c[1]}" found ${inCom}+${inRest}`);
      if(inCom)com=com.replace(c[1],()=>c[2]);else rest=rest.replace(c[1],()=>c[2]);used.add(c)}
    t=rewrap(`/** ${com} */\n`+rest);
  }
  return t;}
mkdirSync("out",{recursive:true});
const where=new Map();
for(const [tpl,out,pkg] of [["inbox","intake-inbox","intake/inbox"],["sources","intake-sources","intake/sources"],["parts","intake-source-parts","intake/source-parts"]]){
  let s=tidy(readFileSync(`tpl/${tpl}.ts`,"utf8")).replace(/^@@(\w+)$/gm,(_,n)=>{if(!items.has(n))throw new Error("no "+n);
    if(a.get(n)!==pkg)throw new Error(n+" is assigned to "+a.get(n));if(where.has(n))throw new Error("twice "+n);where.set(n,pkg);return final(n)});
  const f=execFileSync("pnpm",["exec","biome","format","--stdin-file-path=packages/x/contract.ts"],{cwd:R,input:s,encoding:"utf8"});
  writeFileSync(`out/${out}.ts`,f);
  // each verbatim item must stand as made
  for(const m of f.matchAll(/^export (?:declare )?(?:const|type) (\w+)/gm)) if(divided.has(m[1])) where.set(m[1],(where.get(m[1])??"")+" "+pkg+" (divided)");
}
const missing=[...items.keys()].filter(n=>!where.has(n));
for(const c of changes) if(!used.has(c)) throw new Error("unused "+c.join(" | "));
// unchanged: compare source text and paper text, modulo binding and the formatter
const norm=t=>t.replace(/^export declare const/m,"export const").replace(/\s+/g," ").replace(/ \* /g," ");
let same=0;const chg=new Set(changes.map(c=>c[0]));const bad=[];
const papers=new Map();for(const f of ["intake-inbox","intake-sources","intake-source-parts"])for(const x of parse2(f))papers.set(x.name,x);
function parse2(f){return parse(`out/${f}.ts`)}
for(const [n,x] of items){if(divided.has(n))continue;const p=papers.get(n);if(!p){bad.push(n);continue}
  let t=x.text.replace(/;$/,"").replace(new RegExp(`\\s*=\\s*${n}Impl$`),"")+";";
  const eq=norm(t).replace(/,(?= [})\]])/g,"").replace(/\s/g,"")===norm(p.text).replace(/,(?= [})\]])/g,"").replace(/\s/g,"");
  if(eq)same++; else if(!chg.has(n))bad.push(n)}
console.log({items:items.size,standing:where.size,missing,same,changed:chg.size,bad});
