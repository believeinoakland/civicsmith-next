import fs from "node:fs"; const t=fs.readFileSync(process.argv[2],"utf8"); const files=Number(process.argv[3]); let n=0,add=0; 
const out=t.replace(/^export declare const (\w+)([\s\S]*?);(?=\n(?:\n|\/|e|$))/gm,(m,name,rest)=>{n++; add+=`  ${name} as ${name}Impl,\n`.length; return `export const ${name}${rest} = ${name}Impl;`;});
console.log(process.argv[2].split("/").pop(),Buffer.byteLength(t),"consts",n,"bound",Buffer.byteLength(out)+add+files*42);
