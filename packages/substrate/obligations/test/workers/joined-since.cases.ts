// What of a use of a power, and of a payment, goes by an event that was joined into another: what is told to have gone of a
// use, a use kept in the very second of the joining, and the day by which a payment is dated for whoever didn't know it.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { attest, datedFactOf, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { linkUse, usesOfPower } from "../../contract.ts";
import { usesRemoved } from "../../src/matched.ts";
import { factDate } from "../../src/occurrences.ts";
import { ObligationsState } from "../../src/state.ts";
import {
  at,
  captured,
  declared,
  entity,
  event,
  expunged,
  fields,
  givesWay,
  heldFact,
  looked,
  norm,
  PROJECT_A,
  PROJECT_B,
  payment,
  type World,
  world,
  wrote,
} from "./support.ts";

const reason = "They are one.";
const merged = (w: World, keep: string, absorb: string) => wrote(w, mergeEvents, { keep, absorb, reason }, w.ctx.ada);
/** An event that one paper of the project alone tells of, and that paper. */
async function byPaper(w: World, kind: string, on: string, project: typeof PROJECT_A) {
  const datedFact = await heldFact(w, on, project);
  const attestation = { datedFact, passage: null };
  const given = { kind, status: "scheduled", attestation, where: null, concerns: [], within: null };
  const { id } = await wrote(w, holdEvent, given, w.ctx.ada);
  return { id, paper: String(datedFactOf(w.time, w.ctx.ada, datedFact)?.passage.document) };
}
async function powerOf(w: World) {
  const performance = { act: "waive a fee", moneyFacts: [], reaches: [] };
  return declared(w, fields(await entity(w), await norm(w), { modality: "power", performance }));
}

export const Cases = casesObject({
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what went of a use of a power is told by the latest act on its event, by whichever id, and to whoever knew that event alone":
    async (s) => {
      const w = await world(s);
      const { ann, ada } = w.ctx;
      at(w, "2026-03-10T09:00:00Z");
      const [kept, joined] = [
        await byPaper(w, "waiver", "2026-02-10", PROJECT_A),
        await byPaper(w, "waiver", "2026-02-10", PROJECT_B),
      ];
      const [unlinked, linked] = [await powerOf(w), await powerOf(w)];
      const link = (obligation: string, event: string, isLinked: boolean) =>
        wrote(w, linkUse, { obligation, event, linked: isLinked, reason: "By the letter." }, ada);
      for (const power of [unlinked, linked]) await link(power, joined.id, true);
      at(w, "2026-03-10T10:00:00Z");
      await merged(w, kept.id, joined.id);
      at(w, "2026-03-10T11:00:00Z");
      await link(unlinked, kept.id, false);
      const confidence = captured(w);
      await expunged(w, confidence, { ground: "confidential" });
      const state = ObligationsState.of(w.obligations).serve();
      const went = (ctx: CallContext) =>
        [unlinked, linked].map((power) => usesRemoved(state, ctx, power).map(({ document }): string => document));
      at(w, "2026-03-10T12:00:00Z");
      await givesWay(w, joined.paper, confidence);
      at(w, "2026-03-10T13:00:00Z");
      assert.deepEqual(
        [went(ada), went(ann)],
        [
          [[], [joined.paper]],
          [[], []],
        ],
      );
      await givesWay(w, kept.paper, confidence);
      at(w, "2026-03-10T14:00:00Z");
      assert.deepEqual(
        [went(ada), went(ann)],
        [
          [[], [joined.paper, kept.paper].sort()],
          [[], []],
        ],
      );
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a use linked in the very second of a joining, by who came to the event by a paper added after that, is told to them":
    async (s) => {
      const w = await world(s);
      const { ann, ada } = w.ctx;
      at(w, "2026-03-10T09:00:00Z");
      const [kept, joined] = [
        await byPaper(w, "waiver", "2026-02-10", PROJECT_B),
        await byPaper(w, "waiver", "2026-02-10", PROJECT_B),
      ];
      const obligation = await powerOf(w);
      at(w, "2026-03-10T10:00:00.500Z");
      await merged(w, kept.id, joined.id);
      const attestation = { datedFact: await heldFact(w, "2026-02-10", PROJECT_A), passage: null };
      await wrote(w, attest, { event: kept.id, attestation }, ada);
      at(w, "2026-03-10T10:00:00.700Z");
      const made = await wrote(w, linkUse, { obligation, event: kept.id, linked: true, reason }, ann);
      assert.equal(made.at, "2026-03-10T10:00:01Z");
      const { items } = await looked(w, usesOfPower, { obligation, from: null, to: null, after: null, limit: 10 });
      assert.deepEqual(
        items.map((one) => one.event),
        [kept.id],
      );
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a payment read by the whole record is dated for a reader by no event that they know only as one with another":
    async (s) => {
      const w = await world(s);
      const { bo, ada } = w.ctx;
      at(w, "2026-03-10T09:00:00Z");
      const open = (await event(w, "payment", "2026-01-05")).id;
      const hidden = (await byPaper(w, "payment", "2026-03-04", PROJECT_A)).id;
      const [payer, payee] = [await entity(w), await entity(w, "institution", "Harbour Waste")];
      const fact = await payment(w, payer, payee, "$1,000.00", [hidden]);
      const state = ObligationsState.of(w.obligations).serve();
      const dated = (ctx: CallContext) => {
        const { when, from } = factDate(state, ctx, fact, ada);
        return [when?.value, from.length];
      };
      assert.deepEqual(
        [dated(bo), dated(ada)],
        [
          ["2026-03-01", 0],
          ["2026-03-04", 1],
        ],
      );
      at(w, "2026-03-10T10:00:00Z");
      await merged(w, open, hidden);
      at(w, "2026-03-10T11:00:00Z");
      assert.deepEqual(dated(bo), ["2026-03-01", 0]);
      assert.equal(dated(ada)[1], 1);
    },
});
