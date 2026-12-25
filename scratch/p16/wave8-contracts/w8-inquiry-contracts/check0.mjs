import { readFileSync } from "node:fs"; import { items, drawing } from "./split.mjs";
const i = items(readFileSync("source.ts","utf8")); const d = drawing();
const all = Object.values(d).flat();
console.log(i.size, Object.fromEntries(Object.entries(d).map(([k,v])=>[k,v.length])), all.length, new Set(all).size);
console.log("not drawn", [...i.keys()].filter(k=>!all.includes(k)), "gone", all.filter(k=>!i.has(k)), "private", [...i.values()].filter(x=>!x.exported).map(x=>x.name));
