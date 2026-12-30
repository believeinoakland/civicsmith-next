// What a case does with an outcome where it doesn't carry what was named to show it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { World } from "@civicsmith/world";
import { carryOutcome } from "../../contract.ts";
import { caseOf } from "./given.ts";
import { breach, carrying, cured, day, event, foundPublished, harm, laidIn, piece, putRight } from "./support.ts";
import { world } from "./world.ts";

type Its = Awaited<ReturnType<typeof breach>>;
/** An act found on a finding of another case, so that an outcome alone brings it into this one. */
async function elsewhere(w: World, its: Its, outcome: "compliant" | "noncompliant", on: string) {
  const other = await foundPublished(w, "Was the vote recorded?");
  const findings = [{ from: "published", ...other.edition, finding: other.question }] as const;
  const minutes = await piece(w, "The minutes of the later sitting.");
  const by = await its.determined(outcome, await event(w, day(on)), findings, { shownBy: [minutes.given.piece] });
  return { by, minutes: minutes.document };
}

export const Cases = casesObject({
  // canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  "a cure is shown by the papers of the rule that was kept, where the case doesn't carry what was named for the act":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const given = caseOf(w, its.found);
      const { by, minutes } = await elsewhere(w, its, "compliant", "2024-09-10");
      const what = { cure: await cured(w, its, by) };
      const { carried } = (await w.done("ann", carryOutcome, carrying(what, its))).carried;
      given.chosen.also.add(by);
      const read = await given.read();
      assert.deepEqual([read?.carried, read?.unshown], [[carried], []]);
      const laid = laidIn(w, by).map(({ document }) => JSON.stringify(given.materialOf(String(document))));
      const shown = read?.outcomes.flatMap(({ shownBy }) => shownBy.map((one) => JSON.stringify(one))) ?? [];
      assert.ok(shown.length > 0 && shown.every((one) => laid.includes(one)));
      assert.ok(!shown.includes(JSON.stringify(given.materialOf(minutes))));
      assert.deepEqual(given.faults(read ?? assert.fail()), []);
    },

  // canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
  "an outcome that nothing carried shows is left out with the act that it alone would bring, and is told as that alone":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const given = caseOf(w, its.found);
      const { by } = await elsewhere(w, its, "noncompliant", "2024-07-01");
      const part = await harm(w, its, by);
      await putRight(w, its, part);
      const { carried } = (await w.done("ann", carryOutcome, carrying({ addressed: part }, its))).carried;
      given.chosen.also.add(by);
      const read = await given.read();
      assert.deepEqual([read?.carried, read?.unshown, read?.notGiven], [[], [carried], []]);
      assert.deepEqual(
        read?.determinations.map(({ determination }) => determination),
        [its.id],
      );
      assert.deepEqual(given.faults(read ?? assert.fail()), []);
      given.cites.all = true;
      const whole = await given.read();
      assert.deepEqual([whole?.carried, whole?.unshown, whole?.determinations.length], [[carried], [], 2]);
    },
});
