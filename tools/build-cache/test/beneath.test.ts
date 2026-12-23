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
  const held = (path: string, text: string, more: Record<string, string> = {}) => ({ [path]: text, ...more });
  const CONTRACT = "export type Profile = { readonly name: string };\n";
  // Each way of taking a type or stating one, with the text whose change is to be seen.
  const ways: [string, Record<string, string>, string, string, string[]][] = [
    [
      "types taken as a whole module",
      held(contract, 'import type * as F from "./src/form.ts";\nexport type Shape = F.Form;\n'),
      `${LOW}/src/form.ts`,
      "string",
      ["mid"],
    ],
    [
      "a type taken of a module imported whole",
      held(contract, 'import * as F from "./src/form.ts";\nexport type Shape = F.Form;\n'),
      `${LOW}/src/form.ts`,
      "string",
      ["mid"],
    ],
    [
      "a value taken of a module imported whole, its type stated",
      held(contract, 'import * as F from "./src/form.ts";\n/** F.form */\nexport const form: () => 1 = F.form;\n', {
        [`${LOW}/src/form.ts`]: "export const form = (): 1 => 1; // string\n",
      }),
      `${LOW}/src/form.ts`,
      "string",
      [],
    ],
    [
      "a function of a module imported whole, its type not stated",
      held(contract, 'import * as F from "./src/form.ts";\nexport const form = F.form;\n', {
        [`${LOW}/src/form.ts`]: "export const form = (): 1 => 1; // string\n",
      }),
      `${LOW}/src/form.ts`,
      "string",
      ["mid"],
    ],
    [
      "a module passed on whole",
      held(contract, 'export * from "./src/form.ts";\n'),
      `${LOW}/src/form.ts`,
      "string",
      ["mid"],
    ],
    [
      "a type named within a type",
      held(contract, 'export type Shape = import("./src/form.ts").Form;\n'),
      `${LOW}/src/form.ts`,
      "string",
      ["mid"],
    ],
    [
      "a type that its own file takes of another",
      held(`${LOW}/src/form.ts`, 'import type { Deep } from "./deep.ts";\nexport type Form = Deep;\n', {
        [`${LOW}/src/deep.ts`]: "export type Deep = string;\n",
      }),
      `${LOW}/src/deep.ts`,
      "string",
      ["mid"],
    ],
    [
      "a type of a package below that a contract takes by its own file",
      {
        [contract]: `${CONTRACT}// string\n`,
        "packages/x/mid/contract.ts": 'export type { Held } from "./src/held.ts";\n',
        "packages/x/mid/src/held.ts":
          'import type { Profile } from "@civicsmith/low";\nexport type Held = Profile | null;\n',
      },
      contract,
      "// string",
      ["mid", "top"],
    ],
    [
      "data said to satisfy a type",
      held(
        `${LOW}/src/oakland.ts`,
        'import type { Profile } from "../contract.ts";\nexport const oakland = {\n  name: "string",\n} as const satisfies Profile;\n',
      ),
      `${LOW}/src/oakland.ts`,
      "string",
      ["mid"],
    ],
    [
      "data under a type of the contract taken whole",
      held(
        `${LOW}/src/oakland.ts`,
        'import type * as C from "../contract.ts";\nexport const oakland: C.Profile = { name: "string" };\n',
      ),
      `${LOW}/src/oakland.ts`,
      "string",
      ["mid"],
    ],
    [
      "data exported after it is made",
      held(
        `${LOW}/src/oakland.ts`,
        'import type { Profile } from "../contract.ts";\nconst made: Profile = { name: "string" };\nexport { made as oakland };\n',
      ),
      `${LOW}/src/oakland.ts`,
      "string",
      ["mid"],
    ],
  ];
  for (const [what, files, path, from, changed] of ways)
    cases.push([what, files, swap(path, from, "number", { ...FILES, ...files }), changed]);
  for (const [what, before, after] of [
    ["what a function holds", "Object.assign(() => 1, { most: 1 })", "Object.assign(() => 1, { most: 2 })"],
    ["what is held under a symbol", '{ [Symbol.for("x")]: 1 }', '{ [Symbol.for("x")]: 2 }'],
    ["a zero and its negative", "0", "-0"],
  ] as const) {
    const files = {
      [contract]:
        'import { LIMITS as LIMITSImpl } from "./src/limits.ts";\nexport const LIMITS: unknown = LIMITSImpl;\n',
      [`${LOW}/src/limits.ts`]: `export const LIMITS = ${before};\n`,
    };
    cases.push([what, files, swap(`${LOW}/src/limits.ts`, before, after, files), ["mid"]]);
  }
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

test("another run's lists in the same checkout are noticed", (t) => {
  const root = checkout(t);
  const stands = writeBeneath(root, beneathOf(root));
  assert.equal(stands(), true);
  write(root, join("packages/x/top", ".turbo/beneath"), "other");
  assert.equal(stands(), false);
});
