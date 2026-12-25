// Makes the two papers out of source.ts by the drawing's list. Every item's text is moved, never typed again; the
// changes are the replacements of edits.mjs, each with its reason.
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { NEW, EDITS, HEADS, ORDER } from "./edits.mjs";
const W = "/home/user/w4-norms-contracts", S = import.meta.dirname;
export function parse(text) {
  const lines = text.split("\n"), items = new Map(); let section = "", block = [], open = false;
  for (const l of lines) {
    const s = l.match(/^\/\/ ---- (.*) ----$/); if (s) { section = s[1]; block = []; continue; }
    if (!open && l === "") { block = []; continue; }
    block.push(l);
    if (/^export /.test(l)) open = true;
    if (/^import /.test(l)) { block = []; }
    const code = block.slice(block.findIndex((x) => /^export /.test(x))).join("\n").replace(/\/\*[\s\S]*?\*\/|\/\/.*|"[^"]*"|=>/g, "");
    const depth = (code.match(/[({[<]/g)?.length ?? 0) - (code.match(/[)}\]>]/g)?.length ?? 0);
    if (open && /;$/.test(l) && depth === 0) {
      const t = block.join("\n"), m = t.match(/^export (?:declare )?(?:const|type) (\w+)/m);
      if (!m) { if (!/^export (type )?\{/m.test(t)) throw new Error("no name: " + t); }
      else { if (items.has(m[1])) throw new Error("twice " + m[1]); items.set(m[1], { section, text: t }); }
      block = []; open = false;
    }
  }
  return items;
}
// A doc comment as one line a paragraph, and wrapped again at 120 columns.
const loose = (t) => t.replace(/^\/\*\*([\s\S]*?)\*\//, (_, d) => "/**" + d.split(/\n \*\s*\n/).map((p) => p.replace(/\n \* {0,2}/g, " ").replace(/ +/g, " ").trim()).join("\n\n") + "*/");
const wrap = (t) => t.replace(/^\/\*\*([\s\S]*?)\*\//, (_, d) => {
  const lines = []; const paras = d.trim().split(/\n\s*\n/);
  paras.forEach((p, i) => { let line = i === 0 ? "/**" : " * "; const words = p.replace(/\s+/g, " ").trim().split(" ");
    if (i > 0) lines.push(" *");
    words.forEach((w, j) => { const end = i === paras.length - 1 && j === words.length - 1 ? 3 : 0;
      if (line.length + 1 + w.length + end > 120) { lines.push(line); line = " * "; } line += " " + w; });
    lines.push(line); });
  return lines.join("\n") + " */"; });
const unbound = (t) => t.replace(/\s*=\s*\w+Impl;$/, ";").replace(/^export const /m, "export declare const ");
const src = parse(readFileSync(S + "/source.ts", "utf8"));
const drawing = readFileSync(W + "/docs/engineering/slices/splits/norms.md", "utf8").split("## The full assignment")[1];
const assign = {}; for (const part of drawing.split("\n### `").slice(1)) {
  const pkg = part.slice(0, part.indexOf("`"));
  for (const line of part.split("\n")) if (/^- \*(?!New|Written|Sum)/.test(line)) for (const m of line.slice(line.indexOf(":*") + 2).matchAll(/`(\w+)`/g)) { if (assign[m[1]]) throw new Error("doubled " + m[1]); assign[m[1]] = pkg; }
}
const lost = [...src.keys()].filter((n) => !assign[n]), extra = Object.keys(assign).filter((n) => !src.has(n));
if (lost.length || extra.length) throw new Error(`lost ${lost} extra ${extra}`);
const AGAIN = new Set(["RegistrationRefused"]); // each start's own
const report = { unchanged: 0, changed: [] };
const paper = {};
for (const pkg of ["substrate/norms", "substrate/norm-binding"]) {
  const bySection = new Map(ORDER[pkg].map((s) => [s, []]));
  for (const [name, it] of src) if (assign[name] === pkg) {
    let t = unbound(it.text); const e = EDITS[name];
    if (e) { t = loose(t); for (const [a, b] of e.with) { const at = t.split(a).length - 1; if (at !== 1) throw new Error(`${name}: ${at} times: ${a}`); t = t.replace(a, () => b); } t = wrap(t); report.changed.push([pkg, name, e.why]); }
    else { report.unchanged++; if (t.split("\n").some((l) => l.length > 120 && /^ \*/.test(l))) t = wrap(loose(t)); }
    const sec = e?.section ?? it.section; if (!bySection.has(sec)) throw new Error(`${pkg}: section ${sec} of ${name}`);
    bySection.get(sec).push([name, t]);
  }
  for (const { pkg: p, section, after, text } of NEW) if (p === pkg) {
    const l = bySection.get(section); if (!l) throw new Error("section " + section);
    const n = text.match(/^export (?:declare )?(?:const|type) (\w+)/m)?.[1] ?? text; if (src.has(n) && !AGAIN.has(n)) throw new Error("not new " + n);
    const i = after === undefined ? l.length : after === null ? 0 : l.findIndex(([x]) => x === after) + 1;
    if (after && i === 0) throw new Error("after " + after); l.splice(i, 0, [n, wrap(text.trim())]);
  }
  const body = [...bySection].map(([s, l]) => `// ---- ${s} ----\n\n${l.map(([, t]) => t).join("\n\n")}`).join("\n\n");
  // imports: the names used, by the source's import lines and those edits.mjs adds
  const code = body.replace(/\/\*\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const own = new Set([...code.matchAll(/^export (?:declare )?(?:const|type) (\w+)/gm)].map((m) => m[1]));
  const imports = new Map();
  const add = (from, n) => { if (!own.has(n) && new RegExp(`\\b${n}\\b`).test(code.replace(/"[^"]*"/g, ""))) (imports.get(from) ?? imports.set(from, new Set()).get(from)).add(n); };
  for (const m of readFileSync(S + "/source.ts", "utf8").matchAll(/^import type \{([^}]*)\} from "([^"]+)";/gm)) for (const n of m[1].split(",").map((x) => x.trim()).filter(Boolean)) add(m[2], n);
  for (const [from, ns] of Object.entries(HEADS[pkg].imports)) for (const n of ns) add(from, n);
  if (pkg === "substrate/norm-binding") for (const n of [...Object.keys(assign).filter((x) => assign[x] === "substrate/norms"), "BesideHold", "NormTaking"]) add("@civicsmith/substrate-norms", n);
  const imp = [...imports].sort(([a], [b]) => (a < b ? -1 : 1)).map(([f, ns]) => `import type { ${[...ns].sort((a, b) => a.toLowerCase() < b.toLowerCase() ? -1 : 1).join(", ")} } from "${f}";`).join("\n");
  const raw = `${HEADS[pkg].head.trim()}\n\n${imp}\n\n${body}\n`;
  const out = execFileSync(W + "/node_modules/.bin/biome", ["format", "--stdin-file-path=packages/x/contract.ts"], { cwd: W, input: raw, maxBuffer: 1e8 }).toString();
  const file = `${W}/docs/engineering/slices/splits/contracts/${pkg.replace("/", "-")}.ts`; writeFileSync(file, out); paper[pkg] = out;
  // bound: each declared constant given its `...Impl`, imported as today's contract does, the new ones from three files
  const files = new Map(); const srcText = readFileSync(S + "/source.ts", "utf8");
  for (const m of srcText.matchAll(/^import \{([^}]*)\} from "(\.[^"]+)";/gm)) for (const x of m[1].split(",").map((y) => y.trim().split(" as ")[0]).filter(Boolean)) files.set(x, m[2]);
  const names = [...code.matchAll(/^export declare const (\w+)/gm)].map((m) => m[1]), by = new Map();
  for (const n of names) { const f = files.get(n) ?? "./src/beside.ts"; (by.get(f) ?? by.set(f, []).get(f)).push(n); }
  let boundText = out.replace(/^export declare const (\w+)([\s\S]*?);$/gm, (all) => all), res = "", rest = out;
  const L = out.split("\n"); let cur = null;
  for (let i = 0; i < L.length; i++) { const m = L[i].match(/^export declare const (\w+)/); if (m) { cur = m[1]; L[i] = L[i].replace("declare ", ""); }
    if (cur && /;$/.test(L[i]) && !/^ {3,}|^  (readonly|\|)/.test(L[i]) && !/^  \w+: .*,$/.test(L[i]) && (L[i + 1] === "" || L[i + 1] === undefined || /^\/|^export/.test(L[i + 1]))) { L[i] = L[i].replace(/;$/, ` = ${cur}Impl;`); cur = null; } }
  const imps = [...by].map(([f, ns]) => `import { ${ns.map((n) => `${n} as ${n}Impl`).join(", ")} } from "${f}";`).join("\n");
  const at = out.indexOf("\n// ---- "); const joined = L.join("\n"), k = joined.indexOf("\n// ---- ");
  const bd = execFileSync(W + "/node_modules/.bin/biome", ["format", "--stdin-file-path=packages/x/contract.ts"], { cwd: W, input: joined.slice(0, k) + imps + "\n" + joined.slice(k), maxBuffer: 1e8 }).toString();
  if ((bd.match(/Impl\b/g) ?? []).length !== names.length * 2) throw new Error(`bound ${(bd.match(/Impl\b/g) ?? []).length} of ${names.length}`);
  writeFileSync(S + "/bound-" + pkg.replace("/", "-") + ".ts", bd);
  const long = out.split("\n").filter((l) => l.length > 120 && !/^\/\/ canon:/.test(l)); if (long.length) console.log("long", long);
  console.log(pkg, "formatted", Buffer.byteLength(out), "bound", Buffer.byteLength(bd), "consts", names.length, "items", own.size);
}
// Every item of the source stands in exactly one paper, its text the source's but where an edit changes it.
const flat = (t) => t.replace(/\n \*  /g, " ").replace(/\s+/g, " ").replace(/,(?= ?[})\]>])/g, "").replace(/([({[<]) /g, "$1").replace(/ ([)}\]>])/g, "$1").replace(/([=:<(,]) \| /g, "$1 ").replace(/([<(]) ?\| /g,"$1").trim();
const P = Object.fromEntries(Object.entries(paper).map(([k, t]) => [k, parse(t)]));
let same = 0; for (const [name, it] of src) {
  const where = Object.keys(P).filter((k) => P[k].has(name)); if (AGAIN.has(name) ? where.length !== 2 : where.length !== 1 || where[0] !== assign[name]) throw new Error(`${name} stands in ${where}`);
  if (EDITS[name]) continue; const a = flat(unbound(it.text)), b = flat(P[where[0]].get(name).text); if (a !== b) throw new Error(`${name} differs\n${a}\n${b}`); same++;
}
for (const n of Object.keys(EDITS)) if (!src.has(n)) throw new Error("edit of nothing: " + n);
console.log("source items", src.size, "word for word", same, "changed", report.changed.length);
writeFileSync(S + "/changed.txt", report.changed.map((r) => r.join("\t")).join("\n"));
