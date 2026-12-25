import {readFileSync} from "node:fs";
const [f,...names]=process.argv.slice(2);
const L=readFileSync(f,"utf8").split("\n");
for(const n of names){const re=new RegExp(`^export (declare )?(const|type|function) ${n}\\b`);
const i=L.findIndex(l=>re.test(l)); if(i<0){console.log("?? "+n);continue}
let a=i;while(a>0&&L[a-1].trim()!=="")a--; let b=i; 
while(b<L.length-1&&!/^export |^\/\*\*|^\/\/ ----|^\/\/ canon|^$/.test(L[b+1]))b++;
console.log(L.slice(a,b+1).join("\n")+"\n");}
