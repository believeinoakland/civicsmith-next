import fs from "node:fs"; const f=process.argv[2]; const t=fs.readFileSync(f,"utf8");
const known=new Set([...t.matchAll(/^export (?:declare )?(?:const|type) (\w+)/gm)].map(m=>m[1])); for(const m of t.matchAll(/^(?:import|export) type \{([^}]*)\}/gm)) for(const n of m[1].split(",")) known.add(n.trim());
const codeText=t.replace(/\/\*[\s\S]*?\*\//g,"").replace(/^\s*\/\/.*$/gm,"");
const seen=new Set(); const flat=t.replace(/\n \*  ?/g," ").replace(/\n\/\/ /g," ");
for(const m of flat.matchAll(/`([A-Za-z_][\w.]*)`(?: of `([^`]+)`)?/g)) if(!m[2]&&!known.has(m[1])&&!new RegExp(`\\b${m[1]}\\b`).test(codeText)&&!seen.has(m[1])){seen.add(m[1]);console.log(m[1],"|",flat.slice(m.index-50,m.index+60).replace(/\n/g," "));}
