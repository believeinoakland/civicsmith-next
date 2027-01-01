// What an amount by a payment's event comes to once the figure and the event are parted.
import assert from "node:assert/strict";
import { tieToEvent } from "@civicsmith/substrate-money";
import { holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINUTE, TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import * as C from "../../contract.ts";
import { condition, flow, paid, placed, purchase, stated } from "./support.ts";
import { projectsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an amount counted by a payment's event is read anew once a member parts the figure from it, though it names it no more":
    async (state, env) => {
      const w = world(state, env);
      await purchase(w);
      const pier = await entity(w, "body", "Pier one");
      const payment = await w.done("ann", holdEvent, {
        kind: "payment",
        status: "scheduled",
        attestation: { testimony: { basis: "I was there.", date: "2026-03-01" } },
        where: null,
        concerns: [],
        within: null,
      } as never);
      await placed(w, pier, "award", payment.id);
      await stated(w, "Whether much was paid for the pier.");
      const roll = String((await bring(w, "Pier one paid 60 dollars.")).document);
      const fact = await paid(w, payment.id, roll, "$60", "2026-03-01");
      const amount = { min: "100", max: null, currency: "USD", kind: "payment", phase: null, from: null, to: null };
      await w.done("ann", C.setCondition, condition([flow(pier, { stages: ["award"], amount })]));
      await w.settle();
      const isShort = () => C.openGapReader(projectsOf(w))(pier as never, TIPS);
      assert.equal(isShort(), true, "known to be too little");
      await w.pass(MINUTE);
      await w.done("ann", tieToEvent, { fact, event: payment.id, tied: false });
      await w.settle();
      assert.equal(isShort(), false, "no figure is left, so it can't be told");
    },
});
