// usage: node item.mjs file name...   prints an item with its comment from a contract or paper
import fs from "node:fs"; const [f,...names]=process.argv.slice(2);
const L=fs.readFileSync(f,"utf8").split("\n");
for(const n of names){ const i=L.findIndex(l=>new RegExp(`^(export )?(declare )?(const|type|function) ${n}\\b|^export (declare )?(const|type) ${n}\\b`).test(l)); if(i<0){console.log("!! none "+n);continue;}
 let s=i; while(s>0 && (/^\s*(\/\/|\*|\/\*\*| \*)/.test(L[s-1]) && !/^\/\/ ----/.test(L[s-1]))) s--; let e=i; let d=0; for(;;e++){ if(e>=L.length)break; if(e>i && (L[e].trim()===""|| /^(\/\*\*|export |\/\/ )/.test(L[e]))) break;} console.log(L.slice(s,e).join("\n")+"\n"); }
