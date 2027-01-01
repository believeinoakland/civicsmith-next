// Update notices, part 2 (docs/engineering/NOTICES-DESIGN.md): the extraction, the incremental index,
// stale titles, the uses index and the merge-time check.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { openLocal } from "../src/d1-node.js";
import { handle } from "../src/app.js";
import * as core from "../src/core.js";
import { owing } from "./owes.mjs";
import { citationsIn, packageCitations, importsIn, contractItems, contractDiff, extract, fsSource, gitSource, mergeEffects } from "../cli/extract.mjs";
import { packageOf, partsOf } from "../cli/canon.mjs";
import { linesOf, statedNotices } from "../cli/stated.mjs";

const schema = fileURLToPath(new URL("../schema.sql", import.meta.url));
const cli = fileURLToPath(new URL("../cli/canon.mjs", import.meta.url));
const arch = { by: "test-session", role: "architect" };
const fold = (db, req, who) => core.fold(db, owing(req), who);
const fresh = () => openLocal(":memory:", schema);

// ---------- the extraction ----------

const SOURCE = `import { Edition, sign as signIt } from "@civicsmith/found-signatures";
import * as time from "@civicsmith/found-civil-time";
import { unused } from "@civicsmith/found-signatures";

// canon:aaaaaa — The publisher signs the edition
export function publish(e: Edition): void {
  const n = 1; // canon:zzzzzz — a comment after code is not a citation
  // canon:bbbbbb — Editions are numbered
  signIt(e, time.now());
}

// canon:cccccc — Members
export interface Publisher {
  // canon:dddddd — Close
  close(): void;
}

export const ops = {
  // canon:eeeeee — An op
  withdraw: () => {
    // canon:ffffff — Inside the op
    return 1;
  },
};

class Shelf {
  // canon:gggggg — A method
  put(): void {}
}

const text = "// canon:hhhhhh — inside a string";
`;

test("extraction: each citation attaches to its nearest enclosing declaration (item 135), with its title as written", () => {
  const got = citationsIn(SOURCE, "a.ts").map((c) => [c.key, c.title, c.line, c.declaration]);
  assert.deepEqual(got, [
    ["aaaaaa", "The publisher signs the edition", 5, "publish"],
    ["bbbbbb", "Editions are numbered", 8, "publish"],
    ["cccccc", "Members", 12, "Publisher"],
    ["dddddd", "Close", 14, "Publisher.close"],
    ["eeeeee", "An op", 19, "ops.withdraw"],
    ["ffffff", "Inside the op", 21, "ops.withdraw"],
    ["gggggg", "A method", 27, "Shelf.put"],
  ]);
});

test("extraction: a test's citations attach to the test, named within its describe; several stack", () => {
  const src = `describe("publishing", () => {
  // canon:aaaaaa — First
  // canon:bbbbbb — Second
  test("signs the edition", () => {
    const local = () => {
      // canon:cccccc — Deep inside
      return 1;
    };
  });
  it.skip("later", () => {});
});
// canon:dddddd
export {};
`;
  assert.deepEqual(citationsIn(src, "x.test.ts").map((c) => [c.key, c.title, c.declaration]), [
    ["aaaaaa", "First", "publishing › signs the edition"],
    ["bbbbbb", "Second", "publishing › signs the edition"],
    ["cccccc", "Deep inside", "publishing › signs the edition"],
    ["dddddd", "", "(file)"],
  ]);
});

test("extraction: a package's CLAUDE.md cites between its markers, as the whole package", () => {
  const md = "# `found/x`\n\n<!-- canon:keys -->\n```\n// canon:aaaaaa — `found/x`: the package\n// canon:bbbbbb — The one engine\n```\n<!-- /canon:keys -->\n\n// canon:cccccc — outside the markers\n";
  assert.deepEqual(packageCitations(md), [
    { key: "aaaaaa", title: "`found/x`: the package", line: 5, declaration: "package" },
    { key: "bbbbbb", title: "The one engine", line: 6, declaration: "package" },
  ]);
});

