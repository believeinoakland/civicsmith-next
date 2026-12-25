import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {SRC,byName,parts,join,rep} from "./lib.mjs";
import {taken} from "./names.mjs";
import * as s from "./e.mjs"; import * as j from "./c.mjs"; import * as p from "./h.mjs";import {crossRefs} from "./cross.mjs";
const REPO="/home/user/w13-case-preparation-contracts", OUT=REPO+"/docs/engineering/slices/splits/contracts/";
const src=readFileSync("source.ts","utf8");
const SYM=new Map();
for(const m of src.matchAll(/import type \{([^}]*)\} from "(@civicsmith\/[^"]+)"/g))for(const x of m[1].split(",").map(x=>x.trim()).filter(Boolean))SYM.set(x,m[2]);
const add=(q,...l)=>l.forEach(x=>SYM.set(x,"@civicsmith/"+q));
add("kernel-store","OwnerRebuild","Transaction");add("kernel-authority","StakeReader","ProjectReader");add("substrate-norm-binding","NormBindings");

add("kernel-grammar","JsonValue");add("intake-gathering","Gathering");add("intake-withholding","WithholdingActs","RestingReader");add("intake-attestations","Attesting");add("intake-text","TextKeeping");
add("intake-sources","Attribution","SourceTold");
add("slice-question-reading","QuestionReading","Chain");add("slice-project-stances","ProjectStances","OpenedTo","LookAgain");
add("slice-renditions","Renditions","Carried");add("slice-review-copies","ReviewCopies","CoverReader","DraftWhole","Composed");
add("slice-case-drafts","DraftHolds");add("slice-docket-signing","DocketSigning");add("slice-public-docket","PublicDocket","OrderRef");
add("slice-publication","EditionRefusal","RemovedFrom");
add("slice-case-facts","Attestation","AttestationByDay","LeftVisible","Material","ShownGenuine");
const T=existsSync("titles.json")?JSON.parse(readFileSync("titles.json","utf8")):{};
const placed=new Map(),changes=[],keysSeen=new Set();
const wrapLines=(h)=>h.split("\n//\n").map(x=>{const w=x.split("\n").map(l=>l.replace(/^\/\/ ?/,"")).join(" ").split(" ");let o=[],l="//";for(const y of w){if((l+" "+y).length>120){o.push(l);l="// "+y;}else l+=" "+y;}o.push(l);return o.join("\n");}).join("\n//\n");
const norm=(t)=>t.replace(/\n \*  ?/g," ").replace(/\s+/g," ").trim();
const DECL=new Map();// item -> paper that declares it (for imports)
const lists=new Map();
const used=new Set([s,j,p].flatMap(P=>P.sections.flatMap(x=>x.items)));
for(const P of [s,j,p]){const names=[];
  for(const x of P.sections){const l=[];
    for(const it of x.items){
      if(it.startsWith("*")){for(const c of SRC)if(c.section===it.slice(1)&&!used.has(c.name))l.push(c.name);}
      else if(it.includes("<")){const [n,b]=it.split("<");if(l.indexOf(b)<0)throw new Error(it);l.splice(l.indexOf(b),0,n);}
      else l.push(it);}
    names.push([x.name,l]);for(const i of l)if(!P.priv.includes(i)&&i!=="RegistrationRefused")if(DECL.has(i))throw new Error("twice "+i);else DECL.set(i,P);}
  lists.set(P,names);}
