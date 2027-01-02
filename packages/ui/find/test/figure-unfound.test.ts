// What Find says of a figure it lists, and Explore connections of a step by one, where its amount or its year wasn't found
// in the words cited for it, or for the figure that it was read from. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { FactLabel } from "@civicsmith/substrate-money";
import { keysIn, type Reading, together, type ViewPart } from "@civicsmith/ui-shell";
import { sumDoubted } from "../src/explore-chains.ts";
import type { ExploreView } from "../src/explore-seen.ts";
import { recordMarks } from "../src/records-said.ts";

const SAID = [
  ...["screen.money.amount-not-found", "screen.money.year-not-found", "screen.find.beneath-not-found"],
  ...["screen.money.amount-not-found-beneath", "screen.money.year-not-found-beneath"],
];
const told = (view: ViewPart) => {
  const keys: readonly string[] = keysIn(together(view));
  return SAID.map((key) => keys.filter((one) => one === key).length);
};

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("a figure that a search found says by itself each of the three that wasn't found, and nothing where all were", () => {
  const marks = (...parts: readonly string[]) =>
    told(recordMarks({ shown: parts.map((part) => ({ part, value: true })) }));
  assert.deepEqual(marks("amount_unfound"), [1, 0, 0, 0, 0]);
  assert.deepEqual(marks("period_unfound"), [0, 1, 0, 0, 0]);
  assert.deepEqual(marks("beneath_unfound"), [0, 0, 1, 0, 0]);
  assert.deepEqual(marks(), [0, 0, 0, 0, 0]);
});

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("a step by a figure read from another says that the other's wasn't found, and never this one's", () => {
  const LABEL: FactLabel = {
    ...{ figure: "£72,000", currency: "GBP", kind: "payment", phase: "actual", stage: "paid", withdrawn: false },
    ...{ standing: "undetermined", payer: { stated: false }, payee: { stated: false } },
    period: { period: { value: "2026-09-01", precision: "day", zone: "Europe/London" }, fiscal: null },
  };
  const id = "MNY-1";
  const step = (more: Partial<FactLabel>) => {
    const sums: Reading<object> = { is: "read", value: { sums: [{ id, label: { ...LABEL, ...more } }] } };
    return told(
      sumDoubted({ readings: { sums } } as unknown as ExploreView, { id } as Parameters<typeof sumDoubted>[1]),
    );
  };
  assert.deepEqual(step({ beneath: { amount: false, period: false } }), [0, 0, 0, 1, 1]);
  assert.deepEqual(step({ inText: { amount: false, period: true } }), [1, 0, 0, 0, 0]);
  assert.deepEqual(step({ inText: { amount: true, period: true } }), [0, 0, 0, 0, 0]);
});
