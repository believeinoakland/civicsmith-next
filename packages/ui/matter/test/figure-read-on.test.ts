// What Matter says of a figure that was read from another, where the words cited for that one don't have the amount.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn } from "@civicsmith/ui-shell";
import { figureShown } from "../src/figure-from.ts";
import type { MatterView } from "../src/matter-seen.ts";

type From = Parameters<typeof figureShown>[1]["from"];

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("a figure says once that its amount wasn't found: in its own words, or in those of the figure that it was read from", () => {
  const view = { liking: { language: "en" } } as unknown as MatterView;
  const told = (found: { readonly inText?: boolean | null; readonly beneath?: boolean | null }) => {
    const of = (amount: boolean | null) => ({ amount, period: null });
    const from: From = {
      ...{ fact: "MNY-1" as never, standing: "final", why: null, otherStates: "none_said" },
      ...(found.inText !== undefined && { inText: of(found.inText) }),
      ...(found.beneath !== undefined && { beneath: of(found.beneath) }),
    };
    return keysIn(figureShown(view, { from, grade: null, removed: [] }))
      .map(String)
      .filter((key) => key.startsWith("screen.money.amount-not-found"));
  };
  assert.deepEqual(
    [told({ beneath: false }), told({ inText: false, beneath: false }), told({ beneath: null }), told({})],
    [["screen.money.amount-not-found-beneath"], ["screen.money.amount-not-found"], [], []],
  );
});
