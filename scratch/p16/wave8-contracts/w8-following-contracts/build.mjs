import fs from "node:fs"; import {execFileSync} from "node:child_process"; import {parse} from "./items.mjs"; import {reflow} from "./reflow.mjs";
const S=new URL(".",import.meta.url).pathname, W="/home/user/w8-following-contracts", P=W+"/docs/engineering/slices/splits/contracts/";
const src=fs.readFileSync(S+"source.ts","utf8"); const items=new Map(parse(src).map(i=>[i.name,i]));
// drawing's assignment
const dr=fs.readFileSync(W+"/docs/engineering/slices/splits/following.md","utf8").split("## Full assignment")[1]; const drawn=new Map();
for(const part of dr.split("### `slice/").slice(1)){const pk=part.split("`")[0]; for(const l of part.split("\n").filter(l=>/^- .*\(\d+\): `/.test(l))) for(const m of l.matchAll(/`(\w+)` \d+/g)) drawn.set(m[1],pk);}
const imports=new Map(); for(const m of src.matchAll(/^import type \{([^}]*)\} from "([^"]+)"/gm)) for(const n of m[1].split(",").map(x=>x.trim()).filter(Boolean)) imports.set(n,m[2]);
const extra={HoldAnswer:"kernel-store",Transaction:"kernel-store",StandingActs:"slice-standing-acts",TextKeeping:"intake-text"};
for(const [n,p] of Object.entries(extra)) imports.set(n,"@civicsmith/"+p);
imports.delete("Calendar_");
const pieces={ "slice-follow-readings":await import("./plan-readings.mjs"),"slice-following":await import("./plan-following.mjs"),"slice-watches":await import("./plan-watches.mjs"),"found-row-changes":await import("./plan-rows.mjs")};
const declaredBy=new Map(); let log=[]; const seen=new Map();
const news={}; for(const [k,p] of Object.entries(pieces)){news[k]=new Map(p.files.flatMap(f=>parse(fs.readFileSync(S+f,"utf8"))).map(i=>[i.name,i.text])); for(const [,ns] of p.sections) for(const n of ns) if(!p.passed[n]) {if(declaredBy.has(n)&&!["RegistrationRefused"].includes(n)) throw Error("twice "+n); declaredBy.set(n,k);} }
const report=[];
for(const [k,p] of Object.entries(pieces)){
  let body=""; const names=new Set();
  for(const [s,ns] of p.sections){ body+=`// ---- ${s} ----\n\n`;
    for(const n of ns){ if(p.passed[n]){body+=p.passed[n]+"\n\n";continue;} names.add(n);
      let t=news[k].get(n); const old=items.get(n);
      if(t){ news[k].delete(n); if(old) report.push([k,n,"written anew"]); else report.push([k,n,"new"]); }
      else { if(!old) throw Error(`${k}: ${n} nowhere`); t=old.text;
        t=t.replace(/^export const /m,"export declare const ").replace(/ =\s*\w+Impl;$/,";");
        if(p.handle){ t=t.split("\n").map(l=>/^\s*(\/\*\*|\*|\/\/)/.test(l)?l:l.replace(/following: Following\b/g,p.handle)).join("\n"); }
        for(const [a,b,why] of p.edits[n]??[]){ if(a==="*"){t=b;report.push([k,n,why]);continue;} if(t.split(a).length!==2) throw Error(`${k} ${n}: edit found ${t.split(a).length-1} times: ${a}`); t=t.replace(a,()=>b); report.push([k,n,why]); } }
      const touched=!old||t!==old.text.replace(/^export const /m,"export declare const ").replace(/ =\s*\w+Impl;$/,";").replaceAll("following: Following",p.handle||"following: Following"); if(touched){ const b=t; t=reflow(t); const n1=x=>x.replace(/^\s*\*\/?/gm," ").replace(/\s+/g," ").replace(/\* /g," ").replace(/\s+/g," "); if(n1(b)!==n1(t)) console.log("REFLOW DIFF",n); }
      if(old) seen.set(n,[...(seen.get(n)??[]),k]); if(drawn.has(n)&&drawn.get(n)!==k.replace("slice-","")) report.push([k,n,"assigned otherwise than drawn"]);
      body+=t+"\n\n"; } }
  if(news[k].size) throw Error(k+" unused new: "+[...news[k].keys()]);
  for(const n of Object.keys(p.edits)) if(!names.has(n)) throw Error(k+" edit for absent "+n);
  const code=body.replace(/\/\*\*[\s\S]*?\*\//g,"").replace(/\/\/.*$/gm,"").replace(/"[^"]*"/g,""); const words=new Set(code.match(/\b[A-Za-z_]\w*\b/g));
  const by=new Map(); const add=(m,n)=>by.set(m,[...(by.get(m)??[]),n]);
  const passedNames=new Set(Object.values(p.passed).flatMap(t=>[...t.matchAll(/\{([^}]*)\}/g)].flatMap(m=>m[1].split(",").map(x=>x.trim()))));
  for(const w of words){ if(names.has(w)) continue; const d=declaredBy.get(w); if(d&&d!==k&&/^[A-Z]/.test(w)){add("@civicsmith/"+d,w);} else if(k==="found-row-changes"&&w==="JsonValue") add("@civicsmith/found-jurisdictions",w); else if(k==="found-row-changes"&&w==="Outcome") continue; else if(imports.has(w)) add(imports.get(w),w); }
  const hd=[]; for(const para of p.head.split("\n").reduce((a,l)=>{const t=l.replace(/^\/\/ ?/,""); if(a.length&&!a.at(-1).endsWith("\0")) a[a.length-1]+=" "+t; else a.push(t); if(/[.;:]$/.test(t)&&t.length<100) a[a.length-1]+="\0"; return a;},[])){let c="//"; for(const w of para.replace("\0","").split(/\s+/)){ if(c.length+1+w.length>120){hd.push(c);c="//";} c+=" "+w;} hd.push(c);} let out=hd.join("\n")+"\n\n"+[...by].sort(([a],[b])=>a<b?-1:1).map(([m,ns])=>`import type { ${ns.sort().join(", ")} } from "${m}";`).join("\n")+"\n\n"+body.trimEnd()+"\n";
  out=execFileSync(W+"/node_modules/.bin/biome",["check","--write","--linter-enabled=false","--stdin-file-path=packages/x/contract.ts"],{cwd:W,input:out,maxBuffer:1e8}).toString();
  fs.writeFileSync(P+k+".ts",out);
  // binding: each value bound
  const vals=[...out.matchAll(/^export declare const (\w+)/gm)].map(m=>m[1]); const bind=vals.reduce((a,n)=>a+(`  ${n} as ${n}Impl,\n`.length)+(` = ${n}Impl`.length)-"declare ".length,0)+300;
  const long=out.split("\n").filter(l=>l.length>120&&!/canon:/.test(l)&&!/^\s*\*\s+\|/.test(l)).length;
  console.log(k, Buffer.byteLength(out), "bound", Buffer.byteLength(out)+bind, "values",vals.length,"long lines",long);
}
// checks
for(const n of items.keys()){ const s=seen.get(n)??[]; if(s.length!==1) console.log("ITEM",n,s); if(!drawn.has(n)) console.log("not drawn",n); }
for(const n of drawn.keys()) if(!items.has(n)) console.log("drawn, not in source",n);
fs.writeFileSync(S+"report.txt",report.map(r=>r.join(" | ")).join("\n")); const ch=new Set(report.filter(r=>items.has(r[1])).map(r=>r[1])); console.log("source items",items.size,"changed",ch.size,"new",report.filter(r=>r[2]==="new").length);
