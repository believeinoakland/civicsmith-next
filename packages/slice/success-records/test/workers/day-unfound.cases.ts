// What a case says of an act whose day the passage cited for it was found not to give: the act, and no day.
import assert from "node:assert/strict";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { daysReadOf } from "@civicsmith/world/substrate-time";
import { caseOf, rulesOf } from "./given.ts";
import { breach, day } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  "an act is told in a case without the day that its paper was found not to give, in words and in data": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const given = caseOf(w, its.found);
    const told = async (gives: boolean | null) => {
      daysReadOf(w).gives = () => gives;
      const { document } = await bring(w, "The quay was awarded.");
      const read = { document, extent: paragraph(0) };
      const { id } = await w.done("ann", holdEventFound, {
        ...{ kind: "award", status: "scheduled", passage: read, directness: "direct", where: null },
        ...{ concerns: [its.office], within: null },
        date: { passage: read, kind: "meeting", value: day("2024-07-01"), method: "read" },
      } as never);
      given.chosen.rules = rulesOf(w, await its.determined("unclear", id));
      const act = (await given.read())?.determinations[0]?.act ?? assert.fail("the case tells no act");
      return [act.when?.value ?? null, act.named.days, act.what.includes("2024")];
    };
    const on = "2024-07-01";
    assert.deepEqual(await told(null), [on, { first: on, last: on }, true], "it may be the paper's");
    assert.deepEqual(await told(false), [null, null, false]);
  },
});