const handle={[j.file]:["preparing: Preparing","checking: Checking"]};
for(const P of [s,j,p]){
  let body="";const local=new Set(),usedE=new Set();
  for(const [sn,l] of lists.get(P)){
    body+=`\n// ---- ${sn} ----\n`;
    const cm=P.comments[sn]&&P.comments[sn].split("\n//\n").map(x=>/^\/\/   /m.test(x)?x:wrapLines(x)).join("\n//\n"); if(cm)body+="\n"+cm+"\n"; 
    for(const n of l){local.add(n);let text;
      if(P.N[n]){ if(byName.has(n))throw new Error("new item bears a source name: "+n);if(taken.has(n))console.log("name taken:",n,taken.get(n).join("; "));
        text=join(parts(P.N[n].text.replace(/canon:([a-z0-9]{6}) — x$/gm,(m,k)=>`canon:${k} — ${T[k]??"?"}`)));changes.push({paper:P.file,item:n,kind:P.N[n].from?`from ${P.N[n].from}`:"new",why:P.N[n].why});
        if(P.N[n].from)placed.set(P.N[n].from,[...(placed.get(P.N[n].from)??[]),P.file+" (as "+n+")"]);}
      else {const c=byName.get(n);if(!c)throw new Error("no such item "+n);placed.set(n,[...(placed.get(n)??[]),P.file]);text=c.text;let why=null;
        const h=handle[P.file];if(h&&text.includes(h[0])){text=text.replace(h[0],h[1]);why="its handle is this package's";}
        const e=P.E[n];
        if(e){usedE.add(n);if(!e.shared){
          const q=parts(text);const was={...q};
          if(e.make)q.doc=e.make(q.doc);
          if(e.docAll!=null)q.doc=e.docAll; if(e.doc)q.doc=rep(q.doc,e.doc,n);
          for(const k of e.canonDel??[]){const b=q.canon.length;q.canon=q.canon.filter(x=>!x.startsWith("// canon:"+k+" "));if(q.canon.length!==b-1)throw new Error(n+": no "+k);}
          for(const k of e.canonAdd??[])q.canon.push(`// canon:${k} — ${T[k]??"?"}`);
          if(e.codeAll)q.code=e.codeAll; if(e.codeRep)q.code=rep(q.code,e.codeRep,n);
          text=q.doc===was.doc?[text.slice(0,text.indexOf("*/")+3),...q.canon.map(x=>x+"\n"),q.code].join(""):join(q);why=(why?why+"; ":"")+e.why;}}
        if(why)changes.push({paper:P.file,item:n,kind:"changed",why});else if(norm(text)!==norm(c.text))throw new Error("changed unsaid "+n);
      }
      const sc=byName.get(n);const blank=P.N[n]||src.includes("\n\n"+sc.text);
      text=crossRefs(text,n,P,DECL,[s,j,p],changes);body+=(blank||body.endsWith("----\n")||(cm&&n===l[0])?"\n":"")+text+"\n";
    }}
  for(const k of Object.keys(P.E))if(!usedE.has(k))throw new Error(P.file+": unused edit "+k);
  for(const k of Object.keys(P.N))if(!local.has(k))throw new Error(P.file+": unused new "+k);
  const code=body.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\/\/.*$/gm,"").replace(/"[^"]*"/g,'""');
  const ids=new Set(code.match(/\b[A-Za-z][A-Za-z0-9_]*\b/g));const by=new Map();
  for(const id of ids){if(local.has(id))continue;
    let q=null;const D=DECL.get(id);
    if(D&&D!==P&&/^[A-Z]/.test(id))q="@civicsmith/"+D.file;else q=SYM.get(id);
    if(!q){if(/^[A-Z][a-z]/.test(id)&&!["Promise","Omit","Pick","Exclude","Extract","ReadonlyMap","Readonly","Record","On","Partial","Uint8Array","Place","CheckRow","Met"].includes(id))console.log(P.file,"unknown",id);continue;}
    by.set(q,[...(by.get(q)??[]),id]);}
  const imports=[...by].sort((x,y)=>x[0]<y[0]?-1:1).map(([q,l])=>`import type { ${l.sort((x,y)=>x.toLowerCase()<y.toLowerCase()?-1:1).join(", ")} } from "${q}";`).join("\n");
  const full=P.head.split("\n//\n").map(x=>/^\/\/   /m.test(x)?x:wrapLines(x)).join("\n//\n")+"\n\n"+imports+"\n"+body;
  const out=execFileSync(REPO+"/node_modules/.bin/biome",["format",`--stdin-file-path=packages/x/contract.ts`],{input:full,cwd:REPO,encoding:"utf8",maxBuffer:1e8});
  writeFileSync((process.argv.includes("-w")?OUT:"out/")+P.file+".ts",out);
  for(const m of out.matchAll(/canon:([a-z0-9]{6}) — (.*)/g)){keysSeen.add(m[1]);if(T[m[1]]!==m[2])console.log("title",P.file,m[1],m[2],"|",T[m[1]]);}
  const long=out.split("\n").filter(l=>l.length>120&&!l.includes("canon:")&&!src.includes(l));if(long.length)console.log(P.file,"long",long);
  const sz={};let cur="head";for(const l of out.split("\n")){const m=/^\/\/ ---- (.*) ----$/.exec(l);if(m)cur=m[1];sz[cur]=(sz[cur]??0)+Buffer.byteLength(l)+1;}
  const vals=[...out.matchAll(/^export declare const (\w+)/gm)].map(m=>m[1]);let bind=0;for(const v of vals)bind+=`  ${v}Impl,\n`.length+` = ${v}Impl`.length-"declare ".length;
  console.log(P.file,Buffer.byteLength(out),"values",vals.length,"bound about",Buffer.byteLength(out)+bind+400,JSON.stringify(sz));
}
writeFileSync("keys.txt",[...keysSeen].join(","));
const miss=SRC.filter(c=>!placed.has(c.name)).map(c=>c.name),many=[...placed].filter(([,v])=>v.length>1);
console.log("source items",SRC.length,"in no paper:",miss.join(", ")||"none");
console.log("in several:");for(const [n,v] of many)console.log("  ",n,"->",v.join("; "));
const counts={};for(const [n,v] of placed)if(v.length===1)counts[v[0]]=(counts[v[0]]??0)+1;console.log(counts);
const dr=readFileSync(REPO+"/docs/engineering/slices/splits/case-preparation.md","utf8");const D={};for(const P of [s,j,p]){const h="### `"+P.file.replace("slice-","slice/")+"`:";const x=dr.slice(dr.indexOf(h)+5).split("\n### ")[0];for(const l of x.split("\n"))if(/^- .*\(\d+\): /.test(l))for(const m of l.replace(/^- .*?\): /,"").matchAll(/`(\w+)`/g))D[m[1]]=P.file;}
console.log("drawing",Object.keys(D).length,"not on main:",Object.keys(D).filter(x=>!byName.has(x)).join(",")||"none","| not in the drawing:",SRC.filter(c=>!D[c.name]).map(c=>c.name).join(",")||"none");
console.log("elsewhere than drawn:",[...placed].filter(([n,v])=>v.length===1&&D[n]&&v[0].split(" ")[0]!==D[n]).map(([n,v])=>`${n}: ${D[n]} -> ${v[0]}`).join("; ")||"none");
writeFileSync("changes.json",JSON.stringify(changes,null,1));
if(process.argv.includes("-c"))for(const P of [s,j,p]){const l=changes.filter(c=>c.paper===P.file);console.log("\n"+P.file,l.length);for(const c of l)console.log("  ",c.item,"["+c.kind+"]",c.why);}
