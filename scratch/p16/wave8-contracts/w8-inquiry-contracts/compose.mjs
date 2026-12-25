// Makes the three papers from source.ts, the drawing's lists, the templates (*.tpl) and the edits (edits.mjs).
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { items, drawing, ts, W } from "./split.mjs";
import { edits, moved, noAuto } from "./edits.mjs";
const src = items(readFileSync("source.ts", "utf8"));
const draw = { "question-keeping": [], ...drawing() };
for (const [n, to] of Object.entries(moved)) { for (const k in draw) draw[k] = draw[k].filter((x) => x !== n); draw[to].push(n); }
const home = {}; for (const k in draw) for (const n of draw[k]) home[n] = k;
export const P = ["question-keeping", "inquiry", "question-reading", "citing"];
const HANDLE = { "question-reading": ["reading", "QuestionReading"], citing: ["citing", "Citing"] };
const EXP = ["ExpungedPlace", "NothingThere", "ChangedFirst"];
export const PASSED = { "question-keeping": [], inquiry: Object.keys(moved).filter((n) => moved[n] === "question-keeping" && !EXP.includes(n)), "question-reading": [], citing: EXP };
const TITLES = { mtb4xp: "A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why" };
// ---- comments
const WIDTH = 120;
export function unwrap(c) { // c: a /** */ comment, with its indent stripped
  const body = c.replace(/^\/\*\*\s?/, "").replace(/\s*\*\/$/, "").split("\n").map((l, i) => (i ? l.replace(/^\s*\* ?/, "") : l));
  const out = []; let cur = null;
  for (const raw of body) { const l = raw.trim();
    if (!l) { cur = null; out.push(""); continue; }
    if (cur === null || l.startsWith("- ")) { out.push(l); cur = 1; } else out[out.length - 1] += " " + l; }
  return out.join("\n");
}
export function wrap(t, ind = "") {
  const lines = [];
  for (const p of t.split("\n")) { if (!p) { lines.push(""); continue; }
    const hang = p.startsWith("- ") ? "  " : ""; let cur = "";
    for (const w of p.split(" ")) { const lim = WIDTH - ind.length - 4 - 3; if (cur && (cur + " " + w).length > lim) { lines.push(cur); cur = hang + w; } else cur = cur ? cur + " " + w : w; }
    lines.push(cur); }
  return lines.map((l, i) => (i ? (l ? ` *  ${l}` : " *") : `/** ${l}`)).map((l, i) => (i ? ind + l : l)).join("\n") + " */";
}
const CRE = /^([ \t]*)\/\*\*[\s\S]*?\*\//gm;
const done = new Set(); export const log = [];
const newNames = {}; // names declared in the templates
function mention(t, paper) { // names another package's items by their package, at the first mention in a comment
  const seen = new Set();
  return t.replace(/`([A-Za-z_]\w*)((?:\.\w+)?)`(?! of `slice\/)/g, (m, n, f, at) => {
    const h = home[n] ?? newNames[n]; if (!h || h === paper || PASSED[paper].includes(n) || seen.has(n)) return m;
    seen.add(n); if (/`slice\/[a-z-]+`('s?)? $/.test(t.slice(0, at))) return m;
    if (t.slice(at + m.length, at + m.length + 2) === "' " || t.slice(at + m.length).startsWith("'s ")) return m;
    return `${m} of \`slice/${h}\``; });
}
function item(name, paper) {
  const it = src.get(name); if (!it) throw new Error("no item " + name);
  let text = it.text;
  text = text.replace(/ =\s+\w+Impl;$/, ";").replace(/^export const /m, "export declare const ");
  for (const [k, title] of Object.entries(TITLES)) text = text.replace(new RegExp(`(canon:${k} — ).*`), "$1" + title);
  if (HANDLE[paper]) text = text.replace(/\binquiries: Inquiries\b/g, HANDLE[paper].join(": "));
  const mine = edits.filter((e) => e[0] === name);
  text = text.replace(CRE, (c, ind) => {
    const u = unwrap(c.trimStart().replace(new RegExp("\n" + ind, "g"), "\n")); let n = u;
    const w = mine.find((e) => e[1] === "*" && !done.has(e)); if (w) { n = w[2]; done.add(w); }
    for (const e of mine) if (e[1] !== "*" && n.includes(e[1])) { if (n.split(e[1]).length !== 2) throw new Error("not once: " + name + ": " + e[1]); n = n.replace(e[1], () => e[2]); done.add(e); }
    if (!noAuto.includes(name)) n = mention(n, paper);
    if (n !== u) { log.push([name, paper]); return ind + wrap(n, ind); }
    return c;
  });
  for (const e of mine) if (!done.has(e)) { if (text.split(e[1]).length !== 2) throw new Error(`edit of ${name} fits ${text.split(e[1]).length - 1} times: ${e[1]}`); text = text.replace(e[1], () => e[2]); done.add(e); }
  return text;
}
// ---- where each name comes from
const from = {}; for (const m of readFileSync("source.ts", "utf8").matchAll(/import type \{([^}]*)\} from "([^"]+)"/g)) for (const n of m[1].split(",").map((x) => x.trim()).filter(Boolean)) from[n] = m[2];
Object.assign(from, JSON.parse(readFileSync("from.json", "utf8")));
const tpl = Object.fromEntries(P.map((p) => [p, readFileSync(p + ".tpl", "utf8")]));
for (const p of P) for (const m of tpl[p].matchAll(/^export (?:declare )?(?:type|const) (\w+)/gm)) { if (home[m[1]] && m[1] !== "RegistrationRefused") throw new Error("already " + m[1]); if (!["RegistrationRefused"].includes(m[1])) newNames[m[1]] = p; }
for (const p of P) {
  const used = [];
  const consts = PASSED[p].filter((n) => src.get(n).kind === "VariableStatement" || src.get(n).kind === "FirstStatement").sort(); const typs = PASSED[p].filter((n) => !consts.includes(n)).sort((a, b) => a.localeCompare(b));
  const pass = PASSED[p].length ? `export type { ${typs.join(", ")} } from "@civicsmith/slice-question-keeping";\n` + (consts.length ? `export { ${consts.join(", ")} } from "@civicsmith/slice-question-keeping";` : "") : "";
  const own = tpl[p].replace("#PASSED", pass).replace(CRE, (c, ind) => ind + wrap(unwrap(c.trimStart()), ind)).replace(/^%% (.+)$/gm, (_, x) => { const o = []; let cur = "//"; for (const w of x.split(" ")) { if ((cur + " " + w).length > WIDTH) { o.push(cur); cur = "// " + w; } else cur += " " + w; } return [...o, cur].join("\n"); });
  let t = own.replace(/^@(.+)$/gm, (_, l) => l.trim().split(/\s+/).map((n) => { if (home[n] !== p) throw new Error(`${n} is ${home[n]}'s, not ${p}'s`); used.push(n); return item(n, p); }).join("\n\n"));
  const missing = draw[p].filter((n) => !used.includes(n)); if (missing.length || new Set(used).size !== used.length) throw new Error(p + " lacks or doubles " + missing);
  // imports
  const sf = ts.createSourceFile("p.ts", t, ts.ScriptTarget.Latest, true); const local = new Set(), refs = new Set(["Pick","Omit"].filter(() => false));
  for (const s of sf.statements) { const n = ts.isVariableStatement(s) ? s.declarationList.declarations[0].name.text : s.name?.text; if (n) local.add(n); }
  const params = new Set();
  (function walk(n) { if (ts.isTypeParameterDeclaration(n)) params.add(n.name.text); if (ts.isTypeReferenceNode(n) && ts.isIdentifier(n.typeName)) refs.add(n.typeName.text); ts.forEachChild(n, walk); })(sf);
  const std = new Set(["Readonly","Pick","Omit","Extract","Exclude","Record","ReadonlyMap","Promise","Partial"]); const by = {};
  for (const r of refs) { if (local.has(r) || params.has(r) || std.has(r)) continue;
    const h = home[r] ?? newNames[r]; const mod = h && h !== p ? "@civicsmith/slice-" + h : from[r]; if (!mod) throw new Error(`${p}: whose is ${r}?`); (by[mod] ??= []).push(r); }
  const imp = Object.keys(by).sort().map((m) => `import type { ${by[m].sort((a, b) => a.localeCompare(b)).join(", ")} } from "${m}";`).join("\n");
  t = t.replace("#IMPORTS", () => imp);
  const out = execFileSync("pnpm", ["exec", "biome", "format", "--stdin-file-path=packages/slice/inquiry/contract.ts"], { cwd: W, input: t, maxBuffer: 1e8 }).toString();
  writeFileSync(`slice-${p}.ts`, out); console.log(p, "items", used.length, "bytes", Buffer.byteLength(out), "imports", Buffer.byteLength(imp));
}
const un = edits.filter((e) => !done.has(e)); if (un.length) throw new Error("edits not used: " + un.map((e) => e[0] + ": " + e[1].slice(0, 60)).join("\n"));
writeFileSync("home.json", JSON.stringify({ home, newNames }, null, 1));
writeFileSync("mentions.json", JSON.stringify(log));
