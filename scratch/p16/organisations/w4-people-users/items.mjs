import {readFileSync as r} from "node:fs";
const ex=(t)=>{const s=new Map();for(const m of t.matchAll(/^export (?:declare )?(const|type|function) (\w+)/gm))s.set(m[2],m[1]);for(const m of t.matchAll(/^export (type )?\{([^}]*)\}( from "[^"]+")?/gm))for(const i of m[2].split(",").map(x=>x.trim()).filter(Boolean))s.set(i.split(" as ").pop().trim(),(m[1]?"type":"const")+" passed"+(m[3]??""));return s};
const o=ex(r("packages/substrate/organisations/contract.ts","utf8")),p=ex(r("docs/engineering/slices/splits/contracts/substrate-people.ts","utf8"));
for(const[k,v]of p)console.log(o.has(k)?"BOTH":"NEW ",k,"|",v,"|",o.get(k)??"");
