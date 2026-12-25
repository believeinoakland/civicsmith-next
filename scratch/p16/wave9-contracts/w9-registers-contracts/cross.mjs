import fs from "node:fs"; import {parse} from "./items.mjs"; const P="/home/user/w9-registers-contracts/docs/engineering/slices/splits/contracts/";
const F=["found-register-files","slice-registers","slice-register-imports"]; const own=new Map(); const its={};
for(const f of F){its[f]=parse(fs.readFileSync(P+f+".ts","utf8")); for(const i of its[f]) if(!i.name.startsWith("PASSED")) own.set(i.name,[...(own.get(i.name)??[]),f]);}
const passed={"slice-registers":["RegisterForm","AddressKept","ADDRESS_LEFT_OUT","PHONE_LEFT_OUT","UseLimit"],"slice-register-imports":["InterestTurn"]};
for(const f of F) for(const i of its[f]){ const c=(i.text.match(/\/\*\*[\s\S]*?\*\//g)??[]).join("\n").replace(/\n\s*\*/g," "); const miss=[];
 for(const m of c.matchAll(/`(\w+)(?:\.\w+)*`/g)){ const o=own.get(m[1]); if(!o||o.includes(f)||passed[f]?.includes(m[1])) continue; const near=c.slice(Math.max(0,m.index-60),m.index+m[0].length+70); if(!new RegExp(o[0].replace("-","/").replace("-","-")).test(near)) miss.push(m[1]); }
 if(miss.length) console.log(f,i.name,[...new Set(miss)].join(",")); }
