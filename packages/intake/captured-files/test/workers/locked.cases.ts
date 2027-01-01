// What becomes of a file whose last name goes while a litigation hold stands that doesn't refuse it.
import assert from "node:assert/strict";
import { askHoldOf, registerLocks, releaseLocked } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { asDocument, DAY, doc, stream, value, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a file that a locked copy names keeps its bytes and wakes nobody, and goes once the copy does": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    value(registerLocks(w.store, async () => "locked"));
    const keep = async (words: string) =>
      value(await w.kept.keep(stream(new TextEncoder().encode(words)), null)).capture;
    const [removed, moved] = [await keep("removed"), await keep("moved")];
    w.name(removed, asDocument(doc(1)));
    w.name(moved, asDocument(doc(2)));
    await w.settle();
    await askHoldOf(
      w.start.store,
      { over: { form: "bundle", bundle: doc(1) }, ground: "confidential", follows: doc(1) },
      () => w.letGo({ document: doc(1), as: "document" }),
    );
    // No hold is asked of it, so it goes as ever, though the other has waited longer.
    w.letGo({ document: doc(2), as: "document" });
    await w.pass(DAY);
    // Bytes removed are removed once more a while later.
    await w.pass(DAY);
    assert.deepEqual([await w.stored(), w.alarm()], [[removed], null]);
    assert.equal(await releaseLocked(w.start.store, 100), false);
    await w.settle();
    assert.deepEqual(await w.stored(), []);
  },
});
