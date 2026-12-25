import {readFileSync} from "node:fs"; const D="/home/user/w4-norms-contracts/docs/engineering/slices/splits/contracts/";
const u=Object.fromEntries(["0yyrwd","p3t6zb","5zrp9d"].map(k=>[k,new Set(readFileSync(`under-${k}.txt`,"utf8").split("\n").filter(Boolean))]));
const groups=process.argv.slice(2).map(g=>[g,new Set(readFileSync(`under-${g}.txt`,"utf8").split("\n").filter(Boolean))]);
for(const p of ["substrate-norms","substrate-norm-binding"]){const c=new Set([...readFileSync(D+p+".ts","utf8").matchAll(/canon:([a-z0-9]{6})/g)].map(m=>m[1]));
 console.log(p,c.size,Object.fromEntries(Object.entries(u).map(([k,s])=>[k,[...c].filter(x=>s.has(x)).length])),"5zrp9d:",[...c].filter(x=>u["5zrp9d"].has(x)).join(" "),"| p3t6zb:",[...c].filter(x=>u["p3t6zb"].has(x)).join(" "),"| neither:",[...c].filter(x=>!u["0yyrwd"].has(x)&&!u["p3t6zb"].has(x)&&!u["5zrp9d"].has(x)).join(" "));
 for(const [g,s] of groups){const h=[...c].filter(x=>s.has(x)); if(h.length)console.log("   ",g,h.length,h.join(" "));}}
