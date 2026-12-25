// prints items by name from a contract-like file: node item.mjs file name...
import fs from "node:fs";
const [f,...names]=process.argv.slice(2);
const L=fs.readFileSync(f,"utf8").split("\n");
for(const n of names){let i=L.findIndex(l=>new RegExp(`^(export )?(declare )?(const|type|function) ${n}\\b`).test(l)||new RegExp(`^export (declare )?(const|type|function) ${n}\\b`).test(l));
 if(i<0){console.log(`!! ${n} none`);continue}
 let a=i;while(a>0&&/^(\/\*\*| \*|\/\/ canon|\/\/|\s+\*)/.test(L[a-1]))a--;
 let b=i;let d=0;for(;;b++){for(const c of L[b].replace(/"[^"]*"/g,"").replace(/=>/g,"")){if("({[<".includes(c))d++;if(")}]>".includes(c))d--}if(d<=0&&/;\s*$/.test(L[b]))break;if(b>i+150)break}
 console.log(L.slice(a,b+1).join("\n")+"\n")}
