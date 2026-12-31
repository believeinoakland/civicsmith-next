// What of a place that is flagged for redaction or taken out is kept: a passage by its own name, and never by words that were sent.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Removal } from "../contract.ts";
import { removalsRead } from "../src/redacting.ts";

const flag = (place: Removal["place"]): Removal => ({ place, class: "other", reason: "It may be private." });

// canon:ca9j12 — An extent names its kind and carries a form a person can read
test("a passage is flagged at its place as it was read, and what is no place is flagged by nobody", () => {
  const place = { kind: "doc-para", para: 3 };
  const chars = [0, 4] as const;
  assert.deepEqual(
    removalsRead([
      flag({ at: "extent", extent: { ...place, ref: "Jane Doe, 12 Elm Street" }, chars }),
      flag({ at: "page", page: 2 }),
    ]),
    [flag({ at: "extent", extent: { ...place, ref: "¶4" }, chars }), flag({ at: "page", page: 2 })],
  );
  assert.equal(removalsRead([flag({ at: "extent", extent: { note: "Jane Doe lives at 12 Elm Street" } })]), null);
});
