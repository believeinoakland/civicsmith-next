// The contract lookup: outline, its search among a package's providers, item, and uses narrowed to one item.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { folderIn, itemsIn, outline, searchItems } from "../cli/contracts.mjs";

const cli = fileURLToPath(new URL("../cli/canon.mjs", import.meta.url));
const held = (files) => ({ list: () => Object.keys(files).sort(), read: (p) => files[p] });
const manifest = (name, dependencies = {}, devDependencies = {}) => JSON.stringify({ name, dependencies, devDependencies });

const SIGNING = `// The contract of \`found/signing\`: signing.
//
// Rule: sight. An edition the caller may not see
// answers as one that isn't held.
//
// Rule: order. Editions are signed in order.

import type { Clock as Time, Scope } from "@c/kernel-store";
import { signImpl } from "./src/sign.ts";

// ---- signing ----
// Each act below is run once.

/** The edition, e.g. the third. It has more to say. */
// canon:aaaaaa — Editions
export type Edition = {
  /** Its number. */
  readonly n: EditionNumber; // from 1
  readonly in: Scope;
};
/** A number from 1. */
export type EditionNumber = number;
/** Nothing of that id is held (rule: sight). */
export type EditionUnknown = "edition_unknown";
type Hidden = string;
/** Signs an edition \`of a case\`. Refuses one that is signed (rules: order, haste). */
// canon:bbbbbb — A signature
export const signEdition: (edition: Edition, clock: Time) => EditionUnknown | Hidden = signImpl;

// ---- reading ----

/** Reads it. */
export function readBack<T>(signEdition: T): Edition { return null as never; }
/** The most there are. */
export const EDITIONS_MAX = 5;
export { Other } from "@c/kernel-store";
`;
const STORE = `// The contract of \`kernel/store\`: storage. It signs nothing.
/** The clock. */
export interface Clock { now(): number }
/** Where rows are. */
export type Scope = "team";
/** Keeps what was signed for an edition. */
export type Kept = string;
export type Other = string;
`;
const FILES = {
  "packages/found/signing/package.json": manifest("@c/found-signing", { "@c/kernel-store": "workspace:*" }),
  "packages/found/signing/contract.ts": SIGNING,
  "packages/found/signing/CLAUDE.md": "<!-- canon:keys -->\n```\n// canon:k7m2qx — `found/signing`: signing\n```\n<!-- /canon:keys -->\n",
  "packages/kernel/store/package.json": manifest("@c/kernel-store"),
  "packages/kernel/store/contract.ts": STORE,
  "packages/slice/cases/package.json": manifest("@c/slice-cases", { "@c/found-signing": "workspace:*" }, { "@c/kernel-store": "workspace:*" }),
  "packages/slice/cases/contract.ts": "/** Signs an edition of a case. */\nexport type Own = string;\n",
};
const TREE = held(FILES), DIR = "packages/found/signing";

test("an outline gives the head, and each exported item by name, kind and first sentence under its section", () => {
  const { head, items } = outline(TREE, DIR);
  assert.equal(head.length, 3);
  assert.equal(head[1], "Rule: sight. An edition the caller may not see\nanswers as one that isn't held.");
  assert.deepEqual(items.map((i) => [i.section, i.name, i.kind, i.says]), [
    ["signing", "Edition", "type", "The edition, e.g. the third."],
    ["signing", "EditionNumber", "type", "A number from 1."],
    ["signing", "EditionUnknown", "type", "Nothing of that id is held (rule: sight)."],
    ["signing", "signEdition", "function", "Signs an edition `of a case`."],
    ["reading", "readBack", "function", "Reads it."],
    ["reading", "EDITIONS_MAX", "const", "The most there are."],
    ["reading", "Other", "re-export", ""],
  ]);
});

test("an op is told from a constant", () => {
  const files = { "packages/a/b/contract.ts": "/** Ends it. */\nexport const end: Op<{}, null> = endImpl;\nexport declare const LIMIT: number;\n" };
  assert.deepEqual(outline(held(files), "packages/a/b").items.map((i) => i.kind), ["op", "const"]);
});

