// What is held of a passage's place as it comes from outside: the form a person reads is the place's own.
import assert from "node:assert/strict";
import { test } from "node:test";
import { passage } from "../src/shapes.ts";

// canon:ca9j12 — An extent names its kind and carries a form a person can read
test("a passage is held with its place as it was read, and none of the words that were sent for the place's name", () => {
  const document = "DOC-2026-0001";
  const place = { kind: "pdf-page", page: 2, run: null };
  assert.deepEqual(passage({ document, extent: { ...place, ref: "Jane Doe, 12 Elm Street" } }), {
    document,
    extent: { kind: "pdf-page", ref: "page 3", page: 2 },
  });
  // The name that a reader gave is the name that stays.
  assert.deepEqual(passage({ document, extent: { ...place, ref: "p. 3" } })?.extent, {
    kind: "pdf-page",
    ref: "p. 3",
    page: 2,
  });
});
