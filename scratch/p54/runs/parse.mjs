import { stripTypeScriptTypes } from "node:module"; import { readFileSync } from "node:fs";
let n=0; for (const f of readFileSync(0,"utf8").split("\n").filter(Boolean)) { n++; try { stripTypeScriptTypes(readFileSync(f,"utf8")); } catch (e) { console.log(f, e.message.split("\n")[0]); } } console.log(n,"files parsed");
