// Which of what a case is given moved: what its rule was worked out from, an outcome carried to it, or another
// determination of the same act; and of which determination that the case states.
import assert from "node:assert/strict";
import { endCure } from "@civicsmith/slice-breach-effects";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { carryOutcome } from "../../contract.ts";
import { caseOf, rulesOf } from "./given.ts";
import { breach, carrying, cured, rested, says } from "./support.ts";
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
});
