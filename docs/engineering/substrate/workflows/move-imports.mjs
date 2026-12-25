// Moves imports to the new names: node move-imports.mjs <repo> [--write] [<tier/name>...]
// Reads each contract that holds nothing but items passed on, and rewrites `import|export { ... } from` of the packages given
// (all, if none is) so that each item is taken from the name that passes it on. Prints, per package, what changes and what it can't do.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
const [repo, ...rest] = process.argv.slice(2);
const write = rest.includes("--write"), only = rest.filter((a) => a !== "--write");
const P = join(repo, "packages");
const all = readdirSync(P).flatMap((t) => existsSync(join(P, t)) ? readdirSync(join(P, t)).filter((n) => existsSync(join(P, t, n, "package.json"))).map((n) => `${t}/${n}`) : []);
all.push(...["tools/clock", "tools/template", "tools/world", "tools/world-acquisition", "tools/world-analysis", "tools/world-capture", "tools/world-contradiction", "tools/world-docket", "tools/world-norms", "tools/world-published", "tools/world-questions", "tools/world-sources"].filter((d) => existsSync(join(repo, d, "package.json"))).map((d) => `../${d}`));
const bare = (s) => s.replace(/\/\*[^]*?\*\/|\/\/.*/g, "");
const STMT = /export (type )?\{([^}]*)\} from "(@civicsmith\/[^"]+)";/g;
const moved = new Map(), names = new Set(); // "old\0item" -> {to, handle}
for (const p of all) {
  const f = join(P, p, "contract.ts"); if (!existsSync(f)) continue;
  const said = bare(readFileSync(f, "utf8")).trim();
  if (!said || said.replace(STMT, "").trim()) continue;
  const to = JSON.parse(readFileSync(join(P, p, "package.json"), "utf8")).name; names.add(p);
  for (const [, , items, from] of said.matchAll(STMT)) for (const it of items.split(",").map((s) => s.trim()).filter(Boolean)) {
    const [a, b] = it.replace(/^type /, "").split(" as ").map((s) => s.trim());
    if (b) continue; // the handle under a second name: the old one stays right for users of the old package
    const k = `${from}\0${a}`; if (moved.has(k)) console.log(`TWICE ${from} ${a}: ${moved.get(k)} and ${to}`); moved.set(k, to);
  }
}
const olds = new Set([...moved.keys()].map((k) => k.split("\0")[0]));
const files = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.name === "node_modules" || e.name === "dist" || e.name.startsWith(".") ? [] : e.isDirectory() ? files(join(d, e.name)) : /\.(ts|tsx|mts|mjs|js)$/.test(e.name) ? [join(d, e.name)] : []);
const USE = /^(import|export) (type )?\{([^}]*)\} from "(@civicsmith\/[^"]+)";/gm;
// The manifest and the references: a new name is added where it is imported, an old package goes where nothing names it any more.
const folderOf = new Map(all.map((p) => [JSON.parse(readFileSync(join(P, p, "package.json"), "utf8")).name, join(P, p)]));
const news = new Set(moved.values());
function settle(p, own) {
  const dir = join(P, p), inTest = (f) => /^test\//.test(relative(dir, f));
  const named = (fs) => new Set(fs.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/["'`](@civicsmith\/[\w-]+)["'`]/g)].map((m) => m[1])));
  const code = files(dir), run = named(code.filter((f) => !inTest(f))), tests = named(code.filter(inTest));
  const touch = (n) => news.has(n) || olds.has(n);
  for (const n of new Set([...Object.keys(own.dependencies ?? {}), ...Object.keys(own.devDependencies ?? {}), ...run, ...tests])) {
    if (!touch(n) || n === own.name) continue;
    const to = run.has(n) ? "dependencies" : tests.has(n) ? "devDependencies" : null;
    for (const k of ["dependencies", "devDependencies"]) if (own[k] && k !== to) delete own[k][n];
    if (to) (own[to] ??= {})[n] = "workspace:*";
  }
  for (const k of ["dependencies", "devDependencies"]) if (own[k]) own[k] = Object.fromEntries(Object.entries(own[k]).sort(([a], [b]) => (a < b ? -1 : 1)));
  writeFileSync(join(dir, "package.json"), JSON.stringify(own, null, 2) + "\n");
  const has = (d) => existsSync(join(dir, d, "tsconfig.json"));
  const under = [["", code.filter((f) => !inTest(f))]];
  if (has("test")) under.push(["test", code.filter((f) => inTest(f) && !(has("test/workers") && /^test\/workers\//.test(relative(dir, f))))]);
  if (has("test/workers")) under.push(["test/workers", code.filter((f) => /^test\/workers\//.test(relative(dir, f)))]);
  for (const [d, fs] of under) {
    const at = join(dir, d), file = join(at, "tsconfig.json"); if (!existsSync(file)) continue;
    const text = readFileSync(file, "utf8"), m = /"references": \[([^\]]*)\]/.exec(text); if (!m) { console.log(`   ODD ${p}/${d}/tsconfig.json has no references`); continue; }
    const uses = named(fs), kept = [...m[1].matchAll(/"path": "([^"]+)"/g)].map((x) => x[1]);
    const nameAt = new Map([...folderOf].map(([n, f]) => [join(at, relative(at, f)), n]));
    // In the tests a project reached through the package itself needs no reference of its own.
    const want = kept.filter((r) => { const n = nameAt.get(join(at, r)); return !n || n === own.name || !olds.has(n) || uses.has(n); });
    for (const n of uses) if (news.has(n) && (d === "" || !run.has(n))) want.push(relative(at, folderOf.get(n)));
    // An old package that the code no longer names, and a test does, moves with it.
    if (d !== "") for (const n of uses) if (olds.has(n) && n !== own.name && !run.has(n)) want.push(relative(at, folderOf.get(n)));
    const seen = new Set(), list = want.filter((r) => { const k = join(at, r); return !seen.has(k) && seen.add(k); });
    const first = d === "" ? [] : list.filter((r) => /^[./]+$/.test(r)), others = list.filter((r) => !first.includes(r));
    // New ones go to their place in the order the file has.
    const old = others.filter((r) => kept.includes(r)); for (const r of others.filter((r) => !kept.includes(r))) { const i = old.findIndex((o) => o > r && !/tools\//.test(o)); old.splice(i < 0 ? old.length : i, 0, r); }
    const body = [...first, ...old].map((r) => `    {\n      "path": "${r}"\n    }`).join(",\n");
    writeFileSync(file, text.replace(m[0], `"references": [\n${body}\n  ]`));
  }
}
let n = 0;
for (const p of only.length ? only : all) {
  if (names.has(p)) continue;
  const own = JSON.parse(readFileSync(join(P, p, "package.json"), "utf8")); const to = new Map(); let count = 0; const changed = [], odd = [];
  for (const f of files(join(P, p))) {
    const text = readFileSync(f, "utf8");
    const out = text.replace(USE, (whole, verb, type, items, from) => {
      if (!olds.has(from) || from === own.name) return whole;
      if (/\/\/|\/\*/.test(items)) { odd.push(`${relative(join(P, p), f)}: a comment within the import from ${from}`); return whole; }
      const by = new Map();
      for (const it of items.split(",").map((s) => s.trim()).filter(Boolean)) { const a = it.replace(/^type /, "").split(" as ")[0].trim(); const t = moved.get(`${from}\0${a}`) ?? from; by.set(t, [...(by.get(t) ?? []), it]); }
      if (by.size === 1 && by.has(from)) return whole;
      for (const [t, its] of by) if (t !== from) { count += its.length; to.set(t, (to.get(t) ?? 0) + its.length); }
      return [...by].map(([t, its]) => `${verb} ${type ?? ""}{ ${its.join(", ")} } from "${t}";`).join("\n");
    });
    for (const [, how, from] of out.matchAll(/(import (?:type )?\* as \w+ from |import\(|export \* from |require\()"(@civicsmith\/[^"]+)"/g)) if (olds.has(from) && from !== own.name) odd.push(`${relative(join(P, p), f)}: ${how.trim()} ${from}`);
    if (out !== text) { changed.push(relative(join(P, p), f)); if (write) writeFileSync(f, out); }
  }
  if (write && count) settle(p, own);
  if (count || odd.length) { n++; console.log(`${p}: ${count} items, ${changed.length} files, contract ${changed.includes("contract.ts")} -> ${[...to].map(([t, c]) => `${t.slice(12)} ${c}`).join(", ")}${odd.map((o) => `\n   ODD ${o}`).join("")}`); }
}
console.log(`${names.size} names, ${moved.size} items, ${n} users`);
