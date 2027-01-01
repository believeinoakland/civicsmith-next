// What a determination's and a success's page say of a figure that the words cited for it weren't found to give. It needs
// no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn } from "@civicsmith/ui-shell";
import { figureAsItWas, figureShown } from "../src/figure-from.ts";
import type { MatterView } from "../src/matter-seen.ts";
import { didShown } from "../src/rule.ts";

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

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("a figure and what was done say that the calculation they come from counts an amount that wasn't found", () => {
  const COUNTS = "screen.calculation.counts-unfound";
  const view = { liking: { language: "en" } } as unknown as MatterView;
  const things = {} as unknown as Parameters<typeof didShown>[0];
  const told = (countsUnfound?: true) => {
    const behind = { chosen: null, standings: null, stale: false, ...(countsUnfound && { countsUnfound }) };
    const from: Shown["from"] = { calculation: "CALC-1" as never, ...behind };
    const begun = figureAsItWas({ from, value: null });
    return [
      figureShown(view, { from, grade: null, removed: [] }),
      begun?.shown ?? null,
      didShown(things, { ...from, value: null, outOf: null }),
    ].map((shown) => shown !== null && keysIn(shown).includes(COUNTS));
  };
  assert.deepEqual(
    [told(true), told()],
    [
      [true, true, true],
      [false, false, false],
    ],
  );
});
