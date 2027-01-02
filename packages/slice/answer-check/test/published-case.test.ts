// What the team says itself in a case that it published may be quoted from it, and proves no cause.

import assert from "node:assert/strict";
import test from "node:test";
import { document, says, why, words } from "./support.ts";

// canon:8hbfjw — The assistant never infers a cause
test("a cause that only the team's own published case states is quoted from it, and never told as so", () => {
  const cause = "The strike was caused by the layoffs.";
  for (const [name, told] of [
    ["INFO-1", null],
    ["CASE-2026-aaaaaaaaaaaaaaaa/editions/2", "cause_not_sourced"],
  ] as const) {
    const read = [document(name, cause)];
    assert.equal(why(says("figure", cause, words(name, cause)), read), told, name);
    assert.equal(why(says("quote", cause, words(name, cause)), read), null, name);
  }
});
