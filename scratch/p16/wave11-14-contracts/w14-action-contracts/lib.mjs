import fs from "node:fs";import {execSync} from "node:child_process";import {parse} from "./parse.mjs";
export const ROOT="/home/user/w14-action-contracts",SCR="/tmp/claude-0/s/952222146101/scratchpad/wave11-14-contracts/w14-action-contracts";
export const SRC=Object.fromEntries(parse(SCR+"/source.ts").map(i=>[i.name,i]));
export const used={},edited={};let piece="";export const setPiece=p=>piece=p;
export function wrap(txt,first,rest,width=120){const out=[];let line=first;let empty=true;for(const w of txt.split(/\s+/).filter(Boolean)){if(!empty&&(line+" "+w).length>width){out.push(line);line=rest+w}else line+=(empty?"":" ")+w;empty=false}out.push(line);return out}
// doc text: paragraphs separated by blank line; lines beginning with "| " or "- " start their own line
export function doc(txt,ind=""){const paras=txt.trim().split(/\n\s*\n/);const L=[];paras.forEach((p,pi)=>{if(pi)L.push(ind+" *");const chunks=[];for(const l of p.split("\n")){const t=l.trim();if(t.startsWith("|"))chunks.push([t,1]);else if(t.startsWith("- "))chunks.push([t,2]);else if(chunks.length&&chunks.at(-1)[1]!==1)chunks.at(-1)[0]+=" "+t;else chunks.push([t,0])}
 for(const [t,k] of chunks){const f=pi===0&&!L.length?ind+"/** ":ind+" *  ";if(k===1)L.push(f+t);else L.push(...wrap(t,f,ind+(k===2?" *    ":" *  "),117))}});
 const last=L.at(-1);if(L.length===1&&(last+" */").length<=120){L[0]=last+" */"}else if((last+" */").length<=120)L[L.length-1]=last+" */";else L.push(ind+" *  */".replace("*  */","*/"));return L.join("\n")}
export function head(txt){return txt.trim().split("\n").reduce((a,l)=>{const t=l.trim();if(t==="")a.push(["",9]);else if(t.startsWith("|"))a.push([t,1]);else if(t.startsWith("- "))a.push([t,2]);else if(a.length&&(a.at(-1)[1]===0||a.at(-1)[1]===2))a.at(-1)[0]+=" "+t;else a.push([t,0]);return a},[]).flatMap(([t,k])=>k===9?["//"]:k===1?["// "+t]:wrap(t,"// ",k===2?"//   ":"// ")).join("\n")}
function split(text){const m=text.match(/^\/\*\*([\s\S]*?)\*\/\n?/);if(!m)return{d:null,r:text};const d=m[1].split("\n").map((l,i)=>i===0?l.trim():l.replace(/^\s*\* ?\s?/,"").trimEnd());
 const paras=[];let cur=[];for(const l of d){if(l.trim()===""){if(cur.length)paras.push(cur.join(" "));cur=[]}else cur.push(l.trim())}if(cur.length)paras.push(cur.join(" "));return{d:paras.join("\n\n"),r:text.slice(m[0].length)}}
/** source item with edits: [from,to] on doc, {code:[from,to]}, {cite:"line"}, {uncite:key}, {doc:"whole new doc"}, {rename:"New"} ; reason string */
export function S(name,...eds){const it=SRC[name];if(!it)throw new Error("no source item "+name);(used[name]??=[]).push(piece);if(!eds.length)return it.text;
 let {d,r}=split(it.text);const why=[];let docEd=false;
 for(const e of eds){if(typeof e==="string"){why.push(e);continue}
  if(Array.isArray(e)){if(!d||!d.includes(e[0]))throw new Error(`${name}: doc lacks «${e[0]}»\n${d}`);d=d.replace(e[0],()=>e[1]);docEd=true}
  else if(e.code){if(!r.includes(e.code[0]))throw new Error(`${name}: code lacks «${e.code[0]}»`);r=r.replace(e.code[0],()=>e.code[1])}
  else if(e.doc){d=e.doc;docEd=true}
  else if(e.cite){const i=r.search(/^(?!\/\/ canon:)/m);r=r.slice(0,i)+cite(e.cite)+"\n"+r.slice(i)}
  else if(e.uncite){const n=r.replace(new RegExp(`^// canon:${e.uncite} .*\n`,"m"),"");if(n===r)throw new Error(name+" uncite "+e.uncite);r=n}
  else if(e.rename){r=r.replace(new RegExp(`\\b${name}\\b`),e.rename)}
  else throw new Error("edit?")}
 (edited[name]??=[]).push({piece,why:why.join("; "),rename:eds.find(e=>e.rename)?.rename});
 const orig=split(it.text);const dt=docEd?doc(d):it.text.slice(0,it.text.length-orig.r.length).replace(/\n$/,"");
 return (d?dt+"\n":"")+r}
