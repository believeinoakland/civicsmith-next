import fs from "node:fs";let t=fs.readFileSync("packages/intake/text/contract.ts","utf8");const names=[];
t=t.replace(/later\(\s*"(\w+)",?\s*\)/g,(_,n)=>{names.push(n);return n+"Impl"});t=t.replace(/import \{ later \}[^\n]*\n/,`import {\n${names.sort().map(n=>`  ${n} as ${n}Impl,\n`).join("")}} from "./src/start.ts";\n`);
process.stdout.write(t);