test("a search finds items holding every word, by the beginning of a word: by name first, then by first sentence, then anywhere", () => {
  const dirs = [DIR, "packages/kernel/store"];
  const names = (...words) => searchItems(TREE, dirs, words).map((i) => `${i.package} ${i.name}`);
  assert.deepEqual(names("sign", "edition"), ["found/signing signEdition", "kernel/store Kept", "found/signing readBack"]);
  assert.deepEqual(names("SignEdition"), ["found/signing signEdition", "kernel/store Kept", "found/signing readBack"]);
  assert.deepEqual(names("refuses"), ["found/signing signEdition"]);
  assert.deepEqual(names("hidden", "clock"), ["found/signing signEdition"]);
  assert.deepEqual(names("dition"), []);
  // among those found alike, what can be called comes before the types
  assert.equal(names("edition")[0], "found/signing signEdition");
  assert.throws(() => names("--"), /give the words/);
});

test("an item comes whole, with what it refers to one level deep, and the rest named by where it is", () => {
  const d = itemsIn(TREE, DIR, ["signEdition"]);
  assert.deepEqual(d.items, ["/** Signs an edition `of a case`. Refuses one that is signed (rules: order, haste). */\n// canon: bbbbbb\nexport const signEdition: (edition: Edition, clock: Time) => EditionUnknown | Hidden;"]);
  assert.equal(d.types.length, 3);
  assert.match(d.types[0], /^\/\*\* The edition, e\.g\. the third\. It has more to say\. \*\/\nexport type Edition = \{\n {2}\/\*\* Its number\. \*\/[^]*\};$/);
  assert.deepEqual(d.types.slice(1), ['/** Nothing of that id is held (rule: sight). */\nexport type EditionUnknown = "edition_unknown";', "type Hidden = string;"]);
  assert.deepEqual(d.further, ["EditionNumber"]);
  assert.deepEqual(d.elsewhere, { "kernel/store": ["Clock", "Scope"] });
});

test("an item comes with the rules of the head that it or a type of its names, and with its section's prose; the rest are named", () => {
  const d = itemsIn(TREE, DIR, ["signEdition"]);
  assert.deepEqual(d.rules, ["Rule: sight. An edition the caller may not see\nanswers as one that isn't held.", "Rule: order. Editions are signed in order.", "Each act below is run once."]);
  assert.deepEqual([d.unnamed, d.otherRules], [["haste"], []]);
  const none = itemsIn(TREE, DIR, ["EDITIONS_MAX"]);
  assert.deepEqual([none.rules, none.otherRules], [[], ["sight", "order"]]);
});

test("a head that names no rule is given whole, since nothing can point into it", () => {
  assert.deepEqual(itemsIn(TREE, "packages/kernel/store", ["Scope"]).rules, ["The contract of `kernel/store`: storage. It signs nothing."]);
});

test("several items share what they refer to; a function's body and its parameters' names are no part of it; a re-export says where it is from", () => {
  const both = itemsIn(TREE, DIR, ["signEdition", "Edition", "readBack"]);
  assert.equal(both.items.length, 3);
  assert.deepEqual(both.types.map((x) => /type (\w+)/.exec(x)[1]), ["EditionUnknown", "Hidden", "EditionNumber"]);
  const read = itemsIn(TREE, DIR, ["readBack"]);
  assert.deepEqual([read.items[0], read.types.length], ["/** Reads it. */\nexport function readBack<T>(signEdition: T): Edition;", 1]);
  assert.deepEqual(itemsIn(TREE, DIR, ["Other"]).elsewhere, { "kernel/store": ["Other"] });
});

test("an item the contract doesn't export is refused, with the names near it", () => {
  assert.throws(() => itemsIn(TREE, DIR, ["Hidden"]), /found\/signing has no item Hidden$/);
  assert.throws(() => itemsIn(TREE, DIR, ["edition"]), /no item edition; it has Edition, EditionNumber/);
});

test("a package is named by its folder, its name or the key its CLAUDE.md lists; another is refused", () => {
  for (const a of ["found/signing", "packages/found/signing/", "k7m2qx"]) assert.equal(folderIn(TREE, a), DIR);
  for (const a of ["found/nothing", "k7m2qy", undefined]) assert.throws(() => folderIn(TREE, a));
});

// ---------- the commands ----------

