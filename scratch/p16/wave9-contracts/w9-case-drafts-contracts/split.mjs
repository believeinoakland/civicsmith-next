// Divides the source contract by the drawing's list, applies the listed edits, adds the new items, and checks the whole.
import { readFileSync, writeFileSync } from "node:fs";
const S = new URL(".", import.meta.url).pathname;
const src = readFileSync(S + "source.ts", "utf8").split("\n");
const start = src.findIndex((l) => l.startsWith("// ---- binding"));
export const items = new Map(); // name -> {text, exported, section}
let comment = [], decl = [], section = null;
const depth = (s) => { // brackets outside of comments and strings
  const t = s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").replace(/"[^"]*"/g, "").replace(/=>/g, "");
  let d = 0; for (const c of t) { if ("({[<".includes(c)) d++; if (")}]>".includes(c)) d--; } return d;
};
let inDoc = false;
for (const line of src.slice(start)) {
  if (decl.length === 0) {
    if (line === "") { if (comment.length) throw new Error("dangling " + comment); continue; }
    if (line.startsWith("// ----")) { section = line.replace(/^\/\/ -+ | -+$/g, ""); continue; }
    if (inDoc || line.startsWith("/**") || line.startsWith("// canon")) {
      comment.push(line); inDoc = (inDoc || line.startsWith("/**")) && !line.includes("*/"); continue;
    }
  }
  decl.push(line);
  const text = decl.join("\n");
  if (/;\s*$/.test(line) && depth(text) === 0) {
    const m = /^(export )?(?:declare )?(const|type) (\w+)/.exec(decl[0]);
    if (!m) throw new Error(decl[0]);
    let d = text;
    if (m[2] === "const") d = text.replace(/^export const/, "export declare const").replace(/\s*=\s*\w+Impl;$/, ";");
    if (m[2] === "const" && /Impl/.test(d)) throw new Error("impl " + d);
    if (items.has(m[3])) throw new Error("twice " + m[3]);
    items.set(m[3], { text: [...comment, d].join("\n"), exported: !!m[1], section });
    comment = []; decl = [];
  }
}
if (process.argv[1].endsWith("split.mjs")) {
  console.log(items.size, [...items.values()].filter((i) => i.exported).length);
  // against the drawing's list
  const page = readFileSync(process.argv[2], "utf8");
  const parts = {};
  let p = null;
  for (const l of page.split("\n")) {
    const h = /^## `slice\/([\w-]+)`: /.exec(l); if (h) p = h[1];
    const m = p && /^- \*\*(.+?)\*\* \((.+?)\): (.+)$/.exec(l);
    if (m) for (const n of m[3].matchAll(/`(\w+)`/g)) (parts[p] ??= []).push(n[1]);
  }
  const all = Object.values(parts).flat();
  console.log(Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, v.length])), all.length, new Set(all).size);
  console.log("on main, not in the list:", [...items.keys()].filter((k) => !all.includes(k)));
  console.log("in the list, not on main:", all.filter((k) => !items.has(k)));
  writeFileSync(S + "assigned.json", JSON.stringify(parts, null, 1));
}
