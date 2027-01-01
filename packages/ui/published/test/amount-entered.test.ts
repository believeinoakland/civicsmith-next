// An amount that the words cited for it were found not to have, as a published case shows it among its contradictions.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, together } from "@civicsmith/ui-shell";
import { contradictionsOf } from "../src/about.ts";

const at = { to: "leg", finding: "lease", leg: 0 };
const entered = { at, says: "£90,000", notInText: true };
const printed = { at, says: "£9,000" };
const times = (...sides: readonly object[]): number => {
  const by = { level: "project" };
  const stated = { findings: ["lease"], publisherSays: null, acknowledged: { by, at: "2026-09-01" } };
  const facts = { findings: null, chain: null, materials: null };
  const contradictions = [{ ...stated, standing: "in_tension", sides }];
  const drawn = together(contradictionsOf({ ...facts, contradictions } as never));
  return keysIn(drawn).filter((key) => key === "screen.published.side-amount-entered").length;
};

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("it is said to be what a member entered, whichever side it is, and nothing is said of any other", () => {
  assert.deepEqual(
    [times(entered, printed), times(printed, entered), times(printed, printed), times(printed, { notCarried: true })],
    [1, 1, 0, 0],
  );
});
