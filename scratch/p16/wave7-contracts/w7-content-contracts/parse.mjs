// Divides source.ts into its sections and items, and reads the drawing's assignment.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const W = "/home/user/w7-content-contracts";
const ts = createRequire(W + "/package.json")(W + "/node_modules/.pnpm/typescript@5.9.3/node_modules/typescript/lib/typescript.js");
export const text = readFileSync(new URL("source.ts", import.meta.url), "utf8");
const sf = ts.createSourceFile("s.ts", text, ts.ScriptTarget.Latest, true);
const heads = [...text.matchAll(/^\/\/ ---- (.+) ----$/gm)].map((m) => ({ at: m.index, name: m[1], end: m.index + m[0].length }));
export const items = [];
for (const st of sf.statements) {
  if (ts.isImportDeclaration(st)) continue;
  const name = ts.isVariableStatement(st) ? st.declarationList.declarations[0].name.text : st.name.text;
  let from = st.getFullStart();
  const h = heads.filter((x) => x.at < st.getStart()).at(-1);
  if (h && h.at >= from) from = h.end;
  items.push({ name, section: h.name, text: text.slice(from, st.end).trim(), fn: ts.isVariableStatement(st) });
}
export const importsOf = sf.statements.filter(ts.isImportDeclaration).map((s) => s.getText());
const md = readFileSync(W + "/docs/engineering/slices/splits/content.md", "utf8");
const part = (h) => md.split(h)[1].split("\n## ")[0];
export const assigned = {};
for (const [k, h] of [["content", "## `slice/content`: 118 items"], ["renditions", "## `slice/renditions`: 56 items"]])
  for (const line of part(h).split("\n").filter((l) => l.startsWith("- **"))) {
    const names = [...line.split("): ")[1].matchAll(/`(\w+)`/g)].map((m) => m[1]);
    for (const n of names) (assigned[n] ??= []).push(k);
  }
if (process.argv[1].endsWith("parse.mjs")) {
  console.log(items.length, Object.keys(assigned).length);
  console.log("not in drawing:", items.filter((i) => !assigned[i.name]).map((i) => i.name));
  console.log("not in source:", Object.keys(assigned).filter((n) => !items.some((i) => i.name === n)));
  console.log("twice:", Object.entries(assigned).filter(([, v]) => v.length > 1), items.filter((i, n) => items.findIndex((j) => j.name === i.name) !== n).map((i) => i.name));
  for (const p of ["content", "renditions"]) console.log(p, items.filter((i) => assigned[i.name]?.[0] === p).reduce((n, i) => n + Buffer.byteLength(i.text) + 2, 0));
}
