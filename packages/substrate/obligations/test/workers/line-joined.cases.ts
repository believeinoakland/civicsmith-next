// A due date counted by a line between offices that a hidden event bounds, once that was joined to an open one.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { datedFactOf, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { occurrencesOf, standsOn } from "../../contract.ts";
import { partOf, SUNDAY, THURSDAY, town } from "./lines-town.ts";
import { at, captured, event, heldFact, looked, PROJECT_A, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what a duty's day rests on names the paper by which its reader knew the event that bounds the line": async (s) => {
    const { w, clerk, desk, duty } = await town(s);
    const datedFact = await heldFact(w, "2030-12-31", PROJECT_A);
    const paper: string | undefined = datedFactOf(w.time, w.ctx.ada, datedFact)?.passage.document;
    const attestation = { datedFact, passage: null };
    const given = { kind: "departure", status: "scheduled", attestation, where: null, concerns: [], within: null };
    const { id: hidden } = await wrote(w, holdEvent, given, w.ctx.ada);
    const { id: open } = await event(w, "departure", "2030-12-31");
    await partOf(w, desk, clerk, captured(w), { event: hidden, edge: "end" });
    at(w, `${THURSDAY}T17:00:00Z`);
    await wrote(w, mergeEvents, { keep: open, absorb: hidden, reason: "They are one." }, w.ctx.ada);
    at(w, `${SUNDAY}T16:00:00Z`);
    const isOnPaper = async (ctx: CallContext) => {
      const asked = { obligation: duty, asOf: `${SUNDAY}T16:00:00Z`, from: THURSDAY, to: SUNDAY };
      const [occurrence] = (await looked(w, occurrencesOf, asked, ctx)).occurrences;
      assert.ok(occurrence);
      const days = { earliest: THURSDAY, latest: THURSDAY };
      return standsOn(w.obligations, ctx, { obligation: duty, days, occurrence }).on.some((one) => one === paper);
    };
    assert.deepEqual([await isOnPaper(w.ctx.ann), await isOnPaper(w.ctx.bo)], [true, false]);
  },
});
