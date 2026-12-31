// That evidence which is stale to anybody is asked anew before what a duty comes to is recorded.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type MeasuredEvidence, overdueNoticed, transitionsFor } from "../../contract.ts";
import { at, day, declared, entity, fields, firePass, norm, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "what is stale of the evidence that may count is asked anew once, and a duty that it meets by then isn't overdue":
    async (s) => {
      const w = await world(s);
      at(w, "2026-03-01T16:00:00Z");
      const obligation = await declared(w, fields(await entity(w), await norm(w)));
      await firePass(w);
      const [stale, unmet, lapsed] = ["CALC-2026-0001", "CALC-2026-0002", "CALC-2026-0003"] as const;
      const of = (calculation: string, over: Partial<MeasuredEvidence>): MeasuredEvidence => ({
        calculation: calculation as MeasuredEvidence["calculation"],
        when: day("2026-02-20") as MeasuredEvidence["when"],
        grade: { scale: "capture", letter: "B" },
        current: true,
        meets: true,
        ...over,
      });
      const asked: string[] = [];
      w.fakes.again = (calculation) => asked.push(calculation);
      w.fakes.evidence = () => [
        of(stale, { current: asked.length > 0, stalings: [{ by: null, stands: asked.length === 0 }] }),
        of(unmet, { current: false, meets: false, stalings: [{ by: null, stands: true }] }),
        of(lapsed, { meets: null, stalings: [{ by: null, stands: false }] }),
      ];
      at(w, "2026-03-04T16:00:00Z");
      await firePass(w);
      const page = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
      const changes = value(await transitionsFor(w.obligations, w.ctx.ann, page)).items.map(({ state }) => state);
      assert.deepEqual([asked, changes], [[stale], ["pending", "met"]]);
      assert.deepEqual(value(overdueNoticed(w.obligations, w.ctx.ann, null, 50)).items, []);
    },
});
