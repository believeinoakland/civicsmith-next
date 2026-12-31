// What counts of the packages beneath one: the items it uses of their contracts, with what these refer to, and nothing
// else of those contracts nor of the code behind them.

import assert from "node:assert/strict";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { setTimeout } from "node:timers/promises";
import { beneathOf, writeBeneath } from "../src/beneath.ts";
import { checkout, manifest, write } from "./support.ts";

const LOW = "packages/x/low";
const CONTRACT = `${LOW}/contract.ts`;
const USE = "packages/x/mid/src/use.ts";
const FILES: Record<string, string> = {
  [CONTRACT]: [
    "// Rule: names. A name is whole.",
    "",
    'import { profileOf as profileOfImpl } from "./src/held.ts";',
    'import type { Form } from "./src/form.ts";',
    "/** Who somebody is. */",
    "export type Profile = { readonly name: Form };",
    "/** A profile by its name (rule: names). */",
    "export const profileOf: (name: string) => Profile | null = profileOfImpl;",
    "/** Something else. */",
    "export type Other = 1;",
    "/** Where names are kept. */",
    'export const place = "https://names.example/a"; // (rule: names)',
    "",
  ].join("\n"),
  [`${LOW}/src/held.ts`]: "export function profileOf(name: string): null {\n  return name === name ? null : null;\n}\n",
  [`${LOW}/src/form.ts`]: "export type Form = string;\nexport const unused = 1;\n",
  [USE]: 'import { place, profileOf } from "@civicsmith/low";\nexport const use = [place, profileOf];\n',
  "packages/x/mid/contract.ts":
    'import type { Profile } from "@civicsmith/low";\nexport type Held = Profile;\nexport type Own = 1;\n',
  "packages/x/top/src/use.ts": 'import type { Held } from "@civicsmith/mid";\nexport type Use = Held;\n',
};
/** The packages of a checkout with those files whose list an act changes. */
function changedBy(t: TestContext, files: Record<string, string>, act: (root: string) => void): string[] {
  const root = checkout(t, { ...FILES, ...files });
  const before = beneathOf(root);
  act(root);
  const after = beneathOf(root);
  return [...after.keys()].filter((folder) => after.get(folder) !== before.get(folder)).map((each) => each.slice(11));
}
const swap =
  (path: string, from: string, to: string, files: Record<string, string> = FILES) =>
  (root: string) =>
    write(root, path, (files[path] ?? "").replace(from, to));
const withKit = {
  "tools/kit/package.json": JSON.stringify({ name: "@civicsmith/kit" }),
  "tools/kit/index.ts": "export const a = 1;\n",
  "packages/x/top/package.json": manifest("top", ["mid", "kit"], "node -e 0"),
};

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("an item that a package uses counts with what it refers to, and the rest of its contract doesn't", async (t) => {
  const other = swap(CONTRACT, "Other = 1", "Other = 2");
  const cases: [string, Record<string, string>, (root: string) => void, string[]][] = [
    ["the code behind it", {}, swap(`${LOW}/src/held.ts`, "===", "=="), []],
    ["another item", {}, other, []],
    ["its type", {}, swap(CONTRACT, "(name: string)", "(named: string)"), ["mid"]],
    ["its comment", {}, swap(CONTRACT, "by its name", "by its whole name"), []],
    ["a rule its comment names", {}, swap(CONTRACT, "is whole", "is short"), []],
    [
      "how it is laid out",
      {},
      swap(CONTRACT, "(name: string) => Profile", "(\n  name: string // one\n) => Profile"),
      [],
    ],
    ["what follows // in a string", {}, swap(CONTRACT, "example/a", "example/b"), ["mid"]],
    [
      "what it refers to, at depth two by another contract",
      {},
      swap(CONTRACT, "{ readonly name", "{ name"),
      ["mid", "top"],
    ],
    ["a type of its package's own file", {}, swap(`${LOW}/src/form.ts`, "string", "number"), ["mid", "top"]],
    ["the rest of that file", {}, swap(`${LOW}/src/form.ts`, "= 1", "= 2"), []],
    ["an item nobody uses, at depth two", {}, swap("packages/x/mid/contract.ts", "Own = 1", "Own = 2"), []],
    ["the code of a shared tool", withKit, (root) => write(root, "tools/kit/index.ts", "// other\n"), []],
  ];
  // Where it can't be told which items are used, all of them are.
  for (const [what, use] of [
    ["a contract taken whole", 'import * as low from "@civicsmith/low";\nexport const use = [low];\n'],
    ["one taken whole, and one item named", 'import * as low from "@civicsmith/low";\nexport const use = low.Other;\n'],
    ["one taken as the program runs", 'export const use = await import("@civicsmith/low");\n'],
    ["one passed on whole", 'export * from "@civicsmith/low";\n'],
    ["one read by its path", 'new URL("../../low/contract.ts", import.meta.url);\n'],
  ] as const)
    cases.push([what, { [USE]: use }, other, ["mid"]]);
  for (const [what, files, act, changed] of cases)
    await t.test(what, (t) => assert.deepEqual(changedBy(t, files, act), changed));
});

