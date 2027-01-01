// What an instance comes to by the payment of an event that was joined into the one placed in it.
import assert from "node:assert/strict";
import { holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import * as C from "../../contract.ts";
import { condition, flow, paid, placed, purchase, stated } from "./support.ts";
import { projectsOf, world } from "./world.ts";

export const Cases = casesObject({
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
