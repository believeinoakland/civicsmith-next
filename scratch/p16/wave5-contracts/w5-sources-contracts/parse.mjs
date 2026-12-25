import {readFileSync} from "node:fs";
export function parse(file){
  const lines=readFileSync(file,"utf8").split("\n");
  const items=[];let section="head";let buf=[];let i=lines.findIndex(l=>l.startsWith("// ---- "));
  for(;i<lines.length;i++){
    const l=lines[i];
    if(l.startsWith("// ---- ")){section=l.slice(8,-5);buf=[];continue}
    if(l===""){ if(!buf.length||!buf.some(x=>x.startsWith("export"))) {buf=[]} ;continue}
    // item: starts with comment or export
    let start=i;const t=[];
    // leading comments
    while(lines[i].startsWith("/**")||lines[i].startsWith(" *")||lines[i].startsWith("//")){t.push(lines[i]);i++}
    if(!lines[i].startsWith("export")) throw new Error("?? "+(i+1)+lines[i]);
    const m=/^export (?:declare )?(?:const|type) (\w+)/.exec(lines[i]);
    // body until line ending with ; at depth 0
    let depth=0;
    for(;;i++){const s=lines[i];t.push(s);
      const c=s.replace(/^\s*(\/\*\*| \*|\/\/).*$/,"").replace(/"[^"]*"/g,"");
      for(const ch of c.replace(/=>/g,"")) {if("{([<".includes(ch))depth++;if("})]>".includes(ch))depth--}
      if(depth===0&&/;$/.test(c)) break;}
    items.push({name:m[1],section,text:t.join("\n"),line:start+1});
  }
  return items;
}
export function assignment(md){
  const s=readFileSync(md,"utf8").split("## Every item, by piece")[1];
  const map=new Map();let p=null;
  for(const l of s.split("\n")){const h=/^### `(intake\/\w+)`/.exec(l);if(h)p=h[1];
    const m=/^- \*\*.+?\*\* \(\d+\): (.+)$/.exec(l);if(m)for(const n of m[1].split(", "))map.set(n.trim(),p)}
  return map;}
