// How whoever keeps asking with no credential is slowed.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Strangers } from "../src/strangers.ts";

test("an address that keeps asking waits longer each time, never past ten seconds, and another waits for nobody", () => {
  let now = 0;
  const strangers = new Strangers({ now: () => now });
  const asks = (times: number) => Array.from({ length: times }, () => strangers.counts("one"));
  const waits = asks(59);
  assert.equal(strangers.isRepeating("one"), false);
  waits.push(...asks(1));
  assert.equal(strangers.isRepeating("one"), true, "its next request waits");
  waits.push(...asks(40));
  assert.deepEqual(waits.slice(0, 60), new Array(60).fill(0));
  assert.deepEqual(waits.slice(60, 63), [500, 1000, 1500]);
  assert.equal(Math.max(...waits), 10_000);
  assert.equal(strangers.isRepeating("other"), false);
  assert.equal(strangers.counts("other"), 0);
  now = 60_000;
  assert.equal(strangers.isRepeating("one"), false);
  assert.equal(strangers.counts("one"), 0, "a minute on, it is forgotten");
});
