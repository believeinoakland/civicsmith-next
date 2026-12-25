import fs from "node:fs";
export function parse(text){
  const lines=text.split("\n"); const items=[]; let section=null; let i=0; let start=-1;
  // skip head and imports: begin at first section marker
  while(i<lines.length && !/^\/\/ ---- .* ----$/.test(lines[i])) i++;
  const head=lines.slice(0,i).join("\n");
  while(i<lines.length){
    const m=/^\/\/ ---- (.*) ----$/.exec(lines[i]);
    if(m){section=m[1];i++;continue;}
    if(lines[i].trim()===""){i++;continue;}
    const s=i;
    while(!/^export /.test(lines[i])) { i++; if(i>=lines.length) throw Error("no export after "+lines[s]); if(lines[i]?.trim()==="") throw Error("gap at "+i+" "+lines[s]); }
    const name=/^export (?:declare )?(?:type|const) ([A-Za-z_0-9]+)/.exec(lines[i])?.[1]; if(!name) throw Error("name? "+lines[i]);
    let depth=0;
    for(;;i++){ const l=lines[i].replace(/"(?:[^"\\]|\\.)*"/g,'""').replace(/\/\/.*$/,"");
      for(const c of l){ if("([{".includes(c))depth++; if(")]}".includes(c))depth--; }
      if(depth===0 && l.trimEnd().endsWith(";")) break; if(i>=lines.length) throw Error("end? "+name); }
    items.push({name,section,text:lines.slice(s,i+1).join("\n")}); i++;
  }
  return {head,items};
}
export const declared=(t)=>t.replace(/^export const (\w+)/m,"export declare const $1").replace(/\s*= \w+Impl;$/,";");
