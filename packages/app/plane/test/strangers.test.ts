// How whoever keeps asking with no credential is slowed.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Strangers } from "../src/strangers.ts";

test("an address that keeps asking waits longer each time, never past ten seconds, and another waits for nobody", () => {
  const strangers = new Strangers();
  const waits = Array.from({ length: 100 }, () => strangers.counts("one", 0));
  assert.deepEqual(waits.slice(0, 60), new Array(60).fill(0));
  assert.deepEqual(waits.slice(60, 63), [500, 1000, 1500]);
  assert.equal(Math.max(...waits), 10_000);
  assert.deepEqual([strangers.isRepeating("one", 0), strangers.isRepeating("other", 0)], [true, false]);
  assert.equal(strangers.counts("other", 0), 0);
  assert.equal(strangers.isRepeating("one", 60_000), false);
  assert.equal(strangers.counts("one", 60_000), 0, "a minute on, it is forgotten");
});
