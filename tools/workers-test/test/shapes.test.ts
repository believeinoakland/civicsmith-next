// The samples a shape gives.
import assert from "node:assert/strict";
import { test } from "node:test";
import { samplesOf } from "../shapes.ts";

test("a shape's samples show each word, alternative, bound, null and empty list, one departure at a time", () => {
  const shape = {
    type: "object",
    properties: {
      kind: { type: "string", enum: ["a", "b"] },
      count: { type: "integer", minimum: 2, maximum: 9 },
      over: { type: "array", items: { type: "string" } },
      pair: { type: "array", minItems: 2, items: { type: "boolean" } },
      from: { anyOf: [{ type: "object" }, { type: "null" }] },
    },
  };
  const first = { kind: "a", count: 2, over: ["text of over"], pair: [true, true], from: {} };
  assert.deepEqual(
    samplesOf(shape, (field) => `text of ${field}`),
    [
      first,
      { ...first, kind: "b" },
      { ...first, count: 9 },
      { ...first, over: [] },
      { ...first, pair: [false, false] },
      { ...first, from: null },
    ],
  );
});

test("a shape of no known form is a defect and throws", () => {
  assert.throws(() => samplesOf({ type: "date" }, () => ""), TypeError);
});
