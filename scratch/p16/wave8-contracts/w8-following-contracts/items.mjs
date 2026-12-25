// parse a contract into head, imports, sections and items (each with its leading comment)
import fs from "node:fs";
export function parse(src){
  const lines=src.split("\n"); const items=[]; let section=""; let buf=[]; let i=0; let start=0;
  while(i<lines.length){
    const l=lines[i];
    if(/^import /.test(l)){ while(!/;\s*$/.test(lines[i])) i++; i++; buf=[]; continue; }
    const s=l.match(/^\/\/ ---- (.*) ----$/); if(s){section=s[1];buf=[];i++;continue;}
    if(/^\s*$/.test(l)){buf=[];i++;continue;}
    const e=l.match(/^export (?:declare )?(?:const|type|function|interface) (\w+)/);
    if(e){ const from=i-buf.length; let j=i+1; while(j<lines.length && !/^(\/\*\*|\/\/|export |$)/.test(lines[j])) j++;
      items.push({name:e[1],section,line:from+1,text:lines.slice(from,j).join("\n")}); buf=[]; i=j; continue; }
    if(/^export (type )?\{/.test(l)){let j=i; while(!/;\s*$/.test(lines[j]))j++; items.push({name:"PASSED:"+lines.slice(i,j+1).join(" "),section,line:i+1,text:lines.slice(i-buf.length,j+1).join("\n")});buf=[];i=j+1;continue;}
    buf.push(l); i++;
  }
  return items;
}
if(process.argv[1].endsWith("items.mjs")){
  const [f,cmd,...a]=process.argv.slice(2); const it=parse(fs.readFileSync(f,"utf8"));
  if(cmd==="ls") console.log(it.map(x=>`${x.section} | ${x.name.slice(0,200)} ${x.text.length}`).join("\n"));
  if(cmd==="get") console.log(it.filter(x=>a.includes(x.name)).map(x=>x.text).join("\n\n"));
}
