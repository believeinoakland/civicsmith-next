// What is said, beside the office that an action speaks to, of whoever began to hold it where no end of that is stated. It
// needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn } from "@civicsmith/ui-shell";
import { officeStands } from "../src/choosing.ts";
import { yes } from "./drawn.ts";

const labels = yes([
  { id: "ENT-1", label: "Tobias Fenn", kind: "person" },
  { id: "ENT-2", label: "Ada Moss", kind: "person" },
]);
const began = (entity: string, from: unknown) => ({ from: { entity }, valid: { valid: { from, to: null } } });
/** What is said of an office by the answer on who holds it: the words, and the whole as text. */
function told(answer: object) {
  const holder = yes({ holder: null, lines: [], removed: [], ...answer });
  const view = officeStands({ liking: { language: "en" } }, { stands: undefined, holder, labels });
  const keys: readonly string[] = keysIn(view);
  return {
    keys: keys.filter((key) => key.startsWith("screen.subject.") || key.startsWith("screen.action.h")),
    text: JSON.stringify(view),
  };
}

// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
// canon:8ghvb1 — Undetermined is a first-class answer
test("whoever began to hold an office is named with since when, and never as holding it", () => {
  const one = told({ undetermined: "end_unstated", begun: [began("ENT-1", "2025-03-03")] });
  assert.deepEqual(one.keys, [
    "screen.subject.recorded-holder",
    "screen.subject.since",
    "screen.subject.holder-end-untold",
  ]);
  assert.ok(one.text.includes("Tobias Fenn") && one.text.includes('"2025-03-03"'));
  // One began about a year, the other by an event whose day isn't known.
  const two = told({
    undetermined: "end_unstated",
    begun: [began("ENT-1", "2025~"), began("ENT-2", { event: "EVT-1", at: null })],
  });
  assert.deepEqual(two.keys, [
    ...["screen.subject.recorded-holder", "screen.subject.since", "screen.subject.date-about"],
    "screen.subject.holders-end-untold",
  ]);
  assert.ok(two.text.includes("Ada Moss") && two.text.includes('"2025"') && !two.text.includes("2025~"));
  assert.deepEqual(told({ undetermined: "lines_overlap" }).keys, ["screen.action.holder-untold"]);
});
