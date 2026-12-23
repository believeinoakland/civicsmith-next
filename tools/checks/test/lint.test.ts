// The rules of the lint that are the repository's own: which casts and which errors quieted it refuses, where it looks,
// and that no package takes itself out of it without saying what it leaves out.

import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const at = (url: string): string => fileURLToPath(new URL(url, import.meta.url));
const CONFIG = at("../../../biome.json");
const RULES = at("../../../tools/lint");
const LISTED = at("../built-files.json");
const PACKAGES = at("../../../packages");
const BIOME = fileURLToPath(import.meta.resolve("@biomejs/biome/bin/biome"));

type Finding = { readonly category: string; readonly location: { readonly path: string } };

/** The lint, with the repository's own configuration, over files that stand nowhere else: for each, how often each rule
 *  found something. */
function linted(files: Readonly<Record<string, string>>): Record<string, Record<string, number>> {
  const root = mkdtempSync(join(tmpdir(), "lint-"));
  try {
    execFileSync("git", ["init", "-q"], { cwd: root });
    cpSync(CONFIG, join(root, "biome.json"));
    cpSync(RULES, join(root, "tools/lint"), { recursive: true });
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    const args = [BIOME, "lint", "--reporter=json", "--max-diagnostics=none", "packages"];
    const run = spawnSync(process.execPath, args, { cwd: root, encoding: "utf8" });
    assert.ok(run.stdout.startsWith("{"), run.stderr);
    const { diagnostics } = JSON.parse(run.stdout) as { diagnostics: readonly Finding[] };
    const found: Record<string, Record<string, number>> = {};
    for (const { category, location } of diagnostics) {
      found[location.path] ??= {};
      const rules = found[location.path] ?? {};
      rules[category] = (rules[category] ?? 0) + 1;
    }
    return found;
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const HEAD = `import { type AnyOp, readItems } from "@civicsmith/kernel-notice";
import { own } from "./own.ts";
declare const v: unknown;
export type Used = AnyOp | typeof readItems | typeof own;
`;
const CASTS = [
  "v as AnyOp",
  "v as unknown as readonly AnyOp[]",
  "v as null | AnyOp",
  "v as { op: AnyOp }",
  "v as Readonly<AnyOp>",
  "v as (AnyOp)[]",
  "v as [AnyOp]",
  "v as ReadonlyMap<string, AnyOp>",
  "<AnyOp>v",
  'v as import("@civicsmith/kernel-notice").AnyOp',
  "v as typeof readItems",
  "readItems as never",
];
const NO_CASTS = ["v as string", "v as typeof own", "own as never", "v satisfies unknown", 'v as "as const"'];
const file = (casts: readonly string[]): string =>
  HEAD + casts.map((cast, i) => `export const x${i} = ${cast};\n`).join("");

// canon:rzqj80 — Every use of another package names an item of its contract
test("every way to write a cast to a handle, or of another package's item to never, is refused; other casts are not", () => {
  const files = Object.fromEntries(CASTS.map((cast, i) => [`packages/slice/a/src/cast${i}.ts`, file([cast])]));
  const found = linted({
    ...files,
    "packages/slice/a/src/others.ts": file(NO_CASTS),
    "packages/slice/a/src/renamed.ts": `import type { AnyOp as Other } from "@civicsmith/kernel-notice";\nexport const x = (v: Other): Other => v;\n`,
    "packages/slice/a/contract.ts": file(["v as AnyOp"]),
    "packages/kernel/a/src/makes.ts": file(["v as AnyOp"]),
    "packages/slice/a/test/a.test.ts": file(["v as AnyOp"]),
    "packages/slice/a/src/said.ts": `${HEAD}// biome-ignore lint/plugin: a list of several can't keep each one's type\nexport const x = v as AnyOp;\n`,
    "packages/slice/a/src/unsaid.ts": `${HEAD}// biome-ignore lint/plugin:\nexport const x = v as AnyOp;\n`,
  });
  const unsaid = found["packages/slice/a/src/unsaid.ts"];
  assert.ok(unsaid !== undefined && (unsaid.plugin ?? 0) > 0, "an exception without its reason is none");
  delete found["packages/slice/a/src/unsaid.ts"];
  assert.deepEqual(found, {
    ...Object.fromEntries(Object.keys(files).map((path) => [path, { plugin: 1 }])),
    "packages/slice/a/src/renamed.ts": { plugin: 1 },
    "packages/slice/a/contract.ts": { plugin: 1 },
  });
});

// canon:z4kz1j — Product packages are written in strict TypeScript
test("`any` and a quieted error are refused in product code wherever it stands, and allowed in tests", () => {
  const any = "export const x: any = 1;\n";
  const expected = "export const y = 1;\n// @ts-expect-error\nexport const x: string = 1;\n";
  const ignored = "export const y = 1;\n// @ts-ignore\nexport const x: string = 1;\n";
  const nested = JSON.stringify({ root: false, extends: "//", files: { includes: ["**", "!test/fixtures/**"] } });
  assert.deepEqual(
    linted({
      "packages/slice/a/src/x.ts": any,
      "packages/slice/a/src/tools/x.ts": any,
      "packages/slice/a/contract.ts": any,
      "packages/slice/a/test/x.ts": any,
      "packages/kernel/a/src/expected.ts": expected,
      "packages/slice/a/src/ignored.ts": ignored,
      "packages/slice/a/test/expected.ts": expected,
      // a package with a configuration of its own is held to the same
      "packages/found/b/biome.json": nested,
      "packages/found/b/src/tools/x.ts": any,
      "packages/found/b/src/expected.ts": expected,
      "packages/found/b/src/cast.ts": file(["v as AnyOp"]),
      "packages/found/b/test/x.ts": any,
    }),
    {
      "packages/slice/a/src/x.ts": { "lint/suspicious/noExplicitAny": 1 },
      "packages/slice/a/src/tools/x.ts": { "lint/suspicious/noExplicitAny": 1 },
      "packages/slice/a/contract.ts": { "lint/suspicious/noExplicitAny": 1 },
      "packages/kernel/a/src/expected.ts": { plugin: 1 },
      "packages/slice/a/src/ignored.ts": { "lint/suspicious/noTsIgnore": 1 },
      "packages/found/b/src/tools/x.ts": { "lint/suspicious/noExplicitAny": 1 },
      "packages/found/b/src/expected.ts": { plugin: 1 },
      "packages/found/b/src/cast.ts": { plugin: 1 },
    },
  );
});

/** What the kernel's contracts mark as made there alone and is plain data: no other package is reached through it. */
const DATA = ["BundleType", "CallContext", "FileUpload", "IdKind", "Provenance", "Statement"];
/** Names a handle goes by that the kernel's contracts don't mark so: two of the kernel's, and one of the interface's. */
const ALSO = ["AnyOp", "BoundStore", "OpRef"];

// canon:rzqj80 — Every use of another package names an item of its contract
test("the lint's two lists of handles are the types the kernel's contracts mark, and no others", () => {
  const marked = globSync("kernel/*/contract.ts", { cwd: PACKAGES }).flatMap((path) =>
    [
      ...readFileSync(join(PACKAGES, path), "utf8").matchAll(
        /^export type (\w+)(?:<[^=]*>)? = Branded<\s*(?:object|\{)/gm,
      ),
    ].map(([, name = ""]) => name),
  );
  assert.ok(marked.length > 30, "the contracts were read");
  const rule = readFileSync(join(RULES, "handles.grit"), "utf8");
  const lists = [...rule.matchAll(/\(\?:((?:\w+\|)+\w+)\)/g)].map(([, names = ""]) => names.split("|").sort());
  const expected = [...marked.filter((name) => !DATA.includes(name)), ...ALSO].sort();
  assert.deepEqual(lists, [expected, expected]);
});

type Config = { readonly files?: { readonly includes?: readonly string[] } } & Readonly<Record<string, unknown>>;

/** What a package's own configuration takes out of the lint beyond the files it may: its fixtures, what it holds of
 *  others' (`vendor/`), and the built files on the list, which nobody writes by hand. */
function takesOut(folder: string, config: Config, built: ReadonlySet<string>): string[] {
  const { $schema: _, root, extends: from, files, ...rest } = config;
  const [first, ...others] = files?.includes ?? [];
  return [
    ...Object.keys(rest),
    ...(root === false && from === "//" ? [] : ["it doesn't extend the root's"]),
    // without it the root's patterns are read from the package's folder, and match nothing there
    ...(first === "**" ? [] : ["its includes don't begin with **"]),
    ...others.filter(
      (pattern) =>
        pattern.startsWith("!") &&
        !/^!(?:test\/fixtures|vendor)\//.test(pattern) &&
        !built.has(`packages/${folder}/${pattern.slice(1)}`),
    ),
  ];
}

test("a package's own configuration takes out of the lint only fixtures, what is others', and listed built files", () => {
  const built = new Set(
    (JSON.parse(readFileSync(LISTED, "utf8")) as { built: string[] }[]).flatMap((each) => each.built),
  );
  const found = globSync("**/biome.{json,jsonc}", { cwd: PACKAGES, exclude: (path) => path.endsWith("node_modules") });
  assert.ok(found.length > 0, "the configurations were read");
  for (const path of found)
    assert.deepEqual(takesOut(dirname(path), JSON.parse(readFileSync(join(PACKAGES, path), "utf8")), built), [], path);

  const own = { root: false, extends: "//" };
  const all = { includes: ["**"] };
  for (const config of [
    own,
    { ...own, files: { includes: ["src/**"] } },
    { ...own, files: { includes: ["**", "!src/casts.ts"] } },
    { root: false, files: all },
    { ...own, files: all, linter: { enabled: false } },
    { ...own, files: all, overrides: [] },
  ])
    assert.equal(takesOut("slice/a", config, built).length, 1, JSON.stringify(config));
});
