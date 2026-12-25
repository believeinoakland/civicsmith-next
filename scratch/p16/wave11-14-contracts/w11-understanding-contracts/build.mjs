import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {SRC,byName,parts,join,rep} from "./lib.mjs";
import {chunks} from "./items.mjs";
import * as u from "./u.mjs"; import * as r from "./r.mjs"; import * as a from "./a.mjs";
const REPO="/home/user/w11-understanding-contracts", OUT=REPO+"/docs/engineering/slices/splits/contracts/";
const src=readFileSync("source.ts","utf8");
// symbol -> package, from the source's imports, then what moved or is new
const SYM=new Map();
for(const m of src.matchAll(/import type \{([^}]*)\} from "(@civicsmith\/[^"]+)"/g))for(const s of m[1].split(",").map(x=>x.trim()).filter(Boolean))SYM.set(s,m[2]);
const add=(p,...s)=>s.forEach(x=>SYM.set(x,"@civicsmith/"+p));
add("kernel-store","OwnerRebuild"); add("kernel-authority","HiddenReader","NotAParticipant","NotJoined");
add("intake-withholding","WithholdingActs","RestingReader"); add("substrate-interest-checks","InterestChecks"); add("substrate-patterns","Patterns");
add("slice-question-reading","QuestionReading"); add("slice-docket-signing","DocketSigning"); add("slice-public-docket","PublicDocket"); add("substrate-calendar","Calendar");
const uItems=new Set(["Written","Wording","Moved","TextMalformed","PositionMalformed","UnderstandingPage","NothingThere","DemandKindReader","DemandKindUnlisted","NoticedKey","SourceTaken","Understanding"]);
const canonT=existsSync("titles.json")?JSON.parse(readFileSync("titles.json","utf8")):{};
const placed=new Map(),changes=[];const keysSeen=new Set();
const wrapLines=(h)=>h.split("\n//\n").map(x=>{const w=x.split("\n").map(l=>l.replace(/^\/\/ ?/,"")).join(" ").split(" ");let o=[],l="//";for(const y of w){if((l+" "+y).length>120){o.push(l);l="// "+y;}else l+=" "+y;}o.push(l);return o.join("\n");}).join("\n//\n");
const align=(t)=>{const L=t.split("\n"),o=[];let i=0;while(i<L.length){if(!L[i].startsWith("//   ")){o.push(L[i++]);continue;}
  const b=[];while(i<L.length&&L[i].startsWith("//   "))b.push(L[i++]);
  const rows=b.map(l=>{const ind=/^\/\/ +/.exec(l)[0];const c=l.slice(ind.length).split(/ {2,}/);c[0]=ind+c[0];return c;});
  const n=Math.max(...rows.map(r=>r.length));const w=[];for(let k=0;k<n-1;k++)w[k]=Math.max(...rows.filter(r=>r.length>k+1).map(r=>r[k].length));
  for(const r of rows)o.push(r.map((c,k)=>k<r.length-1?c.padEnd(w[k]+2):c).join(""));}return o.join("\n");};
