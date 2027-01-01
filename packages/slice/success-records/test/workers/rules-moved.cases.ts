// Which of what a case is given moved: what its rule was worked out from, an outcome carried to it, or another
// determination of the same act; and of which determination that the case states.
import assert from "node:assert/strict";
import { endCure } from "@civicsmith/slice-breach-effects";
import { askForDate } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { carryOutcome } from "../../contract.ts";
import { caseOf, rulesOf } from "./given.ts";
import { breach, carrying, cured, day, governs, rested, says } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  "what moved of a case's rule and outcomes is told by what it is and of which determination": async (state, env) => {
    const w = world(state, env);
    const its = await breach(w);
    const { slot, of, chosen } = caseOf(w, its.found);
    chosen.rules = rulesOf(w, its.id);
    let last: string | null = null;
    const which = (): readonly string[] => {
      const now = slot.movedAfter(TIPS, of, last) ?? assert.fail("it can't be told");
      last = now.next;
      assert.equal(now.moved, now.rules !== undefined);
      return (now.rules ?? []).map(({ what, determination }) => `${what} ${determination}`).sort();
    };
    which();
    assert.deepEqual(which(), []);

    const cure = await cured(w, its, await its.kept());
    which();
    await rested();
    await w.done("ann", carryOutcome, carrying({ cure }, its));
    assert.deepEqual([which(), which()], [[`outcome ${its.id}`], []]);
    await w.done("ann", endCure, { cure, why: says("The vote was void.") });
    assert.ok(which().includes(`outcome ${its.id}`));
    which();

    // Another one of the same act may have to be named, and the papers laid for it bear on the case's own.
    await its.determined("compliant");
    assert.deepEqual([which(), which()], [[`same_act ${its.id}`, `worked_out ${its.id}`], []]);
    await its.determined("compliant", its.act, its.findings, { inPlaceOf: its.id });
    assert.ok(which().includes(`worked_out ${its.id}`));
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what moved by a paper that only another project holds is told as something that moved, and not as what": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const { slot, of, chosen } = caseOf(w, its.found);
    chosen.rules = rulesOf(w, its.id);
    const from = slot.movedAfter(TIPS, of, null) ?? assert.fail("it can't be told");
    const { document } = await bring(w, "The contract was signed on 5 June 2024.", { limitedTo: [DUES] });
    const passage = { document, extent: paragraph(0) };
    const dated = { passage, kind: "meeting", value: day("2024-06-05"), method: "read" };
    const { id: datedFact } = await w.done("ann", askForDate, dated as never);
    await governs(w, its.act, { datedFact, passage } as never);
    const now = slot.movedAfter(TIPS, of, from.next) ?? assert.fail("it can't be told");
    assert.deepEqual([now.moved, now.rules], [true, undefined]);
  },
});
