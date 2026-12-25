import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { items, assigned, importsOf } from "./parse.mjs";
const W = "/home/user/w7-content-contracts";
const once = (s, a, b, what) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`${what}: ${n} times: ${a.slice(0, 90)}`); return s.replace(a, () => b); };
// where a name is declared, by today's imports, then by the papers
const home = {};
for (const i of importsOf) { const p = i.match(/from "(.+)"/)[1]; if (!p.startsWith("@")) continue; for (const m of i.match(/\{([\s\S]*)\}/)[1].split(",")) if (m.trim()) home[m.trim()] = p; }
const at = (p, ...n) => n.forEach((x) => (home[x] = "@civicsmith/" + p));
at("intake-text", "TextKeeping", "ChainShown", "ReadingUnderWay", "TextWaiting"); at("intake-review", "Reviewing"); at("intake-withholding", "WithholdingActs", "RemovalPlace");
at("kernel-ops", "RefusedWhy"); at("kernel-store", "PackageName"); at("intake-captured-files", "HeldFrom");
const own = ["Contents", "PieceAsked", "ContentUnknown", "ProjectNotJoined", "PlaceMalformed", "PlaceOutside", "PlaceFinding", "UseLimit"];
// Lays out anew, at 120 characters, the paragraphs of a comment one of whose lines is longer. No word of it changes.
const reflow = (t) => t.replace(/\/\*\*[\s\S]*?\*\//g, (c) => {
  if (c.split("\n").every((l) => l.length <= 120)) return c;
  const pars = c.slice(3, -2).split(/\n \*\n/).map((p) => p.replace(/^ \*  /, "").replace(/\n \*  /g, " ").trim());
  const lines = [];
  pars.forEach((p, k) => {
    if (k) lines.push(" *");
    let line = k ? " * " : "/**";
    const words = p.split(/\s+/); if (k === pars.length - 1) words.push("*/");
    for (const w of words) { if (line.length + 1 + w.length > 120 && w !== "*/") { lines.push(line); line = " * "; } else if (w === "*/" && line.length + 3 > 120) { lines.push(line); line = " * "; } line += " " + w; }
    lines.push(line);
  });
  const a = c.replace(/\n \*/g, " ").replace(/\s+/g, ""), b = lines.join("\n").replace(/\n \*/g, " ").replace(/\s+/g, "");
  if (a !== b) throw new Error("reflow changed words: " + c.slice(0, 80));
  return lines.join("\n");
});
const out = {}; const changed = {};
for (const piece of ["content", "renditions"]) {
  const e = await import(`./${piece}.edits.mjs`);
  const mine = items.filter((i) => assigned[i.name][0] === piece).map((i) => ({ ...i }));
  changed[piece] = [];
  for (const i of mine) {
    if (i.fn) i.text = i.text.replace("export const ", "export declare const ").replace(/ =\s+\w+Impl;$/, ";");
    if (/Impl/.test(i.text)) throw new Error("impl left in " + i.name);
    const reasons = [];
    if (e.whole[i.name]) { i.text = e.whole[i.name][0]; reasons.push(e.whole[i.name][1]); }
    if (e.cut[i.name]) for (const [a, b, r] of e.cut[i.name]) {
      const x = i.text.indexOf(a), y = i.text.indexOf(b, x); if (x < 0 || y < 0) throw new Error("cut " + i.name + a);
      i.text = i.text.slice(0, x) + r + i.text.slice(y + b.length); reasons.push("the consumer is renditions'");
    }
    for (const [a, b, why] of e.replace[i.name] ?? []) { i.text = once(i.text, a, b, i.name); reasons.push(why); }
    if (piece === "renditions" && /contents: Contents/.test(i.text)) { i.text = i.text.replaceAll("contents: Contents", "renditions: Renditions"); i.handle = true; }
    if (reasons.length) changed[piece].push([i.name, [...new Set(reasons)]]);
  }
  for (const n of [...Object.keys(e.replace), ...Object.keys(e.whole)]) if (!mine.some((i) => i.name === n)) throw new Error("no item " + n);
  for (const [n, m] of Object.entries(e.move)) { const [x] = mine.splice(mine.findIndex((i) => i.name === n), 1); x.section = m.section; mine.splice(mine.findIndex((i) => i.name === m.before), 0, x); }
  if (piece === "renditions") {
    const [, a, b] = [0, ..."".split()];
    let t = e.section[0].text;
    const c = readFileSync("consumer.txt", "utf8").trimEnd();
    t = once(t, "@CONSUMER@", c, "consumer");
    mine.unshift({ name: "binding", section: "binding", text: t, isNew: true });
  }
  for (const a of e.add) {
    const k = mine.findIndex((i) => i.name === a.after); if (k < 0) throw new Error("after " + a.after);
    const name = a.text.match(/export declare const (\w+)/g)?.at(-1).split(" ").at(-1);
    mine.splice(k + 1, 0, { name, section: a.section ?? mine[k].section, text: a.text, isNew: true });
  }
  let body = "", last = "";
  for (const i of mine) { if (i.section !== last) { body += `// ---- ${i.section} ----\n\n`; last = i.section; if (e.comments[last]) body += e.comments[last] + "\n"; } body += reflow(i.text) + "\n\n"; }
  const code = body.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\/\/.*$/gm, "").replace(/"[^"]*"/g, "");
  const declared = new Set([...body.matchAll(/^export (?:declare )?(?:type|const) (\w+)/gm)].map((m) => m[1]));
  const h = { ...home }; if (piece === "renditions") for (const n of own) h[n] = "@civicsmith/slice-content";
  const by = {};
  for (const n of new Set(code.match(/\b[A-Z]\w+\b/g))) if (!declared.has(n) && h[n]) (by[h[n]] ??= []).push(n);
  const natural = (a, b) => a.toLowerCase() < b.toLowerCase() ? -1 : 1;
  const imports = Object.keys(by).sort().map((p) => `import type { ${by[p].sort(natural).join(", ")} } from "${p}";`).join("\n");
  const raw = `${e.head}\n${imports}\n\n${body.trimEnd()}\n`;
  out[piece] = execFileSync("pnpm", ["exec", "biome", "format", "--stdin-file-path=packages/slice/content/contract.ts"], { cwd: W, input: raw, maxBuffer: 1e8 }).toString();
  writeFileSync(`slice-${piece}.ts`, out[piece]);
  // bound: each implementation's import and its binding, counted as today's
  const fns = [...out[piece].matchAll(/^export declare const (\w+)/gm)].map((m) => m[1]);
  let bound = out[piece].replaceAll("export declare const ", "export const ");
  const add = fns.reduce((n, f) => n + `  ${f} as ${f}Impl,\n`.length + ` = ${f}Impl`.length - "declare ".length, 0) + 60 * (piece === "content" ? 18 : 11);
  console.log(piece, "formatted", Buffer.byteLength(out[piece]), "bound about", Buffer.byteLength(out[piece]) + add, "items", declared.size, "changed", changed[piece].length, "handle", mine.filter((i) => i.handle).length);
}
// each exported item of the source stands in exactly one paper
const names = Object.fromEntries(Object.entries(out).map(([k, v]) => [k, new Set([...v.matchAll(/^export (?:declare )?(?:type|const) (\w+)/gm)].map((m) => m[1]))]));
for (const i of items) { const w = Object.keys(names).filter((k) => names[k].has(i.name)); if (w.length !== 1) console.log("in", w, i.name); }
for (const k in names) console.log(k, "new:", [...names[k]].filter((n) => !items.some((i) => i.name === n)).join(", "));
writeFileSync("changes.json", JSON.stringify(changed, null, 1));
