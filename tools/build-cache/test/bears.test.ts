// On which tasks a file that changed while they ran bears.

import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { bearingOn } from "../src/bears.ts";
import { beneathOf } from "../src/beneath.ts";
import { packagesOf } from "../src/packages.ts";
import { begin, checkout, manifest, runnable } from "./support.ts";

const [LOW, TOP, ABOVE, ASIDE] = ["low test", "top test", "top typecheck", "aside test"];
const named = (name: string, more: object) => JSON.stringify({ name: `@civicsmith/${name}`, ...more });

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a file bears on a task where the task's hash rests on it, and where that can't be told", (t) => {
  const root = checkout(t, {
    "packages/x/low/contract.ts": 'export type { Low } from "./src/named.ts";\n',
    "packages/x/low/src/named.ts": "export type Low = 1;\n",
    "packages/x/mid/contract.ts": 'import type { Low } from "@civicsmith/low";\nexport type Mid = Low;\n',
    "packages/x/mid/turbo.json": JSON.stringify({
      extends: ["//"],
      tasks: { typecheck: { inputs: ["$TURBO_EXTENDS$", "$TURBO_ROOT$/packages/x/aside/read.json"] } },
    }),
    "packages/x/top/contract.ts": 'import type { Mid } from "@civicsmith/mid";\nexport type Top = Mid;\n',
    "packages/x/top/package.json": manifest("top", ["mid", "shared"], "node -e 0"),
    "packages/x/top/test/one.test.ts": "",
    "packages/x/aside/package.json": named("aside", { scripts: { test: "node -e 0" } }),
    "packages/x/aside/turbo.json": JSON.stringify({
      extends: ["//"],
      tasks: { test: { inputs: ["$TURBO_EXTENDS$", "$TURBO_ROOT$/docs/read/**", "$TURBO_ROOT$/tools/lent/**"] } },
    }),
    "tools/shared/package.json": named("shared", {}),
    "tools/lent/package.json": named("lent", { dependencies: { "@civicsmith/low": "workspace:*" } }),
  });
  const [packages, lists] = [packagesOf(root), beneathOf(root)];
  const listOf = (folder: string) => lists.get(folder) ?? "";
  const { onTask, onFile } = bearingOn(root, packages, listOf);
  const cases: Record<string, (string | undefined)[]> = {
    "packages/x/low/src/a.ts": [LOW, ABOVE],
    "packages/x/low/src/named.ts": [LOW, TOP, ABOVE],
    "packages/x/low/contract.ts": [LOW, TOP, ABOVE, ASIDE],
    "packages/x/low/package.json": [LOW, TOP, ABOVE, ASIDE],
    "packages/x/low/test/low.test.ts": [LOW, ABOVE],
    "packages/x/low/CLAUDE.md": [],
    "packages/x/top/test/top.test.ts": [TOP, ABOVE],
    "packages/x/aside/read.json": [ABOVE, ASIDE],
    "packages/x/low/.turbo/beneath": [LOW],
    "tools/lent/.turbo/beneath": [ASIDE],
    "packages/x/new/src/a.ts": [LOW, TOP, ABOVE, ASIDE],
    "tools/shared/src/a.ts": [TOP, ABOVE],
    "tools/shared/test/a.ts": [ABOVE],
    "tools/lent/src/a.ts": [ASIDE],
    "tools/canon/cli/a.mjs": [LOW, TOP, ABOVE, ASIDE],
    "tools/canon/test/a.mjs": [],
    "docs/read/a.md": [ASIDE],
    "docs/a.md": [],
    "pnpm-lock.yaml": [LOW, TOP, ABOVE, ASIDE],
  };
  for (const [file, expected] of Object.entries(cases)) {
    const its = [LOW, TOP, ABOVE, ASIDE].filter((each = "") => {
      const [name, task = ""] = each.split(" ");
      return onTask(`packages/x/${name}`, task, file);
    });
    assert.deepEqual(its, expected, file);
  }
  assert.ok(onTask("tools/build-cache", "test", "packages/x/low/src/a.ts"), "of this tool nothing is known");
  assert.ok(bearingOn(root, packages, listOf, true).onTask("packages/x/top", "test", "packages/x/low/src/a.ts"));

  const one = { file: join(root, "packages/x/top/test/one.test.ts"), files: ["packages/x/top/test/one.test.ts"] };
  const program = { file: join(root, "tools/ai/check.ts"), files: ["tools/ai/check.ts"] };
  const ofFiles: [string, boolean, boolean][] = [
    ["packages/x/top/test/one.test.ts", true, false],
    ["packages/x/top/test/top.test.ts", false, false],
    ["packages/x/top/test/new.test.ts", true, false],
    ["packages/x/top/src/a.ts", true, false],
    ["packages/x/low/src/a.ts", false, false],
    ["packages/x/low/contract.ts", true, false],
    ["packages/x/low/package.json", true, true],
    ["pnpm-lock.yaml", true, true],
  ];
  for (const [file, onOne, onProgram] of ofFiles)
    assert.deepEqual([onFile(one, file), onFile(program, file)], [onOne, onProgram], file);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("an edit behind a contract drops its own package's pass and keeps those of the tests above", async (t) => {
  const root = runnable(t, {
    "packages/x/low/package.json": manifest("low", [], "node test/own.test.ts"),
    "packages/x/low/src/a.ts": "export const a = 1;\n",
    "packages/x/low/test/own.test.ts":
      'import { writeFileSync } from "node:fs";\nwriteFileSync(`${process.cwd()}/src/a.ts`, "export const a = 2;");\n',
    "packages/x/mid/package.json": manifest("mid", ["low"], 'node -e "setTimeout(() => {}, 1500)"'),
  });
  const { ended, said } = begin(t, root, [join(root, "tools/build-cache/src/cli.ts"), "run", "test"]);
  assert.equal(await ended, 0, said());
  assert.match(said(), /1 passes not kept: something they rest on changed/);
  assert.equal(readdirSync(join(root, ".turbo/passes")).length, 2);
});
