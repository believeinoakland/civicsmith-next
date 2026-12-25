// Cuts resolved.ts into the two papers by the drawing's list. Each item goes with its comment and canon lines; every edit is listed below.
import { readFileSync, writeFileSync } from "node:fs";
import { edits } from "./edits.mjs";
const src = readFileSync("resolved.ts", "utf8").split("\n");
// ---- the items of the source ----
const items = new Map(); let pend = [], section = null, i = 0;
while (i < src.length) {
  const l = src[i];
  const sec = l.match(/^\/\/ ---- (.*) ----$/); if (sec) { section = sec[1]; pend = []; i++; continue; }
  if (section === null) { i++; continue; }
  if (/^export /.test(l)) {
    const name = l.match(/^export (?:const|type) (\w+)/)[1]; const body = [l]; i++;
    while (i < src.length && src[i] !== "" && !/^(\/\*\*|\/\/|export )/.test(src[i])) body.push(src[i++]);
    if (items.has(name)) throw new Error("twice " + name);
    items.set(name, { section, text: [...pend, ...body].join("\n") }); pend = []; continue;
  }
  if (l === "") { if (pend.length) throw new Error("loose comment " + pend[0]); i++; continue; }
  pend.push(l); i++;
}
const titles = new Map(JSON.parse(readFileSync("titles.json", "utf8")).map((e) => [e.key, e.title]));
const fresh = (f) => { const m = new Map(); for (const p of readFileSync(f, "utf8").split(/^\/\/#/m).slice(1)) { const n = p.indexOf("\n"); m.set(p.slice(0, n), p.slice(n + 1).trimEnd()); } return m; };
/** Fills the lines of the doc comments of an item whose words changed, its paragraphs and points kept. */
const refill = (text) => text.replace(/^( *)\/\*\* ([\s\S]*?) \*\/$/gm, (_, pad, body) => {
  const lines = body.split("\n").map((l, n) => (n === 0 ? l : l.replace(/^ *\* ? ?/, "")));
  const paras = [];
  for (const l of lines) {
    if (l === "") paras.push({ blank: true });
    else if (/^- /.test(l) || paras.length === 0 || paras.at(-1).blank) paras.push({ point: /^- /.test(l), words: l.replace(/^- /, "").split(" ") });
    else paras.at(-1).words.push(...l.trim().split(" "));
  }
  const out = [];
  for (const p of paras) {
    if (p.blank) { out.push(`${pad} *`); continue; }
    let line = p.point ? `${pad} *  - ` : out.length === 0 ? `${pad}/** ` : `${pad} *  `; let has = false;
    for (const w of p.words.filter((x) => x !== "")) {
      if (has && line.length + 1 + w.length > 117) { out.push(line); line = p.point ? `${pad} *    ` : `${pad} *  `; has = false; }
      line += (has ? " " : "") + w; has = true;
    }
    out.push(line);
  }
  return out.join("\n") + " */";
});
const words = (t) => t.replace(/^ *(\/\*\*|\*|\/\/)? */gm, "").replace(/\s+/g, " ");
const plan = JSON.parse(readFileSync("plan.json", "utf8"));
const placed = new Map(), changed = [], handled = new Set(); const report = [];
for (const [piece, { sections, file }] of Object.entries(plan)) {
  const mine = fresh(file); const used = new Set(["head", "end", "end-all"]);
  let out = mine.get("head").replace(/^(?:\/\/.*\n)+/, (head) => {
    const lines = []; for (const para of head.split(/^\/\/\n/m)) { let line = "//"; for (const w of para.replace(/^\/\/ ?/gm, "").split(/\s+/).filter(Boolean)) { if (line.length + 1 + w.length > 119) { lines.push(line); line = "//"; } line += " " + w; } lines.push(line, "//"); }
    lines.pop(); return lines.join("\n") + "\n"; });
  for (const [title, names] of sections) {
    out += `\n\n// ---- ${title} ----\n`;
    for (const name of names) {
      if (name.startsWith("+")) { const n = name.slice(1); if (!mine.has(n)) throw new Error("no new " + n); used.add(n); out += `\n${refill(mine.get(n))}\n`; if (items.has(n)) { changed.push(`${piece} ${n} (written again)`); placed.set(n, [...(placed.get(n) ?? []), piece]); } else report.push(`new ${piece} ${n}`); continue; }
      const it = items.get(name); if (!it) throw new Error("no item " + name);
      placed.set(name, [...(placed.get(name) ?? []), piece]);
      let t = it.text;
      t = t.replace(/^export const /m, "export declare const ").replace(/\s*=\s*\w+Impl;$/, ";");
      if (piece === "slice-public-docket") t = t.replace(/publication: Publication\b/g, "docket: PublicDocket");
      const e = edits[name];
      if (e) { handled.add(name); for (const [a, b] of e) { const k = t.split(a).length - 1; if (k !== 1) throw new Error(`${name}: ${k} of <${a.slice(0, 90)}>\n${t}`); t = t.replace(a, () => b); } changed.push(`${piece} ${name}`); const was = words(t); t = refill(t); if (words(t) !== was) throw new Error("refill " + name + "\n" + words(t) + "\n" + was); }
      out += `\n${t}\n`;
    }
  }
  for (const n of mine.keys()) if (!used.has(n)) throw new Error("new, unused " + n);
  out = out.replace(/(\/\/ canon:)([0-9a-z]{6}) — .*$/gm, (_, c, k) => { if (!titles.has(k)) throw new Error("no title " + k); return `${c}${k} — ${titles.get(k)}`; });
  writeFileSync(`${piece}.raw.ts`, out.trimEnd() + "\n");
}
for (const n of Object.keys(edits)) if (!handled.has(n)) throw new Error("edit unused " + n);
const dropped = [...items.keys()].filter((n) => !placed.has(n)); const twice = [...placed].filter(([, p]) => p.length > 1).map(([n]) => n);
console.log(`items of the source ${items.size}; placed ${placed.size}; changed ${changed.length}; unchanged ${placed.size - changed.length}`);
console.log("dropped:", dropped.join(" ") || "none", "| in both:", twice.join(" ") || "none");
console.log("changed:", changed.join("; ")); console.log(report.length, "new:", report.join("; "));
