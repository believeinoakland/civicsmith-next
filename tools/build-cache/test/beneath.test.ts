// What counts of the packages beneath one: their contracts and what these say, and nothing of the code behind them.

import assert from "node:assert/strict";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { beneathOf, writeBeneath } from "../src/beneath.ts";
import { checkout, manifest, write } from "./support.ts";

const LOW = "packages/x/low";
const FILES = {
  [`${LOW}/contract.ts`]: [
    'import { profileOf as profileOfImpl } from "./src/held.ts";',
    'import { LIMITS as LIMITSImpl } from "./src/limits.ts";',
    'import type { Form } from "./src/form.ts";',
    'import type { Other } from "elsewhere";',
    "export type Profile = { readonly name: string };",
    "export type Shape = Form | Other;",
    "/** A profile by its name. */",
    "export const profileOf: (name: string) => Profile | null = profileOfImpl;",
    "export const LIMITS: { readonly most: number; readonly check: () => number } = LIMITSImpl;",
    "",
  ].join("\n"),
  [`${LOW}/src/held.ts`]: [
    'import type { Profile } from "../contract.ts";',
    'import { oakland } from "./oakland.ts";',
    "export function profileOf(name: string): Profile | null {",
    "  return name === oakland.name ? oakland : null;",
    "}",
    "",
  ].join("\n"),
  [`${LOW}/src/oakland.ts`]:
    'import type { Profile } from "../contract.ts";\nexport const oakland: Profile = { name: "Oakland" };\n',
  [`${LOW}/src/limits.ts`]: "const half = 5;\nexport const LIMITS = { most: half * 2, check: () => 1 };\n",
  [`${LOW}/src/form.ts`]: "export type Form = string;\n",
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
const passingOn = { "packages/x/mid/contract.ts": 'export type { Profile } from "@civicsmith/low";\n' };
const kit = JSON.stringify({ name: "@civicsmith/kit" });
const withKit = {
  "tools/kit/package.json": kit,
  "tools/kit/index.ts": "export const a = 1;\n",
  "packages/x/top/package.json": manifest("top", ["mid", "kit"], "node -e 0"),
};

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a contract beneath counts with what it says, and the code behind it doesn't", async (t) => {
  const contract = `${LOW}/contract.ts`;
  const cases: [string, Record<string, string>, (root: string) => void, string[]][] = [
    ["code alone", {}, swap(`${LOW}/src/held.ts`, "=== oakland.name", "== oakland.name"), []],
    ["a function that a value holds", {}, swap(`${LOW}/src/limits.ts`, "=> 1", "=> 2"), []],
    ["another way to the same value", {}, swap(`${LOW}/src/limits.ts`, "half * 2", "half + 5"), []],
    ["a new file of code", {}, (root) => write(root, `${LOW}/src/new.ts`, "export const b = 1;\n"), []],
    ["its tests", {}, (root) => write(root, `${LOW}/test/low.test.ts`, "// other\n"), []],
    ["the contract", {}, swap(contract, "readonly name", "readonly named"), ["mid"]],
    ["a comment in the contract", {}, swap(contract, "by its name", "by its whole name"), ["mid"]],
    ["a value it gives, worked out by code", {}, swap(`${LOW}/src/limits.ts`, "half = 5", "half = 6"), ["mid"]],
    ["the data its functions answer with", {}, swap(`${LOW}/src/oakland.ts`, '"Oakland"', '"Oakland, CA"'), ["mid"]],
    ["a type it takes from its own code", {}, swap(`${LOW}/src/form.ts`, "string", "number"), ["mid"]],
    [
      "at depth two, where the contract between takes something of it",
      passingOn,
      swap(contract, "by its", "by a"),
      ["mid", "top"],
    ],
    ["at depth two, code alone", passingOn, swap(`${LOW}/src/held.ts`, "===", "=="), []],
    [
      "a shared tool, all of whose code counts",
      withKit,
      (root) => write(root, "tools/kit/index.ts", "// other\n"),
      ["top"],
    ],
    [
      "code that the tests read by its path",
      { "packages/x/mid/test/mid.test.ts": 'new URL("../../low/src/held.ts", import.meta.url);\n' },
      swap(`${LOW}/src/held.ts`, "===", "=="),
      ["mid"],
    ],
    [
      "code behind a contract that can't be loaded",
      {
        [`${LOW}/src/limits.ts`]: 'throw new Error("not here");\nexport const LIMITS = { most: 1, check: () => 1 };\n',
      },
      swap(`${LOW}/src/held.ts`, "===", "=="),
      ["mid"],
    ],
  ];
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

test("another run's lists in the same checkout are noticed", (t) => {
  const root = checkout(t);
  const stands = writeBeneath(root, beneathOf(root));
  assert.equal(stands(), true);
  write(root, join("packages/x/top", ".turbo/beneath"), "other");
  assert.equal(stands(), false);
});
