// A phase, made from a value given: a whole number from 0, and nothing else.
import assert from "node:assert/strict";
import { test } from "node:test";
import { parsePhase } from "../contract.ts";

// canon:v685eg — Every consumer registers once, at start, with its phase; the registry is ordered by phase, then by name
test("a phase is a whole number from 0", () => {
  for (const phase of [0, 1, 7, 2 ** 40]) assert.deepEqual(parsePhase(phase), { ok: true, value: phase });
  for (const value of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, "1", null, undefined, 2 ** 60]) {
    assert.deepEqual(parsePhase(value), { ok: false, code: "phase_malformed" }, String(value));
  }
});
