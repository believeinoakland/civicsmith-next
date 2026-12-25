import {readFileSync} from "node:fs";
for(const f of process.argv.slice(2)){const s=readFileSync(f,"utf8");let b=0,n=0;const names=[...s.matchAll(/^export declare const (\w+)/gm)].map(m=>m[1]);
for(const x of names){n++;b+=(x.length+7)-8+(2*x.length+12)}
console.log(f.split("/").pop(),Buffer.byteLength(s),"bound ~",Buffer.byteLength(s)+b+8*50,n)}
