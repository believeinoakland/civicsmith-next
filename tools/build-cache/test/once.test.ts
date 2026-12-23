import assert from "node:assert/strict";
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { hashOf, runOnce } from "../src/once.ts";
import type { Store } from "../src/stores.ts";
import { checkout, storeIn, write } from "./support.ts";

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a suite of its own runs once for each state of its folder and of what it rests on beside it", (t) => {
  const root = checkout(t, { "tools/a/one.mjs": "1", "tools/b/two.mjs": "2" });
  const before = hashOf(root, "tools/a", ["node"]);
  write(root, "tools/b/two.mjs", "3");
  assert.equal(hashOf(root, "tools/a", ["node"]), before);
  assert.notEqual(hashOf(root, "tools/a", ["other"]), before);
  write(root, "tools/a/new.mjs", "");
  const added = hashOf(root, "tools/a", ["node"]);
  appendFileSync(join(root, "tools/a/one.mjs"), "1");
  assert.equal(new Set([before, added, hashOf(root, "tools/a", ["node"])]).size, 3);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("only its pass is kept, only where the code stood still, and a store that is down is passed over", async () => {
  const held = new Map<string, Uint8Array<ArrayBuffer>>();
  const refused = () => Promise.reject(new Error("down"));
  const down: Store = { name: "down", read: refused, keep: refused };
  let ran = 0;
  const once = (code: number, changed: boolean) =>
    runOnce(
      "0123456789abcdef",
      [down, storeIn(held)],
      () => changed,
      () => {
        ran += 1;
        return code;
      },
    );
  assert.equal(await once(1, false), 1);
  assert.equal(await once(0, true), 0);
  assert.equal(held.size, 0);
  assert.equal(await once(0, false), 0);
  assert.equal(await once(0, false), null);
  assert.equal(ran, 3);
});
