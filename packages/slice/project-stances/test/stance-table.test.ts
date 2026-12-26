import assert from "node:assert/strict";
import { test } from "node:test";
import { PROJECT_STANCES_TYPES } from "../contract.ts";

// canon:97q32s — A member authors every transition that binds
test("a stance's document moves as its table says, and every move binds", () => {
  const machine = PROJECT_STANCES_TYPES[1]?.schemas[0]?.machine;
  const moves = machine?.transitions.map(({ from, to, binds }) => `${from} ${to}${binds ? "" : " unbound"}`);
  assert.deepEqual(moves?.toSorted(), [
    "concluded open",
    "deferred dismissed",
    "deferred left",
    "deferred open",
    "dismissed deferred",
    "dismissed left",
    "dismissed open",
    "left open",
    "open concluded",
    "open deferred",
    "open dismissed",
    "open left",
  ]);
});
