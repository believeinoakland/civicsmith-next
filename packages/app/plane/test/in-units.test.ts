// What a text is told to have of a limit with a unit, as a rule's target has one: a right limit that the paper states in
// another unit is never told to be missing, and a wrong one still is.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, type ProfileId } from "@civicsmith/found-jurisdictions";
import { givesAmount } from "../src/in-figures.ts";

const made = combine(["test-port-ellery" as ProfileId]);
assert.ok(made.ok);
const { view } = made;

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("a limit stated in another unit, in two or as a part of a whole can't be told, and one that isn't there is missing", () => {
  const rows: readonly (readonly [text: string, value: string, unit: string, found: boolean | null])[] = [
    ["An engine arrives within 8 minutes", "8", "minutes", true],
    ["An engine arrives within 18 minutes", "12", "minutes", false],
    ["An engine arrives within 420 seconds", "7", "minutes", null],
    ["Section 4. Answered within 1 hour", "60", "minutes", null],
    ["Section 4. Answered within an hour", "60", "minutes", null],
    ["Section 4. Answered within two hours", "120", "minutes", null],
    ["Section 4. Answered in 6:30 minutes", "6.5", "minutes", null],
    ["Done in 1 hour and 30 minutes", "90", "minutes", null],
    ["Done in 1 hour and 30 minutes", "45", "minutes", false],
    ["Given within 3 months", "90", "days", null],
    ["Section 1. Given within 18 days", "12", "days", false],
    ["In 9 of 10 calls", "90", "percent", null],
    ["In 9 of 10 calls", "80", "percent", false],
  ];
  for (const [text, value, unit, is] of rows) {
    const figure = { value, sign: "+", precision: "exact", unit } as const;
    assert.equal(givesAmount({ pieces: [text], isWhole: true }, figure, view), is, `${text} of ${value} ${unit}`);
  }
});
