import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { watchOf } from "../src/changes.ts";
import { checkout, write } from "./support.ts";

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("an edit, a new file and a file taken away are changes; what was so at the start is none", (t) => {
  const acts: [string, (root: string) => void, boolean][] = [
    ["nothing", () => {}, false],
    ["an edit", (root) => write(root, "packages/x/top/contract.ts", "export const other = 1;"), true],
    ["an edit that leaves the file as it was", (root) => write(root, "tsconfig.base.json", "{}"), true],
    ["a new file", (root) => write(root, "packages/x/top/test/new.bin", "x"), true],
    ["a file taken away", (root) => rmSync(join(root, "packages/x/top/contract.ts")), true],
    ["a fixture in Markdown", (root) => write(root, "packages/x/top/test/fixtures/README.md", "x"), true],
    ["the settings of pnpm", (root) => write(root, "pnpm-workspace.yaml", "x: 1"), true],
    ["a document", (root) => write(root, "docs/a.md", "x"), false],
    ["a document that a package declares", (root) => write(root, "docs/read/a.md", "x"), true],
    ["words about a package", (root) => write(root, "packages/x/top/CLAUDE.md", "y"), false],
    ["a task's output", (root) => write(root, "packages/x/top/dist/a.d.ts", "y"), false],
  ];
  for (const [what, act, changes] of acts) {
    const inputs = ["$TURBO_EXTENDS$", "$TURBO_ROOT$/docs/read/**"];
    const root = checkout(t, {
      "packages/x/low/turbo.json": JSON.stringify({ extends: ["//"], tasks: { test: { inputs } } }),
    });
    // A tracked file that is already gone, as in a change not yet committed.
    rmSync(join(root, "packages/x/low/contract.ts"));
    const changed = watchOf(root);
    assert.deepEqual(changed(), []);
    act(root);
    assert.equal(changed().length, changes ? 1 : 0, what);
  }
});
