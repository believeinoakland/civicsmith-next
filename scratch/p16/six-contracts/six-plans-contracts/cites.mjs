import fs from "node:fs";import {items} from "./x.mjs";
const its=items(fs.readFileSync("out/slice-plans.ts","utf8"));const M={};let n=0;
for(const i of its)for(const m of i.text.matchAll(/^\/\/ canon:(\w{6}) — (.*)$/gm)){n++;(M[m[1]]??={t:m[2],i:[]}).i.push(i.name)}
console.log(n);for(const k in M)if(M[k].i.length>1)console.log(k,M[k].t.length+18,M[k].i.join(" "))
