import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { watchOf } from "../src/changes.ts";
import { checkout, write } from "./support.ts";

test("an edit, a new file and a file taken away are changes; what was so at the start is none", (t) => {
  const acts: [string, (root: string) => void, boolean][] = [
    ["nothing", () => {}, false],
    ["an edit", (root) => write(root, "packages/x/top/contract.ts", "export const other = 1;"), true],
    ["an edit that leaves the file as it was", (root) => write(root, "tsconfig.base.json", "{}"), true],
    ["a new file", (root) => write(root, "packages/x/top/test/new.bin", "x"), true],
    ["a file taken away", (root) => rmSync(join(root, "packages/x/top/contract.ts")), true],
    ["words about a package", (root) => write(root, "packages/x/top/CLAUDE.md", "y"), false],
    ["a task's output", (root) => write(root, "packages/x/top/dist/a.d.ts", "y"), false],
  ];
  for (const [what, act, changes] of acts) {
    const root = checkout(t);
    // A tracked file that is already gone, as in a change not yet committed.
    rmSync(join(root, "packages/x/low/contract.ts"));
    const changedAt = watchOf(root);
    assert.equal(changedAt(), null);
    act(root);
    assert.equal(changedAt() !== null, changes, what);
  }
});