const TITLES={};for(const m of fs.readFileSync(SCR+"/canon.txt","utf8").matchAll(/^([a-z0-9]{6,9})  \S+ · \S+\s+(.*)$/gm))TITLES[m[1]]=m[2];
for(const f of execSync(`git -C ${ROOT} grep -hoE '// canon:[a-z0-9]+ — .*' -- 'packages/**/contract.ts' docs/engineering/slices/splits/contracts`,{maxBuffer:1e8}).toString().split("\n")){const m=f.match(/canon:(\w+) — (.*)$/);if(m&&!TITLES[m[1]])TITLES[m[1]]=m[2]}
export function cite(k){if(!TITLES[k])throw new Error("no title "+k);return `// canon:${k} — ${TITLES[k]}`}
/** new item */
export const newItems={};
export function N(name,keys,d,code){(newItems[name]??=[]).push(piece);if(!new RegExp(`\\b${name}\\b`).test(code))throw new Error("N "+name);return [doc(d),...keys.map(cite),code.trim()].join("\n")}
export const H=t=>`// ---- ${t} ----`;
const EXTRA={}; // symbol -> package for new imports
export const from=(pkg,...names)=>{for(const n of names)EXTRA[n]=pkg};
const srcImports={};for(const m of fs.readFileSync(SCR+"/source.ts","utf8").matchAll(/import type \{([^}]*)\} from "([^"]+)";/g))for(const n of m[1].split(",").map(x=>x.trim()).filter(Boolean))srcImports[n]=m[2];
export function build(file,headTxt,body,passes={}){// passes: {pkg:{types:[],values:[]}}
 const text=body.filter(Boolean).join("\n\n");const nocom=text.replace(/\/\*\*[\s\S]*?\*\//g,"").replace(/^\s*\/\/.*$/gm,"").replace(/"[^"]*"/g,'""');
 const decl=new Set([...nocom.matchAll(/^(?:export )?(?:declare )?(?:const|type) (\w+)/gm)].map(m=>m[1]));
 const ids=new Set([...nocom.matchAll(/\b[A-Z]\w+\b/g)].map(m=>m[0]));const imp={};
 for(const i of ids){if(decl.has(i))continue;const p=EXTRA[i]??srcImports[i];if(!p){if(!["Promise","Record","Exclude","Extract","Pick","Omit","Partial","ReturnType","K","T","U","P","CASE","Readonly","Each","Part"].includes(i))console.log(file,"unresolved",i);continue}(imp[p]??=[]).push(i)}
 const im=Object.keys(imp).sort().map(p=>`import type { ${imp[p].sort((a,b)=>a.localeCompare(b,"en",{sensitivity:"base"})).join(", ")} } from "${p}";`).join("\n");
 const ps=Object.entries(passes).map(([p,{types=[],values=[]}])=>(types.length?`export type { ${types.sort().join(", ")} } from "${p}";\n`:"")+(values.length?`export { ${values.sort().join(", ")} } from "${p}";`:"")).join("\n");
 let out=head(headTxt)+"\n\n"+im+"\n\n"+(ps?ps+"\n\n":"")+text+"\n";
 fs.writeFileSync(`${SCR}/raw-${file}`,out);
 const f=execSync(`pnpm exec biome format --stdin-file-path=packages/x/contract.ts < ${SCR}/raw-${file}`,{cwd:ROOT,maxBuffer:1e8}).toString();
 fs.writeFileSync(`${ROOT}/docs/engineering/slices/splits/contracts/${file}`,f);
 const n=(f.match(/^export declare const \w+/gm)||[]).map(x=>x.split(" ").pop());const bind=n.length?n.reduce((s,x)=>s+`  ${x} as ${x}Impl,\n`.length+` = ${x}Impl`.length-"declare ".length,0)+400:0;
 console.log(file,"formatted",Buffer.byteLength(f),"bound ~",Buffer.byteLength(f)+bind,"items",decl.size);return f}
