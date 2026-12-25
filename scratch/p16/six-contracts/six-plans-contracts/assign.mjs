import fs from "node:fs";import {items} from "./lib.mjs";import * as Lo from "./lower.mjs";
const B=s=>Buffer.byteLength(s);let out="";const U=new Set(Lo.UP),G=new Set(Lo.GONE_LOWER);
for(const [t,f] of [["slice/plans",i=>!U.has(i.name)&&!G.has(i.name)],["slice/plan-replies",i=>U.has(i.name)]]){const my=items.filter(f);out+=`\n## \`${t}\`\n\n`;let secs=[...new Set(my.map(i=>i.sec))];
 for(const s of secs){const x=my.filter(i=>i.sec===s);out+=`- **${s}** (${x.length}; ${x.reduce((n,i)=>n+B(i.raw)+1,0).toLocaleString("en-US")}${s===secs[0]?" bytes":""}): ${x.map(i=>"`"+i.name+"`"+(i.name==="readPlan"?" (now `readActionPlan`)":"")).join(", ")}\n`}
 console.log(t,my.length,my.reduce((n,i)=>n+B(i.raw)+1,0))}
fs.writeFileSync("out/assign.md",out);
