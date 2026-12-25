import fs from "node:fs"; import {parse} from "../items.mjs"; import {reflow} from "../reflow.mjs"; import {execFileSync} from "node:child_process";
const W="/home/user/w9-registers-contracts",P=W+"/docs/engineering/slices/splits/contracts/";
const norm=s=>s.replace(/\n \*  ?/g," ").replace(/\s+/g," ");
const out={};
const files=["found-register-files","slice-registers","slice-register-imports"];
for(const f of files){
  let t=execFileSync("git",["-C",W,"show","d787e5a6b:docs/engineering/slices/splits/contracts/"+f+".ts"],{maxBuffer:1e8}).toString();
  const {edits,whole=[]}=await import("./"+f+".mjs");
  for(const [a,b] of whole){ if(t.split(a).length!==2) throw Error(f+" whole: "+(t.split(a).length-1)+" "+a); t=t.replace(a,()=>b); }
  const items=parse(t); const by=new Map(items.map(i=>[i.name,i]));
  for(const [n,es] of Object.entries(edits)){ const it=by.get(n); if(!it) throw Error(f+" no item "+n); let x=it.text;
    // unwrap the comment into matchable form: find with flexible whitespace
    for(const [a,b] of es){ if(a==="CANON"){ x=x.replace(/\nexport /,()=>"\n"+b+"\nexport "); if(!x.includes("\nexport ")) throw Error("canon "+n); continue; }
      const re=new RegExp(a.trim().split(/\s+/).map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("(?:\\s|\\n \\*  ?)+"),"g"); const m=x.match(re); if(!m||m.length!==1) throw Error(`${f} ${n}: ${m?m.length:0} of: ${a}`); x=x.replace(re,()=>b); }
    x=reflow(x); if(t.split(it.text).length!==2) throw Error("dup "+n); t=t.replace(it.text,()=>x); }
  // unwrapped lines
  for(const i of parse(t)) if(i.text.split("\n").some(l=>l.length>120&&!/canon:/.test(l)&&!/^\s*\*\s+\|/.test(l))) t=t.replace(i.text,()=>reflow(i.text));
  out[f]=t;
}
const {move}=await import("./move.mjs"); move(out,parse,reflow);
for(const f of files){ let t=out[f];
  t=execFileSync(W+"/node_modules/.bin/biome",["check","--write","--linter-enabled=false","--stdin-file-path=packages/x/contract.ts"],{cwd:W,input:t,maxBuffer:1e8}).toString();
  fs.writeFileSync(P+f+".ts",t);
  const vals=[...t.matchAll(/^export declare const (\w+)/gm)].map(m=>m[1]); const bind=vals.reduce((a,n)=>a+(`  ${n} as ${n}Impl,\n`.length)+(` = ${n}Impl`.length)-"declare ".length,0)+300;
  const long=t.split("\n").map((l,i)=>[i+1,l]).filter(([,l])=>l.length>120&&!/canon:/.test(l)&&!/^\s*\*\s+\|/.test(l)).map(x=>x[0]);
  console.log(f,Buffer.byteLength(t),"bound",Buffer.byteLength(t)+bind,"long",long.join(","));
}
