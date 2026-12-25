import {readFileSync} from "node:fs";import {execSync} from "node:child_process";
const R="/home/user/w9-case-drafts-contracts/";
const ex=p=>new Set([...readFileSync(R+"docs/engineering/slices/splits/contracts/"+p,"utf8").matchAll(/^export (?:declare )?(?:const|type) (\w+)/gm)].map(m=>m[1]));
const P={"@civicsmith/slice-case-drafts":ex("slice-case-drafts.ts"),"@civicsmith/slice-review-copies":ex("slice-review-copies.ts")};
const files=execSync("git ls-files 'packages/**/*.ts' 'docs/engineering/slices/splits/contracts/*.ts'",{cwd:R}).toString().trim().split("\n").filter(f=>!/^packages\/slice\/(case-drafts|review-copies)\//.test(f));
for(const f of files){const s=readFileSync(R+f,"utf8");for(const m of s.matchAll(/(?:import|export) (?:type )?\{([^}]*)\} from "(@civicsmith\/slice-(?:case-drafts|review-copies))"/g)){
 const names=m[1].split(",").map(x=>x.replace(/^\s*type /,"").trim().split(" as ")[0]).filter(Boolean);
 console.log(f,m[2].slice(12),names.map(n=>P[m[2]].has(n)?n:n+"!!MISSING").join(" "))}}
const now=[...readFileSync(R+"packages/slice/review-copies/contract.ts","utf8").matchAll(/export (?:type )?\{([^}]*)\}/g)].flatMap(m=>m[1].split(",").map(x=>x.trim().split(" as ").at(-1)).filter(Boolean));
console.log("on main in review-copies, not in paper:",now.filter(n=>!P["@civicsmith/slice-review-copies"].has(n)));
