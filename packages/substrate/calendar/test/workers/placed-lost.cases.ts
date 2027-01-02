// The minutes of a meeting were placed in their stage, and then withdrawn by Bo as recorded by mistake, while Ann reads
// them by a limited paper. Another event, which he reads, is joined into them: the stage isn't overdue for that.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { attest, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareProgression, overdueRaised, placeInStage, readInstance } from "../../contract.ts";
import { act, datedFact, document, entity, event, fireOnce, value, world, wrote } from "./support.ts";

const reason = "It is so.";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a stage isn't overdue since another event was joined into the withdrawn one that stood in it": async (s) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const stage = (key: string, after: readonly string[], timing: object | null = null) => ({
      ...{ key, name: key, after, holds: "any", timing, required: "always" },
    });
    const stages = [stage("meeting", []), stage("minutes", ["meeting"], { due: "after", amount: 10, unit: "days" })];
    const flow = { key: "meetings", name: "Meetings", follows: ["body"], stages, basis: null, revises: null };
    await wrote(w, declareProgression, flow);
    const own = { progression: "meetings", entity: await entity(w, "body", "Harbor Council") };
    const meeting = (await event(w, "meeting", "2026-12-01")).id;
    const [minutes, other] = [
      (await event(w, "publication", "2026-12-05")).id,
      (await event(w, "publication", "2026-12-08")).id,
    ];
    const attestation = { datedFact: (await datedFact(w, document(w, true), "2026-12-05")).id, passage: null };
    await wrote(w, attest, { event: minutes, attestation });
    await wrote(w, placeInStage, { ...own, stage: "meeting", item: meeting, reason });
    await wrote(w, placeInStage, { ...own, stage: "minutes", item: minutes, reason });
    const read = async (ctx: CallContext) => {
      const one = value(await act(w, readInstance, own, ctx)).stages.find((found) => found.stage === "minutes");
      return [one?.state, one?.why, one?.placed.length];
    };
    w.clock.advance(1000);
    await wrote(w, withdrawEvent, { event: minutes, reason }, bo);
    w.clock.advance(1000);
    assert.deepEqual(await read(bo), ["undetermined", "item_withdrawn", 0]);

    await wrote(w, mergeEvents, { keep: minutes, absorb: other, reason });
    w.clock.advance(1000);
    assert.deepEqual(await read(bo), ["undetermined", "item_withdrawn", 0]);
    assert.deepEqual(await read(ann), ["present", null, 1]);
    await fireOnce(w);
    assert.deepEqual(
      [bo, ann].map((ctx) => value(overdueRaised(w.calendar, ctx, null, 50)).items),
      [[], []],
    );
  },
});
