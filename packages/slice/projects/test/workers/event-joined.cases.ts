// What a project's measurements tell of an event once it was joined into one that more people see; and what an instance
// comes to by the payment of an event that was joined into the one placed in it.
import assert from "node:assert/strict";
import { holdEvent, holdEventFound, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINUTE, TIPS, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import * as C from "../../contract.ts";
import { condition, flow, paid, placed, purchase, stated } from "./support.ts";
import { projectsOf, world } from "./world.ts";

const MET = { value: "2026-02-01", precision: "day", zone: "America/Los_Angeles" };

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:z0917b — Pursuit record
  "joining an event into one that a member sees tells them of no measurement made by it before": async (state, env) => {
    const w = world(state, env);
    await purchase(w);
    const pier = await entity(w, "body", "Pier one");
    const paper = async (words: string, given: object = {}) => String((await bring(w, words, given as never)).document);
    const met = async (document: string) => {
      const passage = { document, extent: paragraph(0) };
      const event = await w.done("ann", holdEventFound, {
        ...{ kind: "meeting", status: "scheduled", passage, directness: "direct", where: null, within: null },
        ...{ date: { passage, kind: "meeting", value: MET, method: "read" }, concerns: [] },
      } as never);
      return event.id;
    };
    const open = await met(await paper("The board met."));
    const hidden = await met(await paper("The board met in private.", { limitedTo: [DUES] }));
    await placed(w, pier, "award", await paper("The award."));
    await stated(w, "Whether the pier was bought lawfully.");
    await w.done("ann", C.setCondition, condition([flow(pier)]));
    await w.settle();
    await w.pass(MINUTE);
    await placed(w, pier, "invoice", hidden);
    await w.settle();
    const measured = async (who: Who) => {
      const asked = { aspiration: "ASP-x" as never, projects: [TIPS], before: null, limit: 10 };
      return (await C.measurements(projectsOf(w))(await w.as(who), asked))?.length;
    };
    assert.deepEqual([await measured("ann"), await measured("bo")], [2, 1]);
    await w.pass(MINUTE);
    await w.done("ann", mergeEvents, { keep: open, absorb: hidden, reason: "One meeting." });
    assert.deepEqual([await measured("ann"), await measured("bo")], [2, 1]);
  },

  // canon:g2kmmr — What was committed on a contract is the encumbered actual money facts concerning its award, and its change orders
  "an amount counts a figure that is kept by an event joined since into the one that was placed": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    await purchase(w);
    const pier = await entity(w, "body", "Pier one");
    const payment = async () =>
      (
        await w.done("ann", holdEvent, {
          kind: "payment",
          status: "scheduled",
          attestation: { testimony: { basis: "I was there.", date: "2026-03-01" } },
          where: null,
          concerns: [],
          within: null,
        } as never)
      ).id;
    const [twin, kept] = [await payment(), await payment()];
    const roll = String((await bring(w, "Pier one paid 60 dollars.")).document);
    await paid(w, twin, roll, "$60", "2026-03-01");
    await w.done("ann", mergeEvents, { keep: kept, absorb: twin, reason: "They are one payment." });
    await placed(w, pier, "award", kept);
    await stated(w, "Whether much was paid for the pier.");
    const amount = { min: "100", max: null, currency: "USD", kind: "payment", phase: null, from: null, to: null };
    await w.done("ann", C.setCondition, condition([flow(pier, { stages: ["award"], amount })]));
    await w.settle();
    assert.equal(C.openGapReader(projectsOf(w))(pier as never, TIPS), true, "known to be too little");
  },
});