test("a run that relies on no contract counts all the code beneath, at any depth", (t) => {
  const root = checkout(t, FILES);
  const before = beneathOf(root, true);
  swap(`${LOW}/src/held.ts`, "===", "==")(root);
  const after = beneathOf(root, true);
  const changed = [...after.keys()].filter((folder) => after.get(folder) !== before.get(folder));
  assert.deepEqual(changed.sort(), ["packages/x/mid", "packages/x/top"]);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("what a shared tool's own dependencies rest on counts for whoever uses the tool, and for a run of everything", (t) => {
  const lock = (deep: string) =>
    [
      "lockfileVersion: '9.0'\n",
      "importers:\n",
      "  packages/x/top:\n    dependencies:\n      '@civicsmith/kit':\n        specifier: workspace:*\n        version: link:../../../tools/kit\n",
      "  tools/kit:\n    dependencies:\n      '@a/runner':\n        specifier: ^1.0.0\n        version: 1.0.0(peer@3.0.0)\n",
      `packages:\n\n  '@a/runner@1.0.0':\n    resolution: {integrity: a}\n\n  deep@${deep}:\n    resolution: {integrity: b}\n\n  peer@3.0.0:\n    resolution: {integrity: c}\n\n  unused@1.0.0:\n    resolution: {integrity: d}\n`,
      `snapshots:\n\n  '@a/runner@1.0.0(peer@3.0.0)':\n    dependencies:\n      deep: ${deep}\n      peer: 3.0.0\n\n  deep@${deep}: {}\n\n  peer@3.0.0: {}\n\n  unused@1.0.0: {}\n`,
    ].join("\n");
  const root = checkout(t, { ...withKit, "pnpm-lock.yaml": lock("1.0.0") });
  for (const whole of [false, true]) {
    const lists = (text: string) => {
      write(root, "pnpm-lock.yaml", text);
      return beneathOf(root, whole);
    };
    const before = lists(lock("1.0.0"));
    const changed = (text: string) => {
      const after = lists(text);
      return [...after.keys()].filter((folder) => after.get(folder) !== before.get(folder));
    };
    assert.deepEqual(changed(lock("1.0.1")), ["packages/x/top"]);
    assert.deepEqual(changed(lock("1.0.0").replaceAll("unused@1.0.0", "unused@1.0.1")), []);
  }
});

test("another run's lists in the same checkout are noticed, also once put back", async (t) => {
  const root = checkout(t);
  const lists = beneathOf(root);
  const replaced = writeBeneath(root, lists);
  assert.deepEqual(replaced(), []);
  write(root, join("packages/x/top", ".turbo/beneath"), "other");
  assert.deepEqual(replaced(), ["packages/x/top/.turbo/beneath"]);
  // Longer than the file system's clock takes to go on.
  await setTimeout(20);
  const again = writeBeneath(root, lists);
  assert.deepEqual([replaced(), again()], [["packages/x/top/.turbo/beneath"], []]);
});
