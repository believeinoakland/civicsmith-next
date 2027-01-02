// A duty that reads as overdue to who sees what makes the calculation that met it stale, and as met to who sees the
// calculation alone.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { keySeen, type MeasuredEvidence, type ObligationId, occurrencesOf, standsOn } from "../../contract.ts";
import { at, day, declared, entity, event, fields, inForceNorm, looked, PROJECT_A, world } from "./support.ts";

const DAY = "2026-02-05";
const ONE: MeasuredEvidence = {
  calculation: "CALC-2026-0001" as MeasuredEvidence["calculation"],
  when: day("2026-02-10") as MeasuredEvidence["when"],
  grade: { scale: "capture", letter: "B" },
  ...{ current: true, meets: true },
};

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  "that a duty is overdue though a calculation would meet it takes, of whoever sees that, that it is stale to them too":
    async (s) => {
      const w = await world(s);
      at(w, "2026-03-01T16:00:00Z");
      const [clerk, law] = [await entity(w), await inForceNorm(w)];
      const trigger = { kind: "event", eventKind: "meeting", entity: clerk };
      const given = fields(clerk, law, { trigger, due: { basis: "window", date: day("2026-02-20") } });
      const [duty, ban] = [await declared(w, given), await declared(w, { ...given, modality: "prohibition" })];
      await event(w, "meeting", DAY, [clerk]);
      let isToAll = false;
      w.fakes.evidence = ({ sight: { projects } }): readonly MeasuredEvidence[] => {
        const by = isToAll || projects === "all" ? null : "STA-1";
        const isStale = isToAll || projects === "all" || projects.includes(PROJECT_A);
        return [isStale ? { ...ONE, current: false, stalings: [{ by, stands: true }] } : ONE];
      };
      const read = async (obligation: ObligationId, ctx: CallContext) => {
        const ask = { obligation, asOf: "2026-03-01T16:00:00Z", from: "2026-01-01", to: "2026-12-31" };
        const [occurrence = assert.fail("the meeting set it off")] = (await looked(w, occurrencesOf, ask, ctx))
          .occurrences;
        const days = { earliest: DAY, latest: DAY };
        const { on, beside } = standsOn(w.obligations, ctx, { obligation, days, occurrence });
        return { state: occurrence.state, isOn: on.some((one) => one === ONE.calculation), beside };
      };
      const hers = await read(duty, w.ctx.ann);
      assert.deepEqual(
        [hers.state, hers.isOn, hers.beside.map(({ seeing }) => seeing)],
        ["overdue", false, [[ONE.calculation]]],
      );
      const [key = assert.fail("it is stale to Ann"), ...more] = hers.beside.flatMap(({ needs }) => needs);
      assert.deepEqual(more, []);
      const seen = (ctx: CallContext, one: string) => keySeen(w.obligations, ctx, one);
      assert.deepEqual(
        [w.ctx.ann, w.ctx.bo, w.ctx.scheduler].map((ctx) => seen(ctx, key)),
        [true, false, true],
      );
      assert.equal(seen(w.ctx.ann, ONE.calculation), false, "an id is no key");
      // As where a calculation over a table that rests on the key is held against the duty too.
      const evidence = w.fakes.evidence;
      w.fakes.evidence = (ctx) => (seen(ctx, key) ? [] : evidence(ctx, ""));
      assert.deepEqual([seen(w.ctx.ann, key), seen(w.ctx.bo, key)], [true, false]);
      w.fakes.evidence = evidence;
      assert.deepEqual(await read(duty, w.ctx.bo), { state: "met", isOn: true, beside: [] });
      assert.deepEqual((await read(ban, w.ctx.ann)).beside, []);
      isToAll = true;
      assert.deepEqual(await read(duty, w.ctx.ann), { state: "overdue", isOn: false, beside: [] });
    },
});
