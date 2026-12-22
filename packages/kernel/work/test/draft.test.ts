// The mark of a text that began as a machine's draft.
import assert from "node:assert/strict";
import { test } from "node:test";
import { newDraftId, parseDraftMark } from "../contract.ts";
import { countingRandomness, refusedWith, value } from "./support.ts";

// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
test("a mark reads back with its draft and whether the text was edited, and null states that no machine drafted it", () => {
  const randomness = countingRandomness();
  const draft = newDraftId(randomness);
  assert.equal(draft, "draft-000102030405060708090a0b0c0d0e0f");
  assert.notEqual(newDraftId(randomness), draft);
  for (const edited of [true, false]) assert.deepEqual(value(parseDraftMark({ draft, edited })), { draft, edited });
  assert.equal(value(parseDraftMark(null)), null);
});

// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
test("a mark left out or misshapen is refused, never read as the member's own writing", () => {
  const draft = newDraftId(countingRandomness());
  const malformed: unknown[] = [
    undefined,
    false,
    "",
    draft,
    [],
    {},
    { draft },
    { edited: true },
    { draft, edited: "no" },
    { draft: null, edited: false },
    { draft: `proposal-${"0".repeat(32)}`, edited: false },
    { draft: `${draft}\n`, edited: false },
    { draft, edited: false, by: "ann" },
  ];
  for (const given of malformed) refusedWith(parseDraftMark(given), "draft_mark_malformed", JSON.stringify(given));
});
