// The commands that look at the whole: tiers, coverage, outline, the notices that stand in a unit's way, and the key lists.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { asksOfCode, atOrBelow, coverage, dependencies, noticeAsks, owed, standing, upward } from "../cli/checks.mjs";
import { contractOutline } from "../cli/extract.mjs";

const cli = fileURLToPath(new URL("../cli/canon.mjs", import.meta.url));
const held = (files) => ({ list: () => Object.keys(files).sort(), read: (p) => files[p] });
const manifest = (name, dependencies = {}, devDependencies = {}) => JSON.stringify({ name, dependencies, devDependencies });

// ---------- tiers ----------

const TREE = held({
  "packages/found/a/package.json": manifest("@c/a"),
  "packages/kernel/b/package.json": manifest("@c/b", { "@c/a": "workspace:*", "left-pad": "1.0.0" }, { "@c/c": "workspace:*" }),
  "packages/slice/c/package.json": manifest("@c/c", { "@c/b": "workspace:*" }),
  "packages/slice/d/package.json": manifest("@c/d", { "@c/c": "workspace:*" }),
});
const TIER = { "packages/found/a": "foundations", "packages/kernel/b": "kernel", "packages/slice/c": "slices", "packages/slice/d": "slices" };

// canon:r5xmbv — Five tiers, and a package imports only from tiers below its own
test("a dependency on a higher tier is found, and said to be the tests' alone where it is; one within a tier is not", () => {
  const found = upward(dependencies(TREE), (d) => TIER[d]);
  assert.deepEqual(found.up, [{ from: "packages/kernel/b", to: "packages/slice/c", tiers: ["kernel", "slices"], testsOnly: true }]);
  assert.deepEqual([found.count, found.unknown], [4, []]);
});

test("a package whose tier the canon doesn't give is named, not passed over", () => {
  assert.deepEqual(upward(dependencies(TREE), (d) => (d === "packages/found/a" ? undefined : TIER[d])).unknown, ["packages/found/a"]);
});

// ---------- coverage ----------

const ENTRIES = [
  { key: "g1", parent: null, kind: "group", standing: "settled" },
  { key: "r1", parent: "g1", kind: "rule", standing: "settled" },
  { key: "r2", parent: "g1", kind: "rule", standing: "settled" },
  { key: "r3", parent: "g1", kind: "rule", standing: "open" },
  { key: "g2", parent: "g1", kind: "group", standing: "settled" },
  { key: "d1", parent: "g2", kind: "design", standing: "provisional" },
  { key: "c1", parent: "g2", kind: "convention", standing: "settled" },
  { key: "r9", parent: null, kind: "rule", standing: "settled" },
];
const at = (key, path, declaration = "f") => ({ key, path, declaration });

test("a package owes what it implements and all below it, once; a word's definition and an open entry ask nothing of code", () => {
  const list = owed(["g1", "d1"], ENTRIES);
  assert.deepEqual(list.map((e) => e.key).sort(), ["c1", "d1", "r1", "r2", "r3"]);
  assert.deepEqual(list.filter(asksOfCode).map((e) => e.key).sort(), ["d1", "r1", "r2"]);
});

test("coverage tells code from tests, counts a group's citation for what is under it, and never CLAUDE.md's list", () => {
  const cited = [
    at("r1", "packages/kernel/b/src/x.ts"), at("r1", "packages/kernel/b/test/x.test.ts"),
    at("r2", "packages/kernel/b/CLAUDE.md", "package"),
    at("g2", "packages/kernel/b/contract.ts"),
  ];
  const c = coverage(owed(["g1", "r9"], ENTRIES), ENTRIES, [...cited, at("r9", "packages/kernel/b/test/x.test.ts")]);
  const keys = Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v.map((e) => e.key).sort()]));
  assert.deepEqual(keys, { both: ["r1"], code: ["d1"], test: ["r9"], neither: ["r2"], asksNothing: ["c1", "r3"] });
});

// ---------- outline ----------

