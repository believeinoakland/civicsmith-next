import {parse} from "./parse.mjs"; import fs from "node:fs";
const {items}=parse(new URL("./source.ts",import.meta.url).pathname);
const d=fs.readFileSync("/home/user/w9-contradiction-contracts/docs/engineering/slices/splits/contradiction.md","utf8");
const [,lo,up]=d.split("### `slice/contradiction"); const names=t=>[...t.matchAll(/`(\w+)` \d+/g)].map(m=>m[1]);
const L=names(lo),U=names(up); const all=new Set([...L,...U]);
console.log(items.length,items.filter(i=>i.exported).length,L.length,U.length);
console.log("not in drawing",items.filter(i=>!all.has(i.name)).map(i=>i.name)); const have=new Set(items.map(i=>i.name)); console.log("gone",[...all].filter(n=>!have.has(n)));
fs.writeFileSync(new URL("./assign.json",import.meta.url).pathname,JSON.stringify({lower:L,upper:U}));
