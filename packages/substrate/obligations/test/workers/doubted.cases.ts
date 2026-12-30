// What a duty comes to where what met it was measured by a rule that, by what came to light since, may not have stood.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type MeasuredEvidence, type ObligationId, overdueNoticed, transitionsFor } from "../../contract.ts";
import { at, day, declared, entity, fields, firePass, norm, PROJECT_A, value, type World, world } from "./support.ts";

const changesOf = async (w: World, obligation: ObligationId, ctx: CallContext) =>
  value(
    await transitionsFor(w.obligations, ctx, { obligation, occurrence: null, knownOn: null, after: null, limit: 50 }),
  ).items;

/** The states that a duty is told to have come to, and how often it was noticed as overdue. */
async function told(w: World, obligation: ObligationId, ctx: CallContext): Promise<readonly [string, number]> {
  const { items } = value(overdueNoticed(w.obligations, ctx, null, 500));
  const states = (await changesOf(w, obligation, ctx)).map(({ state }) => state).join(" ");
  return [states, items.filter((one) => one.obligation === obligation).length];
}

export const Cases = casesObject({
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a duty that a calculation met is undetermined and not overdue to whom the rule it was judged by may not have stood":
    async (s) => {
      const w = await world(s);
      at(w, "2026-03-01T16:00:00Z");
      const [clerk, n] = [await entity(w), await norm(w)];
      const [theirs, open] = [await declared(w, fields(clerk, n)), await declared(w, fields(clerk, n))];
      await firePass(w);
      const isOpen = (await changesOf(w, open, w.ctx.ann))[0]?.occurrence;
      let isDoubted = false;
      w.fakes.evidence = ({ sight: { projects } }, key): readonly MeasuredEvidence[] => {
        const one: MeasuredEvidence = {
          calculation: "CALC-2026-0001" as MeasuredEvidence["calculation"],
          when: day("2026-02-20") as MeasuredEvidence["when"],
          grade: { scale: "capture", letter: "B" },
          current: true,
          meets: true,
        };
        const isToAll = key === isOpen;
        if (!isDoubted || !(isToAll || projects === "all" || projects.includes(PROJECT_A))) return [one];
        const by = isToAll && projects === "all" ? null : "judged:one";
        return [{ ...one, meets: null, stalings: [{ by, stands: true, meets: true }] }];
      };
      at(w, "2026-03-01T17:00:00Z");
      await firePass(w);
      const each = () =>
        Promise.all([theirs, open].flatMap((one) => [w.ctx.ann, w.ctx.bo].map((ctx) => told(w, one, ctx))));
      const met = ["pending met", 0];
      assert.deepEqual(await each(), [met, met, met, met]);
      isDoubted = true;
      at(w, "2026-03-04T16:00:00Z");
      await firePass(w);
      const unsure = ["pending met undetermined", 0];
      assert.deepEqual(await each(), [unsure, met, unsure, unsure]);
    },
});
