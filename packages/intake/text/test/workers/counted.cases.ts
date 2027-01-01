// How many units are held of many readings at once.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { beginBody, endBody, landPiece, type ReadingId, unitsCounted, unitsHeld } from "../../contract.ts";
import { readOf, runs } from "./one.ts";
import { reading } from "./pieces.ts";
import { value } from "./world.ts";

const APRIL = "the minutes of April";

export const Cases = casesObject({
  // canon:88715r — The index is maintained in the same write that changes what it indexes
  "the units of each current reading are counted, and a past, unfinished or unknown one has no count": async (
    state,
    env,
  ) => {
    const { w, ctx, document, first, begin, whole, end } = await readOf(state, env, ["one", { words: runs(1, 3) }]);
    const april = await w.brought(APRIL);
    const begun = { reads: "first", capture: w.digestOf(APRIL), build: "b1", asked: null, again: null } as const;
    const other = value(w.inTx((tx) => beginBody(w.landing, tx, ctx, april, begun)));
    const ladder = reading(1);
    const piece = ladder.piece({ 0: { words: ["alone"] } });
    while (!value(w.inTx((tx) => landPiece(w.landing, tx, ctx, april, other, piece))).whole);
    const unknown = "READ-none" as ReadingId;
    assert.deepEqual(unitsCounted(w.text, [other, first, unknown]), [null, 4, null]);
    value(w.inTx((tx) => endBody(w.landing, tx, ctx, april, other, ladder.finished(), null)));
    assert.deepEqual(unitsCounted(w.text, [other, first, unknown]), [1, 4, null]);
    assert.equal(value(unitsHeld(w.text, document, null, 1)).held, 4);

    const again = value(begin("whole"));
    const anew = reading(2);
    whole(again, anew.piece({ 0: { words: ["one"] }, 1: { words: runs(1, 5) } }));
    assert.deepEqual(unitsCounted(w.text, [first, again]), [4, null]);
    value(end(again, anew.finished()));
    assert.deepEqual(unitsCounted(w.text, [first, again]), [null, 6]);

    assert.deepEqual(unitsCounted(w.text, []), []);
    assert.throws(() => unitsCounted(w.text, Array(201).fill(unknown)));
  },
});
