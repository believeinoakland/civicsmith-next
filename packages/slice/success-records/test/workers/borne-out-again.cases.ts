// What an owner is answered of an outcome that a published edition states and that the record bears out again: that it stands,
// so that what they were told of it before is known to be over.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, TIPS, type Who } from "@civicsmith/world";
import { carryOutcome } from "../../contract.ts";
import { caseOf, rulesOf } from "./given.ts";
import { breach, carrying, harm, putRight } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a rule, its act and a harm put right each stand, and the harm is over while a member says otherwise": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const part = await harm(w, its);
    await putRight(w, its, part);
    const { carried } = (await w.done("ann", carryOutcome, carrying({ addressed: part as never }, its))).carried;
    const given = caseOf(w, its.found);
    given.chosen.rules = rulesOf(w, its.id);
    const edition = await its.found.publish({ of: its.found.edition.case, over: await given.stands() });
    given.slot.published(TIPS, [carried], edition);
    await w.pass(SECOND);
    const over = async (who: Who) =>
      (await given.slot.over(await w.as(who), TIPS, edition))?.map(
        (one) => one && [one.is, "stands" in one ? "stands" : one.why, one.determination],
      );
    const all = [
      ["act", "stands", its.id],
      ["breach", "stands", its.id],
      ["addressed", "stands", its.id],
    ];
    assert.deepEqual([await over("ann"), await over("bo")], [all, all]);
    await putRight(w, its, part, false);
    assert.deepEqual((await over("bo"))?.at(-1), ["addressed", "said_otherwise", its.id]);
    await w.pass(SECOND);
    await putRight(w, its, part);
    assert.deepEqual(await over("bo"), all);
  },
});
