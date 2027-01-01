// A detector's result is shown only to who sees what told its payments apart: the events, entities and lines that they
// concern.
import assert from "node:assert/strict";
import { type EventId, holdEvent, mergeEvents, partEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { defineDetector, detectorResults, recordDetectorGate, summable } from "../../contract.ts";
import {
  dated,
  document,
  entity,
  event,
  fact,
  fireOnce,
  looked,
  PROJECT_A,
  PROJECT_B,
  party,
  type World,
  world,
  wrote,
} from "./support.ts";

/** What each payee was paid over itself, against half, so that every payee is noticed whose sum can be told. */
const PAID_TO = {
  detector: null,
  label: "Paid to a payee",
  population: { subject: "pattern", kinds: ["payment"], phases: ["actual"] },
  condition: {
    method: "bio-calc/1",
    inputs: [
      { name: "facts", kind: "table" },
      { name: "half", kind: "figure" },
    ],
    steps: [
      { op: "sum", as: "paid", from: "facts", field: "amount" },
      { op: "ratio", as: "portion", numerator: "paid", denominator: "paid" },
      { op: "compare", as: "past", a: "portion", b: "half" },
    ],
    output: "past",
  },
  parameters: [{ name: "half", value: "0.5", cites: { memberWord: "Half." } }],
  denominator: "what was paid",
  derivation: "what was paid over itself",
};

/** A payment held from a day that a paper of project B states, which Ann isn't in. */
async function hiddenPayment(w: World): Promise<EventId> {
  const datedFact = await dated(w, document(w, PROJECT_B), "2026-03-01", w.ctx.admin);
  const attestation = { datedFact, passage: null };
  const held = { kind: "payment", status: "scheduled", where: null, concerns: [], within: null, attestation };
  return (await wrote(w, holdEvent, held, w.ctx.admin)).id;
}

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  "a result over payments that events told apart is withheld, and not counted, for a member who sees the payments and not those events":
    async (s) => {
      const w = await world(s);
      const { detector } = await wrote(w, defineDetector, PAID_TO);
      await wrote(w, recordDetectorGate, { detector, version: 1, goldSet: "g", falseAlarmRate: 0 }, w.ctx.admin);
      const paid = (payee: string, concerns: readonly string[], more: Record<string, unknown> = {}) =>
        fact(w, document(w), { payee: party(payee), concerns, ...more }, w.ctx.admin);
      const payees = {
        both: await entity(w, "institution", "Acme Paving"),
        one: await entity(w, "institution", "Beta Supply"),
        none: await entity(w, "institution", "Civic Works"),
      };
      const [first, second, third] = [await hiddenPayment(w), await hiddenPayment(w), await hiddenPayment(w)];
      const open = async () => (await event(w, "payment", "2026-03-01")).id;
      // Two events that Ann doesn't see tell these two apart.
      const facts = [await paid(payees.both, [first]), await paid(payees.both, [second])];
      // An event that she sees and one that she doesn't tell these apart, which no sum takes together by their bases.
      await paid(payees.one, [await open()]);
      await paid(payees.one, [third], { basis: "undetermined" });
      // She sees both events of these.
      await paid(payees.none, [await open()]);
      await paid(payees.none, [await open()]);

      const told = async (ctx = w.ctx.ann) => {
        const page = await looked(w, detectorResults, { project: PROJECT_A, after: null, limit: 10 }, ctx);
        return [page.items.map(({ subject }) => subject).sort(), page.undetermined];
      };
      await fireOnce(w);
      const every = [payees.both, payees.one, payees.one, payees.none].sort();
      assert.deepEqual(await told(w.ctx.admin), [every, 0]);
      assert.deepEqual(await told(), [[payees.none], 0]);
      const own = await looked(w, summable, { facts, chosen: null });
      assert.deepEqual("waitsOn" in own && own.waitsOn.map(({ why }) => why), ["one_or_two_unsaid"]);

      // Once those two events are one the payments may be, which she isn't told either; and no more once they are parted.
      await wrote(w, mergeEvents, { keep: first, absorb: second, reason: "They are one." }, w.ctx.admin);
      await fireOnce(w);
      assert.deepEqual(await told(w.ctx.admin), [[payees.one, payees.one, payees.none].sort(), 1]);
      assert.deepEqual(await told(), [[payees.none], 0]);
      await wrote(w, partEvents, { event: second, theirs: [], reason: "They were two." }, w.ctx.admin);
      await fireOnce(w);
      assert.deepEqual(
        [await told(w.ctx.admin), await told()],
        [
          [every, 0],
          [[payees.none], 0],
        ],
      );
    },
});
