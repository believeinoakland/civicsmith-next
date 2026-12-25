S=/tmp/claude-0/s/952222146101/scratchpad/wave9-contracts/w9-contradiction-contracts; cd $S; node imports.mjs go 2>/dev/null
cat > bound.mjs <<'X'
import fs from "node:fs"; const t=fs.readFileSync(process.argv[2],"utf8"); const files=Number(process.argv[3]); let n=0,add=0; 
const out=t.replace(/^export declare const (\w+)([\s\S]*?);(?=\n(?:\n|\/|e|$))/gm,(m,name,rest)=>{n++; add+=`  ${name} as ${name}Impl,\n`.length; return `export const ${name}${rest} = ${name}Impl;`;});
console.log(process.argv[2].split("/").pop(),Buffer.byteLength(t),"consts",n,"bound",Buffer.byteLength(out)+add+files*42);
X
cd /home/user/w9-contradiction-contracts; for f in lower upper; do pnpm exec biome format --stdin-file-path=packages/slice/contradiction/contract.ts < $S/$f.ts 2>/dev/null > $S/$f.fmt.ts; node $S/bound.mjs $S/$f.fmt.ts 12 2>/dev/null; done
