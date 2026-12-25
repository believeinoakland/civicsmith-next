import {readFileSync} from "node:fs";
import {chunks} from "./items.mjs";
export const SRC=chunks(readFileSync(new URL("./source.ts",import.meta.url),"utf8")).filter(c=>c.name);
export const byName=new Map(SRC.map(c=>[c.name,c]));
// ---- a leading doc comment, unwrapped into blocks and wrapped again
export function parts(text){
  const m=/^\/\*\*([\s\S]*?)\*\/\n/.exec(text);
  let doc=null,rest=text;
  if(m){rest=text.slice(m[0].length);
    const ls=("  "+m[1]).split("\n").map(l=>l.replace(/^\s*\*? {0,2}/,"").replace(/\s+$/,""));
    doc=[];let cur=null;
    for(const l of ls){ if(!l.trim()){ if(cur!==null){doc.push(cur);doc.push("");} cur=null; continue;}
      if(/^- /.test(l)){ if(cur!==null)doc.push(cur); cur=l.trim(); continue;}
      cur=cur===null?l.trim():cur+" "+l.trim(); }
    if(cur!==null)doc.push(cur); while(doc.at(-1)==="")doc.pop();}
  const L=rest.split("\n");const canon=[];while(L[0]?.startsWith("// canon:"))canon.push(L.shift());
  return {doc:doc?doc.join("\n"):null,canon,code:L.join("\n")};
}
const W=120;
export function wrapDoc(doc){
  const out=[];let first=true;
  for(const block of doc.split("\n")){
    if(block===""){out.push(" *");continue;}
    const bullet=/^- /.test(block);let line="",ind=" *  ";const words=block.split(" ");
    let pre=first?"/** ":ind;first=false;
    for(const w of words){ const t=line?line+" "+w:w; if((pre+t).length>W){out.push(pre+line);pre=bullet?" *    ":ind;line=w;}else line=t;}
    out.push(pre+line);
  }
  const last=out.at(-1); if(last.length+3<=W)out[out.length-1]=last+" */";else out.push(" */");
  return out.join("\n");
}
export function join({doc,canon,code}){return (doc?wrapDoc(doc)+"\n":"")+canon.map(c=>c+"\n").join("")+code;}
export function rep(s,pairs,who){for(const [a,b] of pairs){const n=s.split(a).length-1;if(n!==1)throw new Error(`${who}: ${n} of «${a.slice(0,70)}»`);s=s.replace(a,()=>b);}return s;}
