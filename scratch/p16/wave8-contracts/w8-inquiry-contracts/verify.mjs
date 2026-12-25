// Every exported item of the source stands in exactly one paper, or is passed on; and what differs from the source is an edit listed.
import { readFileSync, writeFileSync } from "node:fs"; import { execFileSync } from "node:child_process";
import { items, drawing, W } from "./split.mjs"; import { edits, moved } from "./edits.mjs";
const P = ["question-keeping", "inquiry", "question-reading", "citing"]; const src = items(readFileSync("source.ts", "utf8"));
const at = {}, texts = {}; const papers = {};
for (const p of P) { const t = readFileSync(`slice-${p}.ts`, "utf8"); papers[p] = t; for (const [n, i] of items(t.replace(/^export (type )?\{[^}]*\} from "[^"]+";$/gm, ""))) { (at[n] ??= []).push(p); (texts[n] ??= {})[p] = i.text; } }
const bad = [...src.keys()].filter((n) => !at[n] || (at[n].length !== 1 && !["RegistrationRefused", "ActRefused"].includes(n))); console.log("not once:", bad);
const twice = Object.entries(at).filter(([n, l]) => l.length > 1); console.log("twice, new and private:", twice.map(([n, l]) => n + ":" + l.join("+")).join(" "));
const norm = (s) => s.replace(new RegExp("^// (?!canon:).*$|^//$", "gm"), "").replace(/^\s*\/?\*+\/?\s?/gm, " ").replace(/\*\/| =\s+\w+Impl;/g, " ").replace(/export (declare )?const/g, "export const").replace(/[\s;]+/g, " ").replace(/([({<[|]) ?\|? ?/g, "$1").replace(/, ?([)}\]>])/g, "$1").replace(/ ([)}\]>])/g, "$1").replace(/ ?\| ?/g, "|").trim();
let same = 0; const changed = []; for (const [n, i] of src) { const p = at[n].includes("inquiry") && at[n].length > 1 ? "inquiry" : at[n][0]; if (norm(texts[n][p]) === norm(i.text)) same++; else changed.push([n, p]); }
const ed = new Set(edits.map((e) => e[0])); console.log("items", src.size, "same", same, "changed", changed.length, "of them not by an edit:", changed.filter(([n]) => !ed.has(n)).map((x) => x.join("@")).join(" "));
console.log("new items:", P.map((p) => p + ": " + Object.keys(at).filter((n) => !src.has(n) && at[n].includes(p)).join(" ")).join("\n"));
for (const p of P) { let c = 0, imp = []; const s = papers[p].replace(/^export declare const (\w+)([\s\S]*?);\n(?=\n|\/\*\*|\/\/|export|$)/gm, (m, n, r) => { imp.push(n); c++; return `export const ${n}${r} = ${n}Impl;\n`; });
  const left = (s.match(/declare const/g) ?? []).length; const files = Math.max(1, Math.ceil(imp.length / 5)); let im = ""; for (let i = 0; i < files; i++) im += `import { ${imp.slice(i * 5, i * 5 + 5).map((n) => `${n} as ${n}Impl`).join(", ")} } from "./src/declarations-${i}.ts";\n`;
  const k = s.indexOf("\n// ---- "); const b = execFileSync("pnpm", ["exec", "biome", "format", "--stdin-file-path=packages/slice/inquiry/contract.ts"], { cwd: W, input: s.slice(0, k).trimEnd() + "\n" + im + s.slice(k), maxBuffer: 1e8 }); console.log(p, "formatted", Buffer.byteLength(papers[p]), "bound", b.length, "consts", c, "left", left); }
writeFileSync("changed.json", JSON.stringify(changed));
