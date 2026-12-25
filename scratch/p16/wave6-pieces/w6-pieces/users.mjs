import fs from "node:fs";import {execSync} from "node:child_process";
const X={};for(const p of ["text","interpretation","acquisition"])X[p]=new Set([...fs.readFileSync(`packages/intake/${p}/contract.ts`,"utf8").matchAll(/^export (?:const|type) (\w+)/gm)].map(m=>m[1]));
const files=execSync(`grep -rlE '@civicsmith/intake-(text|interpretation|acquisition)"' packages tools apps 2>/dev/null --include=*.ts --include=*.tsx --exclude-dir=node_modules --exclude-dir=dist || true`).toString().trim().split("\n");
const miss={};
for(const f of files){if(/^packages\/intake\/(text|interpretation|acquisition)\//.test(f))continue;const t=fs.readFileSync(f,"utf8");for(const m of t.matchAll(/\{([^{}]*)\} from "@civicsmith\/intake-(text|interpretation|acquisition)"/g))for(let n of m[1].split(",")){n=n.trim().replace(/^type /,"").split(" as ")[0].trim();if(n&&!X[m[2]].has(n)){const where=Object.keys(X).filter(p=>X[p].has(n));(miss[`${m[2]}.${n} -> ${where}`]??=[]).push(f)}}}
console.log(files.length,"files");for(const [k,v] of Object.entries(miss))console.log(k,"|",[...new Set(v)].join(" "));
