import fs from "node:fs"; import {reflow} from "./reflow.mjs";
const P="/home/user/w8-following-contracts/docs/engineering/slices/splits/contracts/";
const R="slice-follow-readings",F="slice-following",W="slice-watches";
const T=" ";// comment edits: [file, old, new]
const c=[
[R,"it is judged after the copy, and against it. It stays held,","it is judged after the copy, and against it. The copy stays held,"],
[R,"it serves only an application's shell; what it serves is held","it serves only an application's shell, or a page that no browser could show; what it serves is held"],
[R,"was expunged before it was judged (`version_removed`).","was expunged before it was judged (`version_removed`). A reading cut before any look of it was judged counts for nothing in this."],
[R,"`null` while the last settled reading read any address, or none is settled.","`null` while none is settled, or the last read any address."],
];
const code=[];
const s={}; const get=f=>s[f]??=fs.readFileSync(P+f+".ts","utf8");
const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
for(const [f,a,b] of c){ const re=new RegExp(a.split(/\s+/).map(esc).join("(?:\\s+\\*\\s+|\\s+)"),"g"); const m=[...get(f).matchAll(re)]; if(m.length!==1){console.log("FOUND",m.length,f,a.slice(0,70));continue;}
  const i=m[0].index, t=s[f]; const st=t.lastIndexOf("/**",i), en=t.indexOf("*/",i)+2; let cm=t.slice(st,i)+b+t.slice(i+m[0][0].length,en); s[f]=t.slice(0,st)+reflow(cm)+t.slice(en); }
for(const [f,a,b] of code){ if(get(f).split(a).length!==2){console.log("CODE",f,a);continue;} s[f]=s[f].replace(a,()=>b);}
{ const t=s[R]; const i=t.indexOf("Takes a follow of a policy portal, which entries"); const st=t.lastIndexOf("/**",i),en=t.indexOf("*/",i)+2; s[R]=t.slice(0,st)+reflow(t.slice(st,en))+t.slice(en);
 const j=s[R].indexOf("What a reading serves now: a project"); const u=s[R]; const s2=u.lastIndexOf("/**",j),e2=u.indexOf("*/",j)+2; s[R]=u.slice(0,s2)+reflow(u.slice(s2,e2))+u.slice(e2);}
if(process.argv[2]) for(const [f,t] of Object.entries(s)) fs.writeFileSync(P+f+".ts",t);
