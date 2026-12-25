import {execSync} from "node:child_process"; import {readFileSync} from "node:fs";
const root=process.argv[2], ref=process.argv[3];
const files=execSync(`git -C ${root} grep -lE "substrate-norm(s|-binding)\\"" ${ref} -- packages tools fleet`,{maxBuffer:1e8}).toString().trim().split("\n").map(f=>f.replace(ref+":",""));
const by={};
for(const f of files){ if(!/\.tsx?$/.test(f)||f.startsWith("packages/substrate/norm"))continue;
 const t=execSync(`git -C ${root} show ${ref}:${f}`,{maxBuffer:1e8}).toString();
 const m=f.match(/^(packages\/[^/]+\/[^/]+|tools\/[^/]+)\/(.*)$/); const pkg=m[1].replace("packages/",""); const kind=/^test\//.test(m[2])||pkg.startsWith("tools")?"test":m[2]==="contract.ts"?"contract":"src";
 for(const x of t.matchAll(/(?:import|export)\s+(type\s+)?(\{[^}]*\}|\*\s+as\s+\w+)\s+from\s+"@civicsmith\/substrate-(norms|norm-binding)"/g)){
  const names=x[2].startsWith("*")?[x[2]]:x[2].slice(1,-1).split(",").map(s=>s.trim().replace(/^type /,"")).filter(Boolean);
  const k=pkg+"|"+x[3]+"|"+kind; (by[k]??=new Set()); names.forEach(n=>by[k].add(n)); }
}
for(const k of Object.keys(by).sort()) console.log(k+": "+[...by[k]].sort().join(", "));