test("extraction: imports from other packages name the contract item and the declarations that use it", () => {
  assert.deepEqual(importsIn(SOURCE, "a.ts").map((u) => [u.module, u.item, u.declaration]), [
    ["@civicsmith/found-signatures", "Edition", "publish"],
    ["@civicsmith/found-signatures", "sign", "publish"],
    ["@civicsmith/found-civil-time", "now", "publish"],
    ["@civicsmith/found-signatures", "unused", "(import)"],
  ]);
  const reexp = `export { Edition } from "@civicsmith/found-signatures";\nimport { x } from "node:fs";\n`;
  assert.deepEqual(importsIn(reexp, "b.ts").map((u) => [u.item, u.declaration]), [["Edition", "(re-export)"]]);
});

test("extraction: a contract's items, and what a change to it added, removed or changed", () => {
  const before = contractItems(`/** Signs an edition. */
export function sign(e: string): string;
// canon:aaaaaa — Old title
export type Code = "unsigned" | "stale";
const limit = 3;
export { limit as Limit };
export const gone = 1;
`);
  assert.deepEqual([...before.keys()].sort(), ["Code", "Limit", "gone", "sign"]);
  const after = contractItems(`/** Signs an edition, once. */
export function sign(e: string): string;
// canon:aaaaaa — A new title, which is not a contract change
export type Code = "unsigned" | "stale";
const limit = 3;
export { limit as Limit };
export const added = 2;
`);
  assert.deepEqual(contractDiff(before, after).map((c) => [c.item, c.change]), [["added", "added"], ["gone", "removed"], ["sign", "changed"]]);
  assert.match(contractDiff(before, after).find((c) => c.item === "sign").before, /Signs an edition\. \*\//);
});

test("an item whose code alone was written has not changed, and one whose comment or type did has", () => {
  const declared = contractItems("/** Signs it. */\nexport declare const sign: (e: string) => string;\n");
  const bound = (doc, type) => contractDiff(declared, contractItems(`import { sign as signImpl } from "./src/sign.ts";
/** ${doc} */
export const sign: ${type} = signImpl;
`)).map((c) => c.change);
  assert.deepEqual(bound("Signs it.", "(e: string) => string"), []);
  assert.deepEqual(bound("Signs it, once.", "(e: string) => string"), ["changed"]);
  assert.deepEqual(bound("Signs it.", "(e: number) => string"), ["changed"]);
});

// ---------- fixtures: a small repository of packages ----------

const PKGS = [
  { key: "aaaaa1", title: "`found/signatures` — signing" },
  { key: "aaaaa2", title: "`found/civil-time` — time" },
  { key: "aaaaa3", title: "`kernel/ops` — ops" },
];
const pof = (p) => packageOf(p, PKGS);

function write(root, files) {
  for (const [path, text] of Object.entries(files)) {
    if (text === null) { rmSync(join(root, path), { force: true }); continue; }
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
}
const manifest = (name) => JSON.stringify({ name, exports: { ".": "./contract.ts" } });
const BASE = {
  "packages/found/signatures/package.json": manifest("@civicsmith/found-signatures"),
  "packages/found/signatures/CLAUDE.md": "<!-- canon:keys -->\n```\n// canon:sssss1 — Signing\n```\n<!-- /canon:keys -->\n",
  "packages/found/signatures/contract.ts": "/** Signs. */\nexport function sign(e: string): string;\nexport type Edition = { n: number };\n",
  "packages/found/civil-time/package.json": manifest("@civicsmith/found-civil-time"),
  "packages/found/civil-time/contract.ts": "export function now(): number;\n",
  "packages/kernel/ops/package.json": manifest("@civicsmith/kernel-ops"),
  "packages/kernel/ops/CLAUDE.md": "<!-- canon:keys -->\n```\n// canon:kkkkk1 — Ops\n```\n<!-- /canon:keys -->\n",
  "packages/kernel/ops/contract.ts": "export {};\n",
  "packages/kernel/ops/src/run.ts": `import { sign, type Edition } from "@civicsmith/found-signatures";
// canon:kkkkk2 — An op runs once
export function run(e: Edition) {
  return sign(String(e.n));
}
`,
  "packages/other/unknown/src/a.ts": "// canon:xxxxx1 — no package entry\nexport const a = 1;\n",
};

function repo() {
  const root = mkdtempSync(join(tmpdir(), "canon-extract-"));
  const g = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8" }).trim();
  g("init", "-q", "-b", "main");
  g("config", "user.email", "t@example.invalid");
  g("config", "user.name", "t");
  g("config", "commit.gpgsign", "false");
  const commit = (files, msg) => { write(root, files); g("add", "-A"); g("commit", "-q", "-m", msg); return g("rev-parse", "HEAD"); };
  return { root, g, commit };
}

test("extraction over a tree: citations and uses by package; a folder with no package entry is skipped", () => {
  const { root } = repo();
  write(root, BASE);
  const x = extract(fsSource(root), pof);
  assert.deepEqual(x.unmapped, ["packages/other/unknown"]);
  assert.deepEqual(x.packages.sort(), ["aaaaa1", "aaaaa2", "aaaaa3"]);
  assert.deepEqual(x.citations.filter((c) => c.package === "aaaaa3").map((c) => [c.key, c.path, c.declaration]), [
    ["kkkkk1", "packages/kernel/ops/CLAUDE.md", "package"],
    ["kkkkk2", "packages/kernel/ops/src/run.ts", "run"],
  ]);
  assert.deepEqual(x.uses.map((u) => [u.package, u.provider, u.item, u.declaration]), [
    ["aaaaa3", "aaaaa1", "Edition", "run"],
    ["aaaaa3", "aaaaa1", "sign", "run"],
  ]);
  const only = extract(fsSource(root), pof, ["packages/kernel/ops", "packages/found/gone"]);
  assert.deepEqual(only.packages, ["aaaaa3"]);
});

test("a working tree's files: the tier named dist is source, and a package's own dist folder is not", () => {
  const { root } = repo();
  write(root, { "packages/dist/ai-list/contract.ts": "", "packages/dist/ai-list/dist/contract.ts": "", "packages/kernel/ops/dist/run.ts": "" });
  assert.deepEqual(fsSource(root).list(), ["packages/dist/ai-list/contract.ts"]);
});

// ---------- the index in the canon ----------

async function seedCanon(db) {
  const r = await fold(db, { reason: "seed", ops: [
    { op: "add", ref: "w", kind: "group", title: "The work" },
    { op: "add", ref: "r1", parent: "@w", kind: "requirement", title: "An op runs once" },
    { op: "add", ref: "r2", parent: "@w", kind: "requirement", title: "Signing" },
    { op: "add", ref: "pk", kind: "group", title: "Packages" },
    { op: "add", ref: "sig", parent: "@pk", kind: "package", title: "`found/signatures` — signing" },
    { op: "add", ref: "ops", parent: "@pk", kind: "package", title: "`kernel/ops` — ops" },
    { op: "add", ref: "time", parent: "@pk", kind: "package", title: "`found/civil-time` — time" },
  ] }, arch);
  return r.keys;
}

test("sync: incremental by package (item 139) replaces only the packages sent, and refuses rows outside them", async () => {
  const db = fresh();
  const k = await seedCanon(db);
  await core.syncCitations(db, [
    { key: k.r1, path: "packages/kernel/ops/src/run.ts", line: 2, package: k.ops, title: "An op runs once", declaration: "run" },
    { key: k.r2, path: "packages/found/signatures/CLAUDE.md", line: 3, package: k.sig, title: "Signing", declaration: "package" },
  ], { uses: [{ package: k.ops, provider: k.sig, item: "sign", path: "packages/kernel/ops/src/run.ts", declaration: "run" }] });
  const r = await core.syncCitations(db, [
    { key: k.r1, path: "packages/kernel/ops/src/run.ts", line: 7, package: k.ops, title: "An op runs once", declaration: "run" },
  ], { uses: [], packages: [k.ops] });
  assert.deepEqual([r.citations, r.uses, r.packages], [1, 0, 1]);
  const rows = (await db.prepare("SELECT package, line FROM citation ORDER BY package").all()).results.map((x) => ({ ...x }));
  assert.deepEqual(rows.sort((a, b) => a.line - b.line), [{ package: k.sig, line: 3 }, { package: k.ops, line: 7 }]);
  assert.equal((await core.usesOf(db, k.sig)).length, 0);
  await assert.rejects(core.syncCitations(db, [{ key: k.r1, path: "p", line: 1, package: k.sig }], { packages: [k.ops] }), /not among the packages/);
});

test("stale lists exactly the citations whose title differs from the entry's (item 190), and uses lists who uses a contract", async () => {
  const db = fresh();
  const k = await seedCanon(db);
  await core.syncCitations(db, [
    { key: k.r1, path: "packages/kernel/ops/src/run.ts", line: 2, package: k.ops, title: "An op runs once", declaration: "run" },
    { key: k.r2, path: "packages/kernel/ops/src/run.ts", line: 5, package: k.ops, title: "Signing", declaration: "run" },
    { key: "zzzzzz", path: "packages/kernel/ops/src/run.ts", line: 9, package: k.ops, title: "Gone", declaration: "run" },
  ], { uses: [
    { package: k.ops, provider: k.sig, item: "sign", path: "packages/kernel/ops/src/run.ts", declaration: "run" },
    { package: k.ops, provider: k.sig, item: "Edition", path: "packages/kernel/ops/src/run.ts", declaration: "run" },
  ] });
  await fold(db, { reason: "retitle", ops: [{ op: "edit", key: k.r2, title: "Every edition is signed" }] }, arch);
  assert.deepEqual((await core.stale(db, k.ops)).map((s) => [s.key, s.written, s.title, s.declaration]), [
    [k.r2, "Signing", "Every edition is signed", "run"],
    ["zzzzzz", "Gone", null, "run"],
  ]);
  assert.deepEqual((await core.usesOf(db, k.sig)).map((u) => [u.item, u.package, u.declaration]), [["Edition", k.ops, "run"], ["sign", k.ops, "run"]]);
  assert.deepEqual((await core.titles(db, [k.r2])).map((t) => t.title), ["Every edition is signed"]);
});

test("a package whose only citations are its CLAUDE.md's has no code yet and isn't among those to look at; sites show declarations", async () => {
  const db = fresh();
  const k = await seedCanon(db);
  await fold(db, { reason: "impl", ops: [{ op: "link", src: k.sig, rel: "implements", dst: k.w }] }, arch);
  await core.syncCitations(db, [
    { key: k.r2, path: "packages/found/signatures/CLAUDE.md", line: 3, package: k.sig, title: "Signing", declaration: "package" },
    { key: k.r1, path: "packages/kernel/ops/src/run.ts", line: 2, package: k.ops, title: "An op runs once", declaration: "run" },
  ]);
  const e = await fold(db, { reason: "edit both", ops: [{ op: "edit", key: k.r2, body: "x" }, { op: "edit", key: k.r1, body: "y" }],
    owes: { [k.r1]: [{ package: k.ops, asks: "Run it once." }] } }, arch);
  assert.deepEqual((await core.change(db, e.applied)).notices.find((n) => n.key === k.r2).looked_at, []);
  const [n] = await core.notices(db, { package: k.ops });
  assert.deepEqual(n.diff.sites.map((s) => ({ ...s })), [{ path: "packages/kernel/ops/src/run.ts", line: 2, declaration: "run" }]);
});

// ---------- the merge-time check (items 184, 191) ----------

test("merged: a newly cited entry that changed after the branch left main raises a requirement notice; a rerun raises nothing", async () => {
  const db = fresh();
  const k = await seedCanon(db);
  await fold(db, { reason: "before the branch", ops: [{ op: "edit", key: k.r1, body: "early" }] }, arch);
  await new Promise((r) => setTimeout(r, 5));
  const departed = new Date().toISOString();
  await new Promise((r) => setTimeout(r, 5));
  const one = await fold(db, { reason: "while it was written", ops: [{ op: "edit", key: k.r1, body: "later" }] }, arch);
  await fold(db, { reason: "title only", ops: [{ op: "edit", key: k.r2, title: "Signing, retitled" }] }, arch);
  await core.syncCitations(db, [{ key: k.r1, path: "packages/kernel/ops/src/run.ts", line: 2, package: k.ops, title: "An op runs once", declaration: "run" }]);
  const body = { source: "merge abc123", departed_at: departed, contract: [], cited: [
    { package: k.ops, key: k.r1, sites: [{ path: "packages/kernel/ops/src/run.ts", declaration: "run" }] },
    { package: k.ops, key: k.r2, sites: [] },
    { package: k.time, key: k.r1, sites: [] }, // no code: not a package that exists yet
  ] };
  const r = await core.merged(db, body);
  assert.deepEqual(r.raised, [{ package: k.ops, kind: "requirement", subject: k.r1, changes: [one.applied] }]);
  const [n] = await core.notices(db, { package: k.ops });
  assert.equal(n.since, one.applied);
  assert.deepEqual([n.diff.before.body, n.diff.after.body], ["early", "later"]);
  assert.match(n.detail, /Newly cited by merge abc123 at packages\/kernel\/ops\/src\/run\.ts \(run\)/);
  assert.deepEqual((await core.merged(db, body)).raised, []);
  await assert.rejects(core.merged(db, { source: "m" }), /departed_at/);
});

test("who must act: a line's packages get its notice; what no line covers, or can't be read, goes to the contract's own package", () => {
  const names = { "found/signatures": "s", "kernel/ops": "o", "found/civil-time": "t" };
  const item = (name, users) => ({ provider: "s", item: name, change: "changed", before: "a", after: "b", users });
  const of = (lines, contract) => statedNotices({ contract, lines, source: "merge m", keyOf: (n) => names[n] ?? null, nameOf: (k) => Object.keys(names).find((n) => names[n] === k) }).notices;
  const lines = linesOf("## Must act\n\n- `found/signatures` `sign` -> `kernel/ops`, `found/civil-time`: give the\n  edition whole.\n- found/signatures * → none: comments.\n\n## Owes\n\n- found/signatures sign -> kernel/ops: no.\n");
  const [one, ...more] = of(lines, [item("sign", ["o", "t"]), item("Edition", ["o"])]);
  assert.deepEqual([one.package, one.subject, one.packages, more], ["s", "found/signatures.sign", ["o", "t"], []]);
  assert.match(one.detail, /give the edition whole\.\n\nsign, changed\.\nBefore:\na\nAfter:\nb$/);
  // an item nobody uses needs no line; two that are used and have none make one notice
  const left = of([], [item("sign", ["o", "t"]), item("Edition", ["o"]), item("Unused", [])]);
  assert.deepEqual(left.map((n) => n.packages), [["s"]]);
  assert.match(left[0].detail, /- sign \(changed\), used by kernel\/ops, found\/civil-time\n- Edition \(changed\), used by kernel\/ops\n\n/);
  // a package misnamed is told of, though another line covers the item
  const misnamed = of(["found/signatures sign -> kernel/opps: x", "found/signatures * -> none: y"], [item("sign", ["o"])]);
  assert.deepEqual(misnamed.map((n) => n.packages), [["s"]]);
  assert.match(misnamed[0].detail, /can't be read:\n- found\/signatures sign -> kernel\/opps: x/);
});

test("merged over a repository: newly cited entries and changed contract items between two commits", () => {
  const { root, commit } = repo();
  const base = commit(BASE, "base");
  const head = commit({
    "packages/kernel/ops/src/run.ts": `import { sign, type Edition } from "@civicsmith/found-signatures";
// canon:kkkkk2 — An op runs once
export function run(e: Edition) {
  // canon:kkkkk3 — An op refuses twice
  return sign(String(e.n));
}
`,
    "packages/found/signatures/contract.ts": "/** Signs, once. */\nexport function sign(e: string): string;\nexport type Edition = { n: number };\nexport const added = 1;\n",
    "packages/found/civil-time/src/now.ts": "// canon:ttttt1 — Time is civil\nexport const x = 1;\n",
  }, "head");
  const dirs = ["packages/found/civil-time", "packages/found/signatures", "packages/kernel/ops"];
  const fx = mergeEffects(gitSource(root, base), gitSource(root, head), pof, dirs);
  // civil-time had no code before, so all it cites is new; signatures still has none, so it cites nothing yet.
  assert.deepEqual(fx.cited.map((c) => [c.package, c.key, c.sites.map((s) => s.declaration)]), [
    ["aaaaa2", "ttttt1", ["(file)"]],
    ["aaaaa3", "kkkkk3", ["run"]],
  ]);
  assert.deepEqual(fx.contract.map((c) => [c.provider, c.item, c.change]), [["aaaaa1", "sign", "changed"]]);
});

test("the command: sync-cites --since and merged run end to end against a local canon", async () => {
  const { root, commit } = repo();
  const dbFile = join(mkdtempSync(join(tmpdir(), "canon-db-")), "canon.db");
  const run = (...a) => execFileSync(process.execPath, [cli, ...a, "--as", "architect", "--by", "ci"], { cwd: root, encoding: "utf8", env: { ...process.env, CANON_DB: dbFile } });
  const foldFile = join(root, "..", `fold-${Date.now()}.json`);
  writeFileSync(foldFile, JSON.stringify(owing({ reason: "seed", ops: [
    { op: "add", ref: "pk", kind: "group", title: "Packages" },
    { op: "add", ref: "a", parent: "@pk", kind: "package", title: "`found/signatures` — signing" },
    { op: "add", ref: "b", parent: "@pk", kind: "package", title: "`kernel/ops` — ops" },
    { op: "add", ref: "r", kind: "requirement", title: "An op runs once" },
  ] })));
  const { keys, applied } = JSON.parse(run("fold", foldFile, "--json"));
  assert.match(run("show", applied), new RegExp(`^${applied} {2}applied .*\n {2}seed\n[^]*notices on ${keys.r} An op runs once:\n {4}none`));
  const files = JSON.parse(JSON.stringify(BASE).replaceAll("kkkkk2", keys.r));
  const base = commit(files, "base");
  assert.match(run("sync-cites"), /citations and 2 uses \(the whole index\)/);
  const page = "docs/engineering/slices/port/owed/unit.md", changed = "export function sign(e: number): string;\nexport type Edition = { n: number };\n";
  const unsaid = commit({ "packages/found/signatures/contract.ts": changed }, "changed");
  assert.match(run("merged", "--base", base, "--head", unsaid, "--dry-run"), new RegExp(`sign {2}changed {2}← kernel/ops\n\nThe merge would raise:\ncontract notice on ${keys.a} `));
  const head = commit({ [page]: "## Must act\n\n- `found/signatures` `sign` -> `kernel/ops`: give it a number.\n" }, "head");
  assert.match(run("sync-cites", "--since", base), /in 1 packages/);
  assert.match(run("merged", "--base", base, "--head", head), new RegExp(`^contract notice on ${keys.b} kernel/ops: found/signatures\\.sign\n$`));
  assert.match(run("merged", "--base", base, "--head", head), /no notices to raise/);
  // a page's line was said of the merge that brought it, and not of a later one
  const later = commit({ "packages/found/signatures/contract.ts": changed.replace("number)", "bigint)"), [page]: "# Unit\n\n## Must act\n\n- `found/signatures` `sign` -> `kernel/ops`: give it a number.\n" }, "later");
  assert.match(run("merged", "--base", head, "--head", later, "--dry-run"), new RegExp(`raise:\ncontract notice on ${keys.a} `));
  assert.match(run("uses", "packages/found/signatures"), /sign {2}← .* packages\/kernel\/ops\/src\/run\.ts \(run\)/);
  // the code's citation is current; the CLAUDE.md's fixture key is no entry of this canon
  const stale = run("stale", keys.b);
  assert.match(stale, /CLAUDE\.md:3 \(package\) {2}canon:kkkkk1 — Ops\n {6}now: \(no such entry\)/);
  assert.doesNotMatch(stale, /run\.ts/);
  writeFileSync(join(root, "packages/kernel/ops/src/run.ts"), files["packages/kernel/ops/src/run.ts"].replace("An op runs once", "An op runs"));
  assert.match(run("stale", "packages/kernel/ops", "--local"), /now: An op runs once/);
  // a package may cite more entries than D1 takes values in one query
  const many = Array.from({ length: 130 }, (_, i) => `z${String(i).padStart(5, "0")}`);
  const cited = join(root, "packages/kernel/ops/src/many.ts");
  writeFileSync(cited, `${many.map((k) => `// canon:${k} — Gone`).join("\n")}\nexport const many = 1;\n`);
  const local = run("stale", "kernel/ops", "--local");
  assert.equal(local.match(/\(no such entry\)/g).length, many.length + 1);
  assert.match(local, /now: An op runs once/);
  rmSync(cited);
  assert.match(run("notices", keys.b), /found\/signatures\.sign/);
  // a package is known by its key, its name or its folder, and one the canon does not have is refused, not answered as empty
  for (const named of ["kernel/ops", "packages/kernel/ops", "packages/kernel/ops/"]) assert.equal(run("notices", named), run("notices", keys.b));
  assert.match(run("notices", "found/signatures"), /no open notices/);
  for (const unknown of ["kernel/opps", "ops", keys.r]) assert.throws(() => run("notices", unknown), /no (current )?package entry/);
  const detail = join(root, "..", `notice-${Date.now()}.txt`);
  writeFileSync(detail, "sign takes a team");
  assert.match(run("notice", "found/signatures", "sign", detail, "--kind", "contract", "--packages", "kernel/ops"), new RegExp(`raised for ${keys.b}`));
  assert.match(run("notices", "kernel/ops", "--take"), /taken by ci/);
  assert.match(run("notices", "kernel/ops"), /no open notices/);
});

test("the command: every package goes in parts D1 takes, broken off and taken up again", async () => {
  const { root, commit } = repo();
  const dbFile = join(mkdtempSync(join(tmpdir(), "canon-db-")), "canon.db");
  const env = { ...process.env, CANON_DB: dbFile };
  const run = (...a) => execFileSync(process.execPath, [cli, ...a, "--as", "architect", "--by", "ci"], { cwd: root, encoding: "utf8", env });
  // more packages than D1 binds values, and more in all than it takes in one batch
  const names = Array.from({ length: 130 }, (_, i) => `p${String(i).padStart(3, "0")}`), long = "x".repeat(280_000);
  const keys = Object.fromEntries(names.map((n) => [n, `pp0${n.slice(1)}`]));
  const db = openLocal(dbFile, schema);
  for (const n of names) await db.prepare("INSERT INTO entry (key, title, kind) VALUES (?, ?, 'package')").bind(keys[n], `\`found/${n}\` — ${n}`).run();
  commit(Object.fromEntries(names.flatMap((n) => [[`packages/found/${n}/package.json`, `{"name":"@civicsmith/${n}"}`],
    [`packages/found/${n}/src/a.ts`, `// canon:${keys.p000} — ${long}\nexport const a = 1;\n`]])), "many");
  const held = () => db.db.prepare("SELECT DISTINCT package FROM citation ORDER BY package").all().map((r) => r.package);
  const all = names.map((n) => keys[n]).sort();
  // rows of a package that is no longer there, and a canon that fails at one package's rows
  db.db.exec("INSERT INTO citation (key, path, line, package) VALUES ('zzzzz9', 'packages/found/gone/a.ts', 1, 'zzzzz9')");
  db.db.exec(`CREATE TRIGGER broken BEFORE INSERT ON citation WHEN NEW.package = '${keys.p060}' BEGIN SELECT RAISE(ABORT, 'the disk is full'); END`);
  const failed = spawnSync(process.execPath, [cli, "sync-cites"], { cwd: root, encoding: "utf8", env });
  assert.equal(failed.status, 1);
  assert.match(failed.stderr, /internal error: the disk is full \(POST \/api\/citations, HTTP 500\); trying again/);
  const [, count, from] = /(\d+) of 130 packages were sent; take it up again with: sync-cites --from (found\/p\d+)/.exec(failed.stderr);
  assert.equal(from, `found/${names[Number(count)]}`);
  assert.ok(Number(count) > 0 && Number(count) <= 60);
  assert.equal(held().length, Number(count) + 1);
  db.db.exec("DROP TRIGGER broken");
  assert.match(run("sync-cites", "--from", from), new RegExp(`^${130 - Number(count)} citations`));
  assert.deepEqual(held(), all);
  assert.match(run("sync-cites"), /^130 citations and 0 uses \(the whole index\)/);
  assert.deepEqual(held(), all);
});

test("the parts hold whole packages, in order, each package once and none left out", () => {
  const packages = Array.from({ length: 200 }, (_, i) => `p${i}`);
  const parts = partsOf({ packages, citations: [{ key: "a", package: "p150" }, { key: "b", package: "p3" }], uses: [{ item: "u", package: "p150" }] });
  assert.deepEqual(parts.flatMap((p) => p.packages), packages);
  assert.ok(parts.every((p) => p.packages.length <= 90 && [...p.citations, ...p.uses].every((r) => p.packages.includes(r.package))));
  assert.equal(parts.flatMap((p) => [...p.citations, ...p.uses]).length, 3);
});

test("the API: stale, uses and merged", async () => {
  const e = { DB: fresh(), SESSION_TOKEN: "s", BOB_TOKEN: "b" };
  const call = async (method, path, body) => (await handle(new Request("http://x" + path, { method, headers: { authorization: "Bearer s", "x-canon-role": "builder" }, body: body && JSON.stringify(body) }), e)).json();
  const k = await seedCanon(e.DB);
  await call("POST", "/api/citations", { packages: [k.ops], citations: [{ key: k.r1, path: "packages/kernel/ops/a.ts", line: 1, package: k.ops, title: "Old", declaration: "f" }],
    uses: [{ package: k.ops, provider: k.sig, item: "sign", path: "packages/kernel/ops/a.ts", declaration: "f" }] });
  assert.equal((await call("GET", "/api/stale?package=" + k.ops))[0].written, "Old");
  assert.equal((await call("GET", "/api/uses?package=" + k.sig))[0].item, "sign");
  const r = await call("POST", "/api/merged", { source: "merge x", departed_at: "2026-01-01T00:00:00Z", cited: [{ package: k.ops, key: k.r1, sites: [] }] });
  assert.equal(r.raised[0].package, k.ops);
});
