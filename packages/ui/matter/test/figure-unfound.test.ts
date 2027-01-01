// What a determination's and a success's page say of a figure that the words cited for it weren't found to give. It needs
// no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn } from "@civicsmith/ui-shell";
import { figureAsItWas, figureShown } from "../src/figure-from.ts";
import type { MatterView } from "../src/matter-seen.ts";

type Shown = Parameters<typeof figureShown>[1];
const AMOUNT = "screen.money.amount-not-found";

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("a figure that wasn't found in the words cited for it says so, where it is shown and where a form begins with it", () => {
  const view = { liking: { language: "en" } } as unknown as MatterView;
  const told = (amount: boolean | null) => {
    const from: Shown["from"] = {
      ...{ fact: "MNY-1" as never, standing: "final", why: null, otherStates: "none_said" },
      inText: { amount, period: null },
    };
    const begun = figureAsItWas({ from, value: null });
    return [
      keysIn(figureShown(view, { from, grade: null, removed: [] })).includes(AMOUNT),
      begun !== null && keysIn(begun.shown).includes(AMOUNT),
    ];
  };
  assert.deepEqual([false, null, true].map(told), [
    [true, true],
    [false, false],
    [false, false],
  ]);
});