test("an outline gives each exported item its type and first sentence, and nothing of what binds or explains it", () => {
  const text = `import { signImpl } from "./src/sign.ts";
// ---- signing ----

/** The edition, e.g. the third. It has more to say. */
// canon:aaaaaa — Editions
export type Edition = {
  /** Its number. */
  readonly n: number; // from 1
};
type Hidden = string;
/** Signs an edition \`of a case\`. Refuses none. */
export const sign: (e: Edition) => string = signImpl;
export { Other } from "./other.ts";
`;
  assert.deepEqual(contractOutline(text), [
    { section: "signing" },
    { says: "The edition, e.g. the third.", type: "type Edition = { readonly n: number; }" },
    { says: "Signs an edition `of a case`.", type: "const sign: (e: Edition) => string" },
    { says: "", type: 'export { Other } from "./other.ts"' },
  ]);
});

// ---------- the notices in a unit's way ----------

const entry = (over = {}) => ({ title: "t", kind: "rule", standing: "settled", status: "current", why: "w", body: "b", parent: "p", pos: 0, ...over });
const requirement = (before, after, when = "2026-01-01T00:00:00Z") => ({ kind: "requirement", at: when, diff: { before, after } });

test("a notice asks nothing of the code only where a title, a reason or a place is all that changed", () => {
  assert.equal(noticeAsks(requirement(entry(), entry({ why: "x", title: "u", parent: "q" }))), false);
  for (const n of [
    requirement(entry(), entry({ body: "c", why: "x" })),
    requirement(entry(), entry({ standing: "provisional" })),
    requirement(entry(), entry({ status: "retired" })),
    requirement(null, entry()),
    requirement(entry(), entry()),
    { kind: "contract", at: "2026-01-01T00:00:00Z" },
    { kind: "flaw", at: "2026-01-01T00:00:00Z" },
  ]) assert.equal(noticeAsks(n), true);
});

test("a notice raised after the unit began doesn't stand in its way, and is still told", () => {
  const early = requirement(null, entry(), "2026-01-01T00:00:00Z"), late = requirement(null, entry(), "2026-01-03T00:00:00Z");
  const nothing = requirement(entry(), entry({ why: "x" }));
  assert.deepEqual(standing([early, late, nothing], "2026-01-02T00:00:00Z"), { inTheWay: [early], later: [late], askNothing: 1 });
});

test("what is at or below a package is every package it rests on, directly or not, and never what its tests alone use", () => {
  const deps = dependencies(TREE);
  assert.deepEqual(atOrBelow(deps, ["packages/slice/d"]), ["packages/found/a", "packages/kernel/b", "packages/slice/c", "packages/slice/d"]);
  assert.deepEqual(atOrBelow(deps, ["packages/kernel/b"]), ["packages/found/a", "packages/kernel/b"]);
});

// ---------- the commands ----------

function repository(t) {
  const root = mkdtempSync(join(tmpdir(), "canon-checks-")), outside = mkdtempSync(join(tmpdir(), "canon-checks-db-"));
  t.after(() => { rmSync(root, { recursive: true, force: true }); rmSync(outside, { recursive: true, force: true }); });
  const env = { ...process.env, CANON_DB: join(outside, "canon.db"), GIT_CONFIG_GLOBAL: "/dev/null",
    GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.org", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.org" };
  const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", env, stdio: ["ignore", "pipe", "ignore"] }).trim();
  const run = (...a) => {
    const r = spawnSync(process.execPath, ["--no-warnings", cli, ...a, "--as", "architect"], { cwd: root, encoding: "utf8", env });
    return { status: r.status, out: r.stdout.trim(), err: r.stderr };
  };
  const write = (files) => { for (const [p, text] of Object.entries(files)) { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), text); } };
  const commit = (files, when) => { write(files); git("add", "-A"); execFileSync("git", ["commit", "-qm", "c", "--date", when], { cwd: root, env }); return git("rev-parse", "HEAD"); };
  const file = (name, value) => { const p = join(outside, name); writeFileSync(p, typeof value === "string" ? value : JSON.stringify(value)); return p; };
  git("init", "-q", "-b", "main");
  const { a, b, r } = JSON.parse(run("fold", file("seed.json", { reason: "seed", ops: [
    { op: "add", ref: "p", kind: "group", title: "Packages" },
    { op: "add", kind: "property", title: "tier", ref: "tier" },
    { op: "add", ref: "a", parent: "@p", kind: "package", title: "`found/signatures`: signing" },
    { op: "add", ref: "b", parent: "@p", kind: "package", title: "`kernel/ops`: ops" },
    { op: "prop", key: "@a", name: "tier", value: "foundations" },
    { op: "prop", key: "@b", name: "tier", value: "kernel" },
    { op: "add", ref: "r", kind: "rule", title: "An op runs once" },
    { op: "link", src: "@b", rel: "implements", dst: "@r" },
  ] })).out).keys;
  const list = "# x\n\n<!-- canon:keys -->\n<!-- /canon:keys -->\n";
  const base = commit({
    "packages/found/signatures/package.json": manifest("@civicsmith/found-signatures"),
    "packages/found/signatures/contract.ts": "/** Signs it. Twice. */\nexport const sign: () => string = signImpl;\n",
    "packages/found/signatures/CLAUDE.md": list,
    "packages/kernel/ops/package.json": manifest("@civicsmith/kernel-ops", { "@civicsmith/found-signatures": "workspace:*" }),
    "packages/kernel/ops/src/run.ts": `// canon:${r} — An op runs once\nexport const run = 1;\n`,
    "packages/kernel/ops/CLAUDE.md": list,
  }, "2020-01-01T00:00:00Z");
  git("update-ref", "refs/remotes/origin/main", base);
  return { root, run, commit, file, base, a, b, r };
}

