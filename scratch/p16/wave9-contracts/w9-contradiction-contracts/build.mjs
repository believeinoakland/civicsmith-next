import fs from "node:fs"; import {parse} from "./parse.mjs"; import {LOWER,UPPER} from "./edits.mjs";
const D=new URL(".",import.meta.url).pathname, T=f=>fs.readFileSync(D+"new/"+f,"utf8").trimEnd().replace(/^\/\*\* [\s\S]*? \*\/$/gm,m=>wrap(m));
const {items}=parse(D+"source.ts"); const assign=JSON.parse(fs.readFileSync(D+"assign.json"));
const by=new Map(items.map(i=>[i.name,i])); const used=new Map(); const changed=[];
const declare=c=>{ // export const X: T = XImpl;  ->  export declare const X: T;
  if(!/^export const /.test(c)) return c;
  return c.replace(/^export const /,"export declare const ").replace(/\s*=\s*\w+Impl;$/,";");
};
const norm=s=>s.replace(/\n \*  ?/g," ").replace(/\s+/g," ");
function wrap(doc){ // reflows a doc comment to 120 columns, paragraph by paragraph
  const body=doc.replace(/^\/\*\* /,"").replace(/ \*\/$/,"").split("\n").map((l,i)=>i?l.replace(/^ \*  ?/,""):l);
  const paras=[]; let cur=null;
  body.forEach(l=>{ if(l.trim()===""||l.trim()==="*"){cur=null;paras.push(null);return;} if(/^\s*- /.test(l)||!cur){cur=[l];paras.push(cur);} else cur.push(l); });
  const out=[]; paras.forEach((p,pi)=>{ if(!p){out.push(" *");return;} const bullet=/^\s*- /.test(p[0]); const words=p.join(" ").trim().split(/\s+/);
    let line=(out.length===0?"/** ":" *  "); let first=true; for(const w of words){ const last=w===words.at(-1); const add=(first?"":" ")+w; if((line+add).length>120&&!first){out.push(line);line=" *  "+(bullet?"  ":"")+w;} else line+=add; first=false; } out.push(line); });
  let l=out.pop()+" */"; if(l.length>120){ const i=l.lastIndexOf(" ",l.length-4); out.push(l.slice(0,i)); l=" *  "+l.slice(i+1);} out.push(l); return out.join("\n");
}
function item(name,edits){
  const it=by.get(name); if(!it) throw new Error("no "+name); used.set(name,(used.get(name)??0)+1);
  let {comment,code}=it; code=declare(code); const e=edits[name];
  if(e){ changed.push([name,e.why]); const split=comment.indexOf(" */"); let doc=comment.slice(0,split+3), cites=comment.slice(split+3);
    let changedDoc=false;
    for(const [f,t] of e.e){ if(f.startsWith("// canon")){ if(cites.split(f).length!==2) throw new Error(name+" cite "+f); cites=cites.replace(f,()=>t); continue; }
      const bulletSafe=doc; const re=new RegExp(f.split(/\s+/).map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("(?:\\s|\\n \\*  )+")); if((bulletSafe.match(new RegExp(re,"g"))??[]).length!==1) throw new Error(name+": "+f); doc=doc.replace(re,()=>t); changedDoc=true; }
    for(const c of e.cut??[]){ const ps=doc.split("\n *\n"); const k=ps.filter(p=>!p.replace(/\n \*  /g," ").includes(c)); if(k.length!==ps.length-1) throw new Error("cut "+c); doc=k.join("\n *\n"); changedDoc=true; }
    if(changedDoc) doc=wrap(doc);
    for(const c of e.drop??[]){ const ls=cites.split("\n"); const k=ls.filter(l=>!l.startsWith(c)); if(k.length!==ls.length-1) throw new Error("drop"); cites=k.join("\n"); }
    comment=doc+cites;
    for(const [f,t] of e.code??[]){ if(code.split(f).length!==2) throw new Error(name+" code "+f); code=code.replace(f,()=>t); } }
  return (comment?comment+"\n":"")+code;
}
const JOIN=/^export type \w+ = "/;
function paper(head,imports,sections,edits){
  const out=[head,"",imports,""]; 
  for(const [title,parts] of sections){ out.push(`// ---- ${title} ----`,""); let prev=null; const order=items.map(i=>i.name); for(const p of parts){ if(typeof p==="string"){ if(prev!==null&&!by.get(p).blank&&order.indexOf(p)===order.indexOf(prev)+1) out.pop(); out.push(item(p,edits),""); prev=p; } else { out.push(p.raw,""); prev=null; } } }
  return out.join("\n").trimEnd()+"\n";
}
const seq=(from,to)=>{ const n=items.map(i=>i.name); return n.slice(n.indexOf(from),n.indexOf(to)+1); };
const UP=["RespectUnknown","CandidateClosed","CandidateTakenUp","SideNotHeld","NotStanding","RecommendationUnknown","CONTRADICTION_REBUILD","PAIRING_KEYS","EvidenceAsked"];
const low=new Set([...assign.lower.filter(n=>!UP.includes(n)),"JudgedNoConflict","QuoteAbsent"]);
const L=(f,t)=>seq(f,t).filter(n=>low.has(n)); const U=(f,t)=>seq(f,t).filter(n=>!low.has(n)||n==="ActRefused");
const NEW=n=>({raw:T(n)});
used.set("ContradictionStart",1);used.set("startContradiction",1);used.set("QuoteAbsent",1);
changed.push(["ContradictionStart","new handles, `opener`, `work` and `acquiring` gone"],["startContradiction","the hold beside the handle; feeds; observations; handing back"],["QuoteAbsent","moved down (`raiseCandidate` refuses it); told as a fact"]);
const lower=paper(T("lower-head.txt"),T("lower-imports.txt"),[
 ["binding",[...L("CONTRADICTION_PACKAGE","DemandKindReader"),NEW("start-type.txt"),"RegistrationRefused",NEW("start.txt"),...L("CONTRADICTION_PAGE_MAX","TEXT_MAX")]],
 ["the two sides",L("Side","SideShown")],
 ["what is compared, and how it is judged",L("PairingKey","JudgmentLabel")],
 ["how a candidate stands",[NEW("table.txt"),"Weight","CandidateState"]],
 ["a candidate, as it is shown",L("Raised","candidateHistory")],
 ["the marks on a side",L("SideMark","marksOn")],
 ["for `slice/contradiction-acts` alone",[NEW("acting.txt")]],
 ["a conflict with a record the member may not see",L("ConflictAsking","conflictResponses")],
 ["what members are told",["UnseenCode",NEW("unseen-items.txt")]],
 ["removing what may not be held",["ActRefused",...L("ExpungedWords","contradictionsExpungedUnderHold")]],
 ["for the packages above, and below",L("tensionsOn","restingReader")],
],LOWER);
const upper=paper(T("upper-head.txt"),T("upper-imports.txt"),[
 ["binding",[NEW("upper-binding.txt"),"CONTRADICTION_REBUILD",NEW("upper-start.txt")]],
 ["pairing",U("PAIRING_KEYS","pairsToCompare")],
 ["judging a pair",U("PairToJudge","flagCandidate")],
 ["whether the machine's work is measured",U("FALSE_CONFLICTS_MAX","registerMeasured")],
 ["what the machine recommends",U("RecommendationProposal","howJudgmentsFared")],
 ["what a member does with a candidate",[...U("ActRefused","WordsMissing"),"EvidenceAsked",...U("ShowsNothing","contradictionQuestion")]],
 ["what members are told",U("CandidateCode","CONTRADICTION_ITEMS")],
],UPPER);
for(const i of items){ const n=used.get(i.name)??0; if(n!==(i.name==="ActRefused"?2:1)) console.log("!!",i.name,n); }
for(const [n] of Object.entries({...LOWER,...UPPER})) if(!changed.some(c=>c[0]===n)) console.log("unused edit",n);
fs.writeFileSync(D+"lower.ts",lower); fs.writeFileSync(D+"upper.ts",upper);
fs.writeFileSync(D+"changed.json",JSON.stringify(changed,null,1));
console.log("items",items.length,"changed",changed.length,"unchanged",items.length-changed.length);
