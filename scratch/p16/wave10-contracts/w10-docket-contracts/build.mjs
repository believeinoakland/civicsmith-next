import {readFileSync,writeFileSync,mkdirSync} from "node:fs"; import {execFileSync} from "node:child_process";
import {blocks,unwrap,wrap,headWrap,sourcesIndex,exportsOf,R,PAPERS} from "./lib.mjs";
const S=new URL(".",import.meta.url).pathname;
const src={docket:blocks(readFileSync(S+"docket.ts","utf8")),signing:blocks(readFileSync(S+"signing.ts","utf8"))};
const papers=[await import("./docket.paper.mjs"),await import("./inbox.paper.mjs"),await import("./signing.paper.mjs")];
const titles=JSON.parse(readFileSync(S+"titles.json","utf8"));
const REN={PrintedDetails:"HomeDetailsPrinted",CopyTold:"CarriedCopyTold",Weighed:"WeighedToPublish",NotPublished:"PublishBar"};const ren=t=>t.replace(/\b(PrintedDetails|CopyTold|Weighed|NotPublished)\b/g,m=>REN[m]);
const problems=[]; const report=[]; const keys=new Set();
const idx=sourcesIndex();
for(const p of papers)idx.set(p.pkg,p.sections.flatMap(s=>s[1]).map(n=>REN[n]??n).filter(n=>n!=="FromOutside"));
const seen=new Map();
const srcImports={}; for(const k of ["docket","signing"]){const t=readFileSync(S+k+".ts","utf8");for(const m of t.matchAll(/import type \{([^}]*)\} from "@civicsmith\/([\w-]+)"/g))for(const n of m[1].split(",").map(x=>x.trim()).filter(Boolean))srcImports[n]??=m[2];}
const EXTRA=JSON.parse(readFileSync(S+"prefer.json","utf8"));
const canonFix=t=>t.replace(/^( *)\/\/ canon:(\w+) — .*$/gm,(_,sp,k)=>{keys.add(k);if(!titles[k])problems.push("no title "+k);return `${sp}// canon:${k} — ${titles[k]}`});
for(const p of papers){
  const by=new Map(src[p.source].map(b=>[b.name,b])); let body="";
  const names=p.sections.flatMap(s=>s[1]);
  for(const [sec,items] of p.sections){ body+=`\n// ---- ${sec} ----\n\n`;
    for(const n of items){ if(seen.has(n)&&n!=="RegistrationRefused")problems.push("twice "+n);seen.set(n,p.pkg);
      let text;
      if(p.news[n]){text=p.news[n];const {pre,rest}=unwrap(text);text=wrap(pre,rest);report.push([p.pkg,n,by.has(n)?"rewritten":"new"]);}
      else{const b=by.get(n);if(!b){problems.push(`missing ${n} in ${p.source}`);continue}
        text=b.text.replace(/^export const (\w+)([\s\S]*?) =\s*\n?\s*\w+Impl;$/m,(_,a,t)=>`export declare const ${a}${t};`);
        const ed=p.edits[n]; if(ed&&ed.length){let {pre,rest}=unwrap(text);
          for(const [o,w] of ed){const c=(pre??"").split(o).length-1,d=rest.split(o).length-1;if(c+d!==1)problems.push(`${n}: "${o.slice(0,60)}" found ${c}+${d}`);if(c)pre=pre.replace(o,()=>w);else rest=rest.replace(o,()=>w);}
          text=pre===null?rest:wrap(pre.replace(/ {2,}/g," "),rest);report.push([p.pkg,n,"changed"]);}
        else report.push([p.pkg,n,"same"]);}
      if(text.split("\n").some(l=>ren(l).length>120&&/^(\/\*\*| \*)/.test(l)&&!/^ \*  \|/.test(l))){const {pre,rest}=unwrap(ren(text));text=wrap(pre,rest);}
      const ci=p.cites?.[n]; if(ci){let ls=text.split("\n");for(const k of ci.drop??[]){const l=ls.length;ls=ls.filter(x=>!x.startsWith("// canon:"+k));if(ls.length===l)problems.push("no cite "+k+" on "+n)}
        for(const k of ci.add??[]){if(ls.some(x=>x.startsWith("// canon:"+k))){problems.push("cite there "+k+" on "+n);continue} let at=ls.findLastIndex((x,i)=>x.startsWith("// canon:")&&!ls.slice(0,i).some(y=>/^(export|type) /.test(y)));if(at<0)at=ls.findIndex(x=>/^(export|type) /.test(x))-1;ls.splice(at+1,0,`// canon:${k} — x`)}
        text=ls.join("\n"); const r0=report.at(-1); if(r0[1]===n&&r0[2]==="same")r0[2]="changed";}
      if(/Impl;/.test(text))problems.push("Impl left in "+n);
      body+=canonFix(text)+"\n\n";}}
  // imports
  body=ren(body);
  const code=body.replace(/\/\*\*[\s\S]*?\*\//g,"").replace(/\/\/.*$/gm,"").replace(/"[^"]*"/g,'""');
  const ids=new Set([...code.matchAll(/(?<![.\w])([A-Z]\w+)\b/g)].map(m=>m[1]));
  body=ren(body);const own=new Set(names.map(n=>REN[n]??n)); const std=new Set(["Promise","Omit","Extract","Exclude","Pick","Readonly","Record","From","Asked","T"]);
  const imp={};
  for(const n of ids){if(own.has(n)||std.has(n))continue; let pk=EXTRA[n]; if(!pk){const c=[...idx].filter(([k,v])=>v.includes(n)).map(x=>x[0]);const prev=srcImports[n]?.replace("-","/"); pk=c.length===1?c[0]:c.includes(prev)?prev:null; if(!pk){problems.push(`import ${n} for ${p.pkg}: ${c.join(", ")||"none"} (was ${prev})`);continue}
     if(c.length>1)report.push([p.pkg,"import "+n,pk+" of "+c.join(",")]);}
    if(!idx.get(pk)?.includes(n))problems.push(`${pk} lacks ${n}`);
    (imp[pk]??=[]).push(n);}
  const order=["found","kernel","intake","substrate","slice"]; void order;
  const imports=Object.keys(imp).sort((a,b)=>a.replace("/","-")<b.replace("/","-")?-1:1).map(k=>`import type { ${imp[k].sort((a,b)=>a.toLowerCase()<b.toLowerCase()?-1:1).join(", ")} } from "@civicsmith/${k.replace("/","-")}";`).join("\n");
  const text=headWrap(ren(p.head))+"\n\n"+imports+"\n"+body.replace(/\n{3,}/g,"\n\n").trimEnd()+"\n";
  const f=execFileSync("pnpm",["exec","biome","format","--stdin-file-path=packages/x/contract.ts"],{cwd:R,input:text,encoding:"utf8",maxBuffer:1e8});
  writeFileSync(PAPERS+p.file,f);
  // bound estimate
  const consts=[...f.matchAll(/^export declare const (\w+)/gm)].map(m=>m[1]);
  const add=consts.reduce((s,n)=>s+ (n.length*2+4+8+2) + (3+n.length+4) - 8,0)+ 12*40;
  // BIND: the contract as it will be once each constant has its code, taken from nine files of src/
  const files=9; const grp=[...Array(files)].map(()=>[]); consts.forEach((n,i)=>grp[Math.floor(i*files/consts.length)].push(n));
  const imps=grp.filter(g=>g.length).map((g,i)=>`import { ${g.map(n=>`${n} as ${n}Impl`).join(", ")} } from "./src/filenam${i}.ts";`).join("\n");
  const heads=f.lastIndexOf("import type"); const cut=f.indexOf("\n\n",f.indexOf(" from ",heads));
  const secs=f.slice(cut); const stm=secs.split(/(?=^export declare const )/m).map(x=>{const m=x.match(/^export declare const (\w+)/);if(!m)return x;const e=x.search(/;\n(?=\n|$)|;$/);return "export const "+x.slice("export declare const ".length,e)+` = ${m[1]}Impl`+x.slice(e)}).join("");
  const bound=execFileSync("pnpm",["exec","biome","format","--stdin-file-path=packages/x/contract.ts"],{cwd:R,input:f.slice(0,cut)+"\n"+imps+stm,encoding:"utf8",maxBuffer:1e8});
  console.log("  bound",Buffer.byteLength(bound)); writeFileSync(S+p.file+".bound",bound);
  const long=f.split("\n").filter(l=>l.length>120&&!/^\/\/ (canon:|\|)/.test(l.trim())&&!/^ \* {1,2}\|/.test(l)&&!/^\s*\/\/ canon/.test(l));
  console.log(p.file,"formatted",Buffer.byteLength(f),"bound~",Buffer.byteLength(f)+add,"items",names.length,"long",long.length);
}
// coverage
for(const k of ["docket","signing"])for(const b of src[k]){const pk=papers.filter(p=>p.source===k&&p.sections.some(s=>s[1].includes(b.name)));const g=papers.some(p=>p.source===k&&p.gone[b.name]);
  if(pk.length+(g&&!pk.length?1:0)!==1&&!(b.name==="RegistrationRefused"))problems.push(`coverage ${k}.${b.name}: ${pk.length} ${g}`);}
writeFileSync(S+"report.json",JSON.stringify(report,null,0)); writeFileSync(S+"keys.json",JSON.stringify([...keys]));
const cnt={};for(const [p,n,h] of report)if(!n.startsWith("import "))(cnt[p]??={})[h]=((cnt[p]??{})[h]??0)+1; console.log(JSON.stringify(cnt));
console.log(report.filter(r=>r[1].startsWith("import ")).map(r=>r.join(" ")).join("\n"));
console.log("PROBLEMS\n"+problems.join("\n"));