// canon:s6cae3 — Entries that govern a whole package are cited once, in its `CLAUDE.md`
test("package-keys --check refuses a list that isn't the canon's, says what to run, and passes once it was run", (t) => {
  const { root, run, commit, base } = repository(t);
  const before = readFileSync(join(root, "packages/kernel/ops/CLAUDE.md"), "utf8");
  const refused = run("package-keys", "--check");
  assert.equal(refused.status, 1);
  assert.match(refused.out, /package-keys packages\/found\/signatures\n.*package-keys packages\/kernel\/ops$/);
  assert.equal(readFileSync(join(root, "packages/kernel/ops/CLAUDE.md"), "utf8"), before, "a check writes nothing");
  assert.equal(run("package-keys", "packages/kernel/ops").status, 0);
  commit({}, "2020-01-02T00:00:00Z");
  // only the packages changed since the commit given are looked at
  const passed = run("package-keys", "--check", "--since", base);
  assert.deepEqual([passed.status, passed.out], [0, "1 key lists are what the canon says"]);
});

test("notices --below refuses a unit while a package under it has a notice older than the unit, and lets it by once that is closed", (t) => {
  const { run, commit, file, a } = repository(t);
  const [id] = [run("notice", a, "sign", file("n.txt", "It signs twice."), "--kind", "flaw")].map(() => JSON.parse(run("notices", a, "--json").out)[0].id);
  commit({ "packages/kernel/ops/src/more.ts": "export const more = 1;\n" }, "2090-01-01T00:00:00Z");
  const refused = run("notices", "--below", "kernel/ops");
  assert.equal(refused.status, 1);
  assert.match(refused.out, new RegExp(`1 open notices stand in the way[^]*${a} {2}found/signatures: ${id} \\(sign\\)`));
  assert.equal(run("notices-done", id, "--by", "#1").status, 0);
  assert.equal(run("notices", "--below", "kernel/ops").status, 0);
});

test("notices --below lets a unit by that began before the notice", (t) => {
  const { run, commit, file, a } = repository(t);
  commit({ "packages/kernel/ops/src/more.ts": "export const more = 1;\n" }, "2020-01-02T00:00:00Z");
  run("notice", a, "sign", file("n.txt", "It signs twice."), "--kind", "flaw");
  const passed = run("notices", "--below", "packages/kernel/ops");
  assert.equal(passed.status, 0);
  assert.match(passed.out, /1 raised since the unit began/);
});

test("tiers, coverage and outline answer for a package named by its folder, its name or its key", (t) => {
  const { run, a, b } = repository(t);
  assert.deepEqual([run("tiers").status, run("tiers", b).out], [0, "1 packages, 1 dependencies: none on a higher tier"]);
  assert.match(run("coverage", "kernel/ops").out, /1 entries that ask something of code, 0 cited by its code and by a test[^]*cited by code and by no test \(1\)/);
  assert.equal(run("coverage", "kernel").out, run("coverage", "kernel/ops").out);
  assert.match(run("coverage").err, /name a package, or a tier/);
  assert.equal(run("outline", a).out, "const sign: () => string\n    Signs it.");
});
