import fs from "node:fs";
const paper = fs.readFileSync("docs/engineering/slices/splits/contracts/substrate-organisations.ts", "utf8");
const old = fs.readFileSync("packages/substrate/organisations/contract.ts", "utf8");
let out = "", at = 0; const names = [];
const re = /export declare const (\w+)/g; let m;
while ((m = re.exec(paper))) {
  let d = 0, i = re.lastIndex;
  for (; ; i++) { const c = paper[i]; if ("({[".includes(c)) d++; else if (")}]".includes(c)) d--; else if (c === ";" && d === 0) break; }
  out += paper.slice(at, m.index) + "export const " + m[1] + paper.slice(re.lastIndex, i) + ` = ${m[1]}Impl;`;
  at = i + 1; names.push(m[1]);
}
out += paper.slice(at);
const s = old.indexOf('import {\n  lineSeenBy as'), e = old.indexOf("// ---- ids ----");
let imp = old.slice(s, e);
const add = (file, items) => { imp = imp.trimEnd() + `\nimport { ${items.map((x) => `${x} as ${x}Impl`).join(", ")} } from "./src/${file}.ts";\n\n`; };
add("items", ["registerTieItems", "TIE_ITEMS"]); add("removed", ["linesExpungedUnderHold"]);
imp = imp.replace("  lineKinds as", "  lineKinds as").replace("  linesOf as linesOfImpl,", "  linesOf as linesOfImpl,\n  linesRemovedOf as linesRemovedOfImpl,\n  confirmOffices as confirmOfficesImpl,\n  correctOffice as correctOfficeImpl,\n  officesAsHeld as officesAsHeldImpl,");
out = out.replace("// ---- ids ----", () => imp + "// ---- ids ----");
for (const n of names) if (!imp.includes(` as ${n}Impl`)) console.log("unbound", n);
fs.writeFileSync("packages/substrate/organisations/contract.ts", out);
console.log(names.length);
