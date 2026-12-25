import {changes} from "./changes.mjs";import {parse} from "./parse.mjs";
const p=new Map();for(const f of ["intake-inbox","intake-sources"])for(const x of parse(`out/${f}.ts`))p.set(x.name,x.text);
for(const n of new Set(changes.map(c=>c[0])))console.log(p.get(n).split("\n").filter(l=>!l.startsWith("// canon")).join("\n")+"\n");