function checkout(t, env = {}, more = {}) {
  const root = mkdtempSync(join(tmpdir(), "canon-contracts-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const [p, text] of Object.entries({ ...FILES, ...more })) { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), text); }
  execFileSync("git", ["init", "-q"], { cwd: root });
  const { CANON_URL, CANON_TOKEN, CANON_DB, ...bare } = process.env;
  return (...a) => {
    const r = spawnSync(process.execPath, ["--no-warnings", cli, ...a], { cwd: root, encoding: "utf8", env: { ...bare, ...env } });
    return { status: r.status, out: r.stdout.trim(), err: r.stderr.trim() };
  };
}

test("outline and item answer from the checkout with no canon to ask", (t) => {
  const run = checkout(t);
  assert.match(run("outline", "found/signing").out, /\n\n---- signing\nEdition {2}type {2}The edition, e\.g\. the third\.\n/);
  // a package's own contract is not searched; those it declares are, its tests' among them
  assert.equal(run("outline", "--for", "slice/cases", "sign", "edition").out,
    "found/signing  signEdition  function  Signs an edition `of a case`.\nkernel/store  Kept  type  Keeps what was signed for an edition.\nfound/signing  readBack  function  Reads it.");
  assert.match(run("outline", "--for", "slice/cases", "nowhere").out, /^\(no item/);
  const two = run("item", "found/signing", "EditionNumber,EDITIONS_MAX", "kernel/store", "Clock");
  assert.match(two.out, /^==== found\/signing\n[^]*EDITIONS_MAX = 5;[^]*rules of the head they don't point to: sight, order\n\n==== kernel\/store\n[^]*interface Clock/);
  for (const a of [["item"], ["item", "found/signing"], ["item", "found/signing", "nothing"], ["outline", "found/nothing"]]) assert.equal(run(...a).status, 1);
});

test("a search shows the first of many and says how many more there are; --all shows every one", (t) => {
  const many = Array.from({ length: 25 }, (_, i) => `/** One. */\nexport type Many${i} = string;`).join("\n");
  const run = checkout(t, {}, { "packages/kernel/store/contract.ts": many });
  assert.match(run("outline", "--for", "slice/cases", "many").out, /^(.*\n){20}\(5 more: /);
  assert.equal(run("outline", "--for", "slice/cases", "many", "--all").out.split("\n").length, 25);
});

test("uses narrows to one item, counts a use of the whole contract with it, and refuses a name the contract doesn't have", (t) => {
  const outside = mkdtempSync(join(tmpdir(), "canon-contracts-db-"));
  t.after(() => rmSync(outside, { recursive: true, force: true }));
  const using = 'import { signEdition } from "@c/found-signing";\nimport * as store from "@c/kernel-store";\nexport const go = () => signEdition(store);\n';
  const run = checkout(t, { CANON_DB: join(outside, "canon.db") }, { "packages/slice/cases/src/go.ts": using.replaceAll("@c/", "@civicsmith/"),
    "packages/found/signing/package.json": manifest("@civicsmith/found-signing"), "packages/kernel/store/package.json": manifest("@civicsmith/kernel-store") });
  const seed = join(outside, "seed.json");
  writeFileSync(seed, JSON.stringify({ reason: "seed", ops: [
    { op: "add", ref: "p", kind: "group", title: "Packages" },
    { op: "add", ref: "a", parent: "@p", kind: "package", title: "`found/signing`: signing" },
    { op: "add", ref: "b", parent: "@p", kind: "package", title: "`slice/cases`: cases" },
    { op: "add", ref: "c", parent: "@p", kind: "package", title: "`kernel/store`: storage" },
  ] }));
  assert.equal(run("fold", seed, "--as", "architect").status, 0);
  assert.equal(run("sync-cites").status, 0);
  assert.match(run("uses", "found/signing", "signEdition").out, /^signEdition {2}← \w{6} `slice\/cases`: cases {2}packages\/slice\/cases\/src\/go\.ts \(go\)$/);
  assert.equal(run("uses", "found/signing", "Edition").out, "(no package uses Edition)");
  assert.match(run("uses", "kernel/store", "Scope").out, /^\* /);
  assert.match(run("uses", "found/signing", "Nothing").err, /has no item Nothing/);
});
