import fs from "node:fs"; import {execFileSync} from "node:child_process"; import {parse,declared as d0} from "./parse.mjs";
const declared=(t)=>t.replace(/^export const (\w+)/m,"export declare const $1").replace(/\s*=\s*\w+Impl;$/,";");
const R="/home/user/w5-analysis-contracts";
const src=fs.readFileSync("source.ts","utf8"); const {items}=parse(src); const by=new Map(items.map(i=>[i.name,i]));
const cut=process.argv.includes("--cut");
// where each foreign name comes from
const imp=new Map(); // name -> {pkg, orig}
for(const m of src.matchAll(/import type \{([^}]*)\} from "([^"]+)";/gs)) for(let n of m[1].split(",").map(x=>x.trim()).filter(Boolean)){const [o,a]=n.split(" as ");imp.set(a??o,{pkg:m[2],orig:o});}
const more={StandsOutside:"kernel-passages",LimitAsked:"kernel-passages",Transaction:"kernel-store",NormBindings:"substrate-norm-binding"};
for(const [n,p] of Object.entries(more)) imp.set(n,{pkg:"@civicsmith/"+p,orig:n});
const D=await import("./datasets.plan.mjs"), A=await import("./analysis.plan.mjs");
const wrap=(words,first,rest,w=120)=>{const out=[];let l=first;for(const x of words){if((l+x).length>w&&l.trim()!==first.trim()&&l!==rest){out.push(l.trimEnd());l=rest;}l+=x+" ";}out.push(l.trimEnd());return out;};
const reflowDoc=(t)=>t.replace(/^\/\*\*([\s\S]*?)\*\//,(_,b)=>{const paras=b.split("\n").map(l=>l.replace(/^ \*\s?/,"").trim()).join("\n").split(/\n\s*\n/).map(p=>p.split(/\s+/).filter(Boolean));
  const out=[];paras.forEach((p,i)=>{if(i===paras.length-1)p.push("*/");if(i>0)out.push(" *");out.push(...wrap(p,i===0?"/** ":" *  "," *  "));});
  let r=out.join("\n"); return r;});
const reflowHead=(h)=>h.split(/\n\/\/\s*\n/).map(p=>wrap(p.split("\n").map(l=>l.replace(/^\/\/\s?/,"")).join(" ").split(/\s+/).filter(Boolean),"// ","// ").join("\n")).join("\n//\n")+"\n";
const plans=[["substrate-datasets",D]];
const fill=(h,parts)=>h;
if(cut){const P=await import("./patterns.plan.mjs"); plans.push(["substrate-analysis",P.without(A)],["substrate-patterns",P]);}
else plans.push(["substrate-analysis",A]);
const log=[]; const placed=new Map(); const own=new Map();
const papers=[];
for(const [name,plan] of plans){
  let out=[]; const names=[];
  for(const [sec,list] of plan.sections){
    out.push(`// ---- ${sec} ----`);
    for(let n of list){
      let t;
      if(n.startsWith("+")){n=n.slice(1); t=plan.added[n]; if(!t) throw Error("no text "+n); t=reflowDoc(t);
      } else { const it=by.get(n); if(!it) throw Error("no item "+n); if(placed.has(n)) throw Error("twice "+n); placed.set(n,name);
        t=it.text; for(const [o,w,why] of plan.edits[n]??[]){ if(t.split(o).length!==2) throw Error(`edit of ${n}: ${JSON.stringify(o)} found ${t.split(o).length-1}`); t=t.replace(o,()=>w); } if(plan.edits[n]) t=reflowDoc(t);
        if(plan.edits[n]) log.push([name,n,[...new Set(plan.edits[n].map(e=>e[2]))].join("; ")]);
        t=declared(t); if(/Impl\b/.test(t)) throw Error("Impl in "+n); }
      out.push(t); names.push(n);
    }
  }
  for(const n of Object.keys(plan.edits)) if(!names.includes(n)) throw Error("edit unused "+n);
  own.set(name,names); papers.push({name,head:plan.head,body:out,names,isNew:Object.keys(plan.added)});
}
const divided=["RegistrationRefused","registerHypothesisTest"];
for(const i of items) if(!placed.has(i.name)) throw Error("unplaced "+i.name);
console.log("source items",items.length,"all placed once");
for(const p of papers){
  const code=p.body.join("\n").replace(/\/\*\*[\s\S]*?\*\//g,"").replace(/^\s*\/\/.*$/gm,"").replace(/"[^"]*"/g,'""');
  const used=new Set(code.match(/\b[A-Za-z_]\w*\b/g));
  const from=new Map(); const add=(pkg,s)=>{from.set(pkg,(from.get(pkg)??new Set()).add(s));};
  for(const n of used){ if(p.names.includes(n)) continue;
    const other=papers.find(q=>q!==p&&q.names.includes(n)&&!(divided.includes(n)));
    if(other){add("@civicsmith/"+other.name,n);continue;}
    const f=imp.get(n); if(f) add(f.pkg,f.orig===n?n:`${f.orig} as ${n}`); }
  const imports=[...from].sort(([a],[b])=>a<b?-1:1).map(([k,v])=>`import type { ${[...v].sort((a,b)=>a.localeCompare(b,"en",{sensitivity:"base"})).join(", ")} } from "${k}";`).join("\n");
  const secs=[]; for(const b of p.body) secs.push(b);
  // items of one-line codes stay together as in the source: blank line unless both are codes of one section with no canon gap
  let text=reflowHead(p.head)+"\n"+imports+"\n\n"; let prev=null;
  for(const b of p.body){ const code=/^\/\*\*[\s\S]*\*\/\n(\/\/ canon.*\n)*export type \w+ = "\w+";$/.test(b); text+= (prev===null?"":(prev&&code&&!process.env.X?"\n":"\n\n"))+b; prev=code; }
  text+="\n";
  const fmt=execFileSync("pnpm",["exec","biome","format","--stdin-file-path=packages/x/contract.ts"],{cwd:R,input:text,maxBuffer:1e8}).toString();
  fs.writeFileSync(`${p.name}.ts`,fmt);
  // bound size
  const vals=[...fmt.matchAll(/^export declare const (\w+)/gm)].map(m=>m[1]);
  let bound=fmt.replace(/^export declare const /gm,"export const ");
  bound=bound.replace(/;(?=\n(?:\n|$))/g,(m)=>m); let b=Buffer.byteLength(bound);
  for(const v of vals) b+=` = ${v}Impl`.length+`  ${v} as ${v}Impl,\n`.length; b+=5*'import {\n} from "./src/declare.ts";\n'.length;
  console.log(p.name,"formatted",Buffer.byteLength(fmt),"bound",b,"items",p.names.length,"new",p.isNew.length);
}
const long=papers.flatMap(p=>fs.readFileSync(p.name+".ts","utf8").split("\n").map((l,i)=>[p.name,i+1,l]).filter(([,,l])=>l.length>120&&!/^\/\/ canon/.test(l)));
console.log("long lines",long.length,long.map(x=>x[0]+":"+x[1]).join(" "));
fs.writeFileSync("log.json",JSON.stringify({log,new:Object.fromEntries(papers.map(p=>[p.name,p.isNew]))},null,1));
