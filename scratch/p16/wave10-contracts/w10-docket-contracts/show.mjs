import {readFileSync} from "node:fs";
const [f,...n]=process.argv.slice(2);const L=readFileSync(f,"utf8").split("\n\n");
for(const b of L)if(n.some(x=>new RegExp(`^export (declare )?(const|type) ${x}\\b`,"m").test(b)))console.log(b.replace(/^\/\/ canon.*\n/gm,"")+"\n");
