// Splits the source contract into items with TypeScript's own parser, and reads the drawing's lists.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire("/home/user/w8-inquiry-contracts/package.json");
export const ts = require("/home/user/w8-inquiry-contracts/node_modules/.pnpm/typescript@5.9.3/node_modules/typescript");
export const W = "/home/user/w8-inquiry-contracts";
export function items(text) {
  const sf = ts.createSourceFile("c.ts", text, ts.ScriptTarget.Latest, true);
  const out = new Map();
  let section = "";
  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st)) continue;
    let full = text.slice(st.getFullStart(), st.end);
    const secs = [...full.matchAll(/^\/\/ ---- (.*?) ----$/gm)];
    if (secs.length) { section = secs.at(-1)[1]; full = full.slice(secs.at(-1).index + secs.at(-1)[0].length); }
    const name = ts.isVariableStatement(st) ? st.declarationList.declarations[0].name.text : st.name?.text ?? "?" + out.size;
    if (out.has(name)) throw new Error("twice " + name);
    out.set(name, { name, section, text: full.trim(), kind: ts.SyntaxKind[st.kind], exported: /^export /m.test(text.slice(st.getStart(), st.end)) });
  }
  return out;
}
export function drawing() {
  const d = readFileSync(W + "/docs/engineering/slices/splits/inquiry.md", "utf8").split("# The full assignment")[1];
  const res = {};
  for (const part of d.split(/^## /m).slice(1)) {
    const p = part.match(/^`slice\/([a-z-]+)`/)?.[1];
    res[p] = [];
    for (const line of part.split("\n")) if (/^- \*\*/.test(line)) {
      const l = line.slice(line.indexOf("):") + 2);
      for (const m of l.matchAll(/`([A-Za-z_0-9]+)`/g)) res[p].push(m[1]);
    }
  }
  return res;
}
