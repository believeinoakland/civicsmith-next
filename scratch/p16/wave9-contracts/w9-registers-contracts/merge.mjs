import fs from "node:fs"; import {parse} from "./items.mjs"; const s=new Map(parse(fs.readFileSync("shorter.ts","utf8")).map(i=>[i.name,i.text])); const drop=new Set(["Compared","ImportSeen"]);
fs.writeFileSync("new-registers.ts", parse(fs.readFileSync("new-registers.ts","utf8")).filter(i=>!drop.has(i.name)).map(i=>{const t=s.get(i.name); s.delete(i.name); return t??i.text}).join("\n\n")+"\n"+[...s.values()].join("\n\n"));
if(s.size) console.log([...s.keys()]);
