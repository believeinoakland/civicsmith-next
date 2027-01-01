// The day a paper was filed: a date it states, and not the day it was made.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type DocumentDated, datedFactsFor, ownDaysOf, statedOrder } from "../../contract.ts";
import { act, datedFact, document, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:gfac3f — A dated fact is one of a closed list of kinds
  // canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
  "the day a paper was filed is held as such, and is never taken for the day it was made": async (s) => {
    const w = await world(s);
    const [contract, letter] = [document(w), document(w)] as DocumentDated["document"][];
    assert.ok(contract !== undefined && letter !== undefined);
    await datedFact(w, contract, "2026-11-10", "filed");
    await datedFact(w, letter, "2026-11-04", "issued");
    const read = value(await act(w, datedFactsFor, { document: contract }));
    assert.deepEqual(
      read.map((fact) => [fact.kind, fact.value.value]),
      [["filed", "2026-11-10"]],
    );
    const days = () => ownDaysOf(w.time, w.ctx.ann, [contract, letter]);
    const order = () => statedOrder(w.time, w.ctx.ann, [contract, letter])(contract, letter);
    assert.deepEqual([days(), order()], [[null, "2026-11-04"], "undetermined"]);
    // Issued before the letter and filed after it, it is the earlier of the two.
    await datedFact(w, contract, "2026-11-01", "issued");
    assert.deepEqual([days(), order()], [["2026-11-01", "2026-11-04"], "earlier"]);
  },
});
