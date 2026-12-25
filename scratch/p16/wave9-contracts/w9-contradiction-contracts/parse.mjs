// Cuts a contract into its head, imports and items (each with its comment lines), by section.
import fs from "node:fs";
export function parse(file){
  const L=fs.readFileSync(file,"utf8").split("\n"); const items=[]; let section=null; const head=[]; let i=0;
  while(i<L.length && !L[i].startsWith("import ") && !L[i].startsWith("// ----")) head.push(L[i++]);
  while(i<L.length && !L[i].startsWith("// ----")) i++;
  let pend=[], blank=true;
  for(;i<L.length;){
    const l=L[i];
    if(l.startsWith("// ---- ")){ section=l.replace(/^\/\/ ---- (.*) ----$/,"$1"); i++; continue; }
    if(l.trim()===""){ blank=true; if(pend.length && pend.some(x=>!x.startsWith("//"))) throw new Error("loose comment at "+i+": "+pend[0]); pend=[]; i++; continue; }
    if(/^(\/\/|\/\*\*| \*)/.test(l)){ pend.push(l); i++; continue; }
    const m=l.match(/^(?:export )?(?:declare )?(?:const|type) (\w+)/); if(!m) throw new Error("what is "+i+": "+l);
    const code=[l]; i++;
    while(i<L.length && L[i]!=="" && !/^(export |type |\/\*\*|\/\/ )/.test(L[i])){ code.push(L[i]); i++; }
    items.push({name:m[1],section,exported:l.startsWith("export"),comment:pend.join("\n"),code:code.join("\n"),blank}); pend=[]; blank=false;
  }
  return {head:head.join("\n"),items};
}
