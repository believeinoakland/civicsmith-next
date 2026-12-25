import fs from "node:fs";
export function parse(file){ // -> [{name, text, section, exported}]
 const L=fs.readFileSync(file,"utf8").split("\n");let i=0;const out=[];let section="head";
 // skip head and imports
 while(i<L.length&&!/^\/\/ ---- /.test(L[i]))i++;
 let buf=[];
 while(i<L.length){const l=L[i];
  if(/^\/\/ ---- (.*) ----$/.test(l)){section=l.match(/^\/\/ ---- (.*) ----$/)[1];buf=[];i++;continue}
  if(l===""){ if(buf.length){throw new Error("loose comment near "+i+": "+buf[0])} i++;continue}
  if(/^(\/\*\*|\s\*|\/\/)/.test(l)){buf.push(l);i++;continue}
  const m=l.match(/^(export )?(declare )?(const|type|function) (\w+)/); if(!m){ if(/^export (type )?\{/.test(l)){while(!/;\s*$/.test(L[i]))i++;i++;buf=[];continue} throw new Error("? "+i+" "+l)}
  let d=0,j=i;for(;;j++){const s=L[j].replace(/\/\*\*.*?\*\//g,"").replace(/^\s*(\/\/|\/\*\*|\*).*$/,"").replace(/"[^"]*"/g,"").replace(/=>/g,"");for(const c of s){if("({[<".includes(c))d++;if(")}]>".includes(c))d--}if(d<=0&&/;\s*$/.test(s))break}
  out.push({name:m[4],text:[...buf,...L.slice(i,j+1)].join("\n"),section,exported:!!m[1]});buf=[];i=j+1}
 return out}
