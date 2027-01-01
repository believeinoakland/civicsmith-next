// A figure kept by an event that was withdrawn for somebody, and was joined since to one that they read.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { attest, mergeEvents, recordDatedFacts, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { standingFactsOn } from "../../contract.ts";
import { document, event, fact, inquiry, onPage, world, wrote } from "./support.ts";
import { paidBy } from "./ties.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a figure of a payment that was withdrawn for somebody is found by no other that it was joined to, and what is recorded since is":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const open = (await event(w, "payment", "2026-01-01")).id;
      const mistaken = await paidBy(w, document(w), "2026-03-01");
      // Ann reads it by a limited paper besides.
      const limited = document(w, true);
      const [dated] = await wrote(w, recordDatedFacts, {
        document: limited,
        requestedBy: inquiry(w, true, [limited]),
        facts: [
          { passage: onPage(limited), kind: "meeting", value: "2026-03-01", method: "a member's reading", grade: "B" },
        ],
      });
      await wrote(w, attest, { event: mistaken, attestation: { datedFact: dated?.id, passage: null } });
      const found = (by: Id<string>, ctx: CallContext) =>
        standingFactsOn(w.money, ctx, { concerning: [by], phase: null, stage: null }).facts.map(({ id }) => id);
      const before = await fact(w, document(w), { concerns: [mistaken] });
      assert.deepEqual(found(mistaken, bo), [before]);
      w.clock.advance(1000);
      await wrote(w, withdrawEvent, { event: mistaken, reason: "It was another's." }, bo);
      w.clock.advance(1000);
      await wrote(w, mergeEvents, { keep: open, absorb: mistaken, reason: "They are one payment." });
      w.clock.advance(1000);
      const since = await fact(w, document(w), { concerns: [open] });
      assert.deepEqual([found(open, ann), found(open, bo)], [[before, since].sort(), [since]]);
      assert.deepEqual(found(mistaken, bo), [before], "by its own id it reads as before");
    },
});
