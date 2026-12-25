// lists, per file, the items imported from the two packages
import { execSync } from "node:child_process"; import { readFileSync } from "node:fs";
const files = execSync("git grep -lE '@civicsmith/slice-(publication|public-docket)\"' -- packages tools ':!packages/slice/publication' ':!packages/slice/public-docket'").toString().trim().split("\n").filter(f=>/\.ts$/.test(f));
for (const f of files){ const s=readFileSync(f,"utf8"); for (const m of s.matchAll(/(import|export)(\s+type)?\s*(\{[^}]*\}|\*\s*as\s+\w+)\s*from\s*"@civicsmith\/slice-(publication|public-docket)"/g)) console.log(f.replace(/^packages\//,""), m[4]==="publication"?"PUB":"DOCK", m[1]==="export"?"re-export":"", m[3].replace(/\s+/g," ")); }