const norm=(t)=>t.replace(/\n \*  ?/g," ").replace(/\s+/g," ").trim();
for(const P of [u,r,a]){
  let body="";const local=new Set();
  const names=[];
  for(const s of P.sections){const l=[];let tail=[];
    for(const it of s.items){
      if(it.startsWith("*")){for(const c of SRC)if(c.section===it.slice(1)&&!(c.name==="SourceTaken"))l.push(c.name);}
      else if(it.includes("<")){const [n,b]=it.split("<");l.splice(l.indexOf(b),0,n);}
      else l.push(it);}
    names.push([s.name,l]);}
  for(const [sn,l] of names){
    body+=`\n// ---- ${sn} ----\n`;
    if(P.comments[sn])body+="\n"+align(P.comments[sn])+"\n";
    for(const n of l){local.add(n);
      let text;
      if(P.N[n]){ if(byName.has(n))throw new Error("new item bears a source name: "+n); text=join(parts(P.N[n].text)); changes.push({paper:P.file,item:n,kind:P.N[n].from?`from ${P.N[n].from}`:"new",why:P.N[n].why}); if(P.N[n].from){const w=P.N[n].from;placed.set(w,[...(placed.get(w)??[]),P.file+" (as "+n+")"]);} }
      else {const c=byName.get(n);if(!c)throw new Error("no such item "+n);placed.set(n,[...(placed.get(n)??[]),P.file]);text=c.text;
        const e=P.E[n];
        if(e&&!e.shared){let t=text; if(e.raw)t=rep(t,e.raw,n);
          const p=parts(t);const was={...p};
          if(e.docAll!==undefined)p.doc=e.docAll; if(e.doc)p.doc=rep(p.doc,e.doc,n);
          if(e.canonDel)for(const k of e.canonDel){const b=p.canon.length;p.canon=p.canon.filter(x=>!x.startsWith("// canon:"+k+" "));if(p.canon.length!==b-1)throw new Error(n+": no "+k);}
          if(e.canonAdd)for(const k of e.canonAdd)if(!p.canon.some(x=>x.includes(k)))p.canon.push(`// canon:${k} — ${canonT[k]??"?"}`);
          if(e.codeAll)p.code=e.codeAll; if(e.codeRep)p.code=rep(p.code,e.codeRep,n);
          text=p.doc===was.doc?[t.slice(0,t.indexOf("*/")+3),...p.canon.map(x=>x+"\n"),p.code].join(""):join(p);
          if(norm(text)!==norm(c.text))changes.push({paper:P.file,item:n,kind:"changed",why:e.why});
        }}
      if(/canon:mtb4xp — A published edition is deleted where/.test(text))throw new Error("old title "+n);
      const sc=byName.get(n);const blank=P.N[n]?true:(sc.section===undefined||src.includes("\n\n"+sc.text));
      body+=(blank||body.endsWith("----\n")||(P.comments[sn]&&n===l[0])?"\n":"")+text+"\n";
    }}
  // imports
  const code=body.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\/\/.*$/gm,"").replace(/"[^"]*"/g,'""');
  const ids=new Set(code.match(/\b[A-Z][A-Za-z0-9]*\b/g));const by=new Map();
  for(const id of ids){if(local.has(id))continue;
    let p=SYM.get(id); if(P!==u&&uItems.has(id))p="@civicsmith/slice-understanding";
    if(!p){if(!["Promise","Omit","Pick","Exclude","Extract","ReadonlySet","ReadonlyMap","Readonly","Record","T","M","I","HYP","ASP","GOAL"].includes(id)&&!/^[A-Z_0-9]+$/.test(id))console.log(P.file,"unknown",id);continue;}
    by.set(p,[...(by.get(p)??[]),id]);}
  const imports=[...by].sort((x,y)=>x[0]<y[0]?-1:1).map(([p,l])=>`import type { ${l.sort((x,y)=>x.toLowerCase()<y.toLowerCase()?-1:1).join(", ")} } from "${p}";`).join("\n");
  const full=wrapLines(P.head)+"\n\n"+imports+"\n"+body;
  const out=execFileSync(REPO+"/node_modules/.bin/biome",["format",`--stdin-file-path=packages/slice/understanding/contract.ts`],{input:full,cwd:REPO,encoding:"utf8",maxBuffer:1e8});
  writeFileSync(OUT+P.file+".ts",out);
  for(const m of out.matchAll(/canon:([a-z0-9]{6}) — (.*)/g)){keysSeen.add(m[1]);if(canonT[m[1]]&&canonT[m[1]]!==m[2])console.log("title differs",P.file,m[1],m[2],"|",canonT[m[1]]);}
  const long=out.split("\n").filter(l=>l.length>120&&!l.includes("canon:")&&!src.includes(l));if(long.length)console.log(P.file,"long",long);
  const L=out.split("\n");let sz={},cur="head";for(const l of L){const m=/^\/\/ ---- (.*) ----$/.exec(l);if(m)cur=m[1];sz[cur]=(sz[cur]??0)+Buffer.byteLength(l)+1;}
  // binding: import lines of each value and ` = xImpl`
  const vals=[...out.matchAll(/^export declare const (\w+)/gm)].map(m=>m[1]);
  let bind=0;for(const v of vals){bind+=`import { ${v}Impl } from "./src/x.ts";`.length*0+`  ${v}Impl,\n`.length+` = ${v}Impl`.length-"declare ".length;}
  console.log(P.file,Buffer.byteLength(out),"values",vals.length,"bound about",Buffer.byteLength(out)+bind+400,JSON.stringify(sz));
}
writeFileSync("keys.txt",[...keysSeen].join(","));
const miss=SRC.filter(c=>!placed.has(c.name)).map(c=>c.name),many=[...placed].filter(([,v])=>v.length>1);
console.log("source items",SRC.length,"in no paper:",miss.join(", ")||"none");
console.log("in several:");for(const [n,v] of many)console.log("  ",n,"->",v.join("; "));
const counts={};for(const [n,v] of placed)if(v.length===1&&!v[0].includes("(as"))counts[v[0]]=(counts[v[0]]??0)+1;console.log(counts);
writeFileSync("changes.json",JSON.stringify(changes,null,1));
if(process.argv[2]==="-c"){for(const P of ["slice-understanding","slice-reevaluation","slice-aspirations"]){const l=changes.filter(c=>c.paper===P);console.log("\n"+P,l.length,"changed or new");for(const c of l)console.log("  ",c.item,"["+c.kind+"]",c.why);}}
