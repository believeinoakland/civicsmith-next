// What a calculation says of a duty once an event was withdrawn, as recorded by mistake, by which its rule began, or by
// which alone two of its payments were told apart.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { withdrawFact } from "@civicsmith/substrate-money";
import { type EvidenceAsk, type ObligationId, occurrencesOf } from "@civicsmith/substrate-obligations";
import { bringEventBack, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptCalculation, createCalculation, gradeFactsOf, occurrenceEvidence } from "../../contract.ts";
import {
  column,
  day,
  entity,
  event,
  fireOnce,
  heldDuty,
  hiddenEvent,
  later,
  looked,
  occurrenceOf,
  payment,
  table,
  targetPolicy,
  value,
  type World,
  world,
  wrote,
  YEAR,
} from "./support.ts";

/** An hour on, with the staleness consumer run over every calculation. */
const pass = async (w: World) => {
  later(w, 61);
  await fireOnce(w);
};

/** A total, accepted as what met a duty, of two payments alike but for their events: one of spring that everybody sees,
 *  and those given; made once something was done after the payments were recorded, where it is given. Answers how a call is
 *  told it, and, of each thing that makes it stale to some, whether it is a doubt. */
async function paidTwice(w: World, others: readonly string[], before = async () => {}) {
  const [town, vendor] = [await entity(w, "body", "Town of Ellery"), await entity(w, "institution", "Acme Paving")];
  const spring = (await event(w, "meeting", day("2025-04-01"))).id;
  const paid = (concerns: readonly string[]) => payment(w, town, vendor, "$900.00", false, { concerns });
  const moneyFacts = [await paid([spring]), await paid(others)] as const;
  const { obligation } = await heldDuty(w);
  const at = { asOf: "2026-03-09T16:00:00Z", from: null, to: null };
  const [one = assert.fail("the duty derives one occurrence")] = (await looked(w, occurrencesOf, { obligation, ...at }))
    .occurrences;
  const { key: occurrence, trigger, due } = one;
  const of: EvidenceAsk = {
    obligation: obligation as ObligationId,
    version: 1,
    occurrence,
    trigger,
    due,
    rule: null,
  };
  await before();
  const { id } = await wrote(w, createCalculation, {
    question: "What was paid?",
    terms: {
      ...{ counts: "what was paid", population: null, definition: null, measuresOn: day("2026-02-20") },
      figures: null,
    },
    ...{ period: YEAR, kind: "total", inputs: [{ name: "paid", ref: { moneyFacts } }], recipe: null },
    ...{ threshold: null, methodNote: null, evidenceOf: [{ obligation, occurrence }], focus: null },
  });
  await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." });
  const evidenceFor = (ctx: CallContext) => value(occurrenceEvidence(w.analysis)(ctx, of)).evidence[0];
  return {
    ofSpring: moneyFacts[0],
    read: (ctx: CallContext) => {
      const evidence = evidenceFor(ctx);
      return [value(gradeFactsOf(w.analysis, ctx, id)).status, evidence?.current, evidence?.meets];
    },
    doubts: () => (evidenceFor(w.ctx.scheduler)?.stalings ?? []).flatMap((one) => (one.stands ? ["meets" in one] : [])),
  };
}

export const Cases = casesObject({
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:2hwcny — Two amounts that two documents seem to state of one payment aren't added until a member says whether it is one or two
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a calculation that is stale since an event was withdrawn that told two of its payments apart counts for its duty still, and doesn't say whether that was met":
    async (s) => {
      const w = await world(s);
      const summer = (await event(w, "meeting", day("2025-06-01"))).id;
      const { read } = await paidTwice(w, [summer]);
      await pass(w);
      assert.deepEqual(read(w.ctx.ann), ["agrees", true, null]);
      await wrote(w, withdrawEvent, { event: summer, reason: "I read the wrong line." });
      await pass(w);
      assert.deepEqual(read(w.ctx.ann), ["stale", true, null]);
      assert.deepEqual(read(w.ctx.scheduler), ["stale", true, null]);
      await wrote(w, bringEventBack, { event: summer });
      await pass(w);
      assert.deepEqual(read(w.ctx.ann), ["agrees", true, null]);
    },

  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  "a calculation made after an event of one of its payments was withdrawn is stale by something else as any other, and no doubt":
    async (s) => {
      const w = await world(s);
      const [summer, winter] = [
        (await event(w, "meeting", day("2025-06-01"))).id,
        (await event(w, "meeting", day("2025-12-01"))).id,
      ];
      const { ofSpring, read } = await paidTwice(w, [summer, winter], async () => {
        await wrote(w, withdrawEvent, { event: summer, reason: "I read the wrong line." });
        later(w, 1);
      });
      await pass(w);
      assert.deepEqual(read(w.ctx.ann), ["agrees", true, null]);
      await wrote(w, withdrawFact, { fact: ofSpring, reason: "a duplicate" });
      await pass(w);
      assert.deepEqual(read(w.ctx.ann), ["stale", false, null]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  "whoever never saw the event that was withdrawn is told of the calculation as before, and whoever did is told of a doubt":
    async (s) => {
      const w = await world(s);
      const summer = (await hiddenEvent(w, "meeting", "2025-06-01")).id;
      const { read, doubts } = await paidTwice(w, [summer]);
      await pass(w);
      assert.deepEqual(read(w.ctx.ann), ["agrees", true, null]);
      assert.deepEqual([read(w.ctx.bo), doubts()], [["stale", false, null], [false]]);
      await wrote(w, withdrawEvent, { event: summer, reason: "I read the wrong line." });
      await pass(w);
      assert.deepEqual(read(w.ctx.ann), ["stale", true, null]);
      assert.deepEqual(
        [read(w.ctx.bo), doubts()],
        [
          ["stale", false, null],
          [false, true],
        ],
      );
    },

  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a calculation that met a duty stays once the event was withdrawn at which the duty's rule began, and doesn't say any more that it was met, naming the vote":
    async (s) => {
      const w = await world(s);
      const harbour = await entity(w, "body", "Harbour Board");
      const { obligation } = await heldDuty(w);
      const occurrence = await occurrenceOf(w, obligation);
      const vote = (await event(w, "vote", day("2020-01-01"))).id;
      const least = { value: "0.2", sign: "+", precision: "exact" };
      const began = { stated: true, event: vote };
      const norm = (await targetPolicy(w, harbour, "at_least", least, false, false, began)).id;
      const tableOf = async (csv: string) => value(await table(w, csv, [column("office")])).written.key;
      const part = await tableOf("office\r\nClerk\r\n");
      const all = await tableOf("office\r\nClerk\r\nClerk\r\nPorts\r\nPorts\r\n");
      const { id } = await wrote(w, createCalculation, {
        question: "What share was answered?",
        terms: { counts: "answers", population: "requests", definition: "answered", measuresOn: day("2026-02-20") },
        ...{ period: YEAR, kind: "target", threshold: { norm, path: null }, methodNote: null, focus: null },
        inputs: [
          { name: "part", ref: { table: part } },
          { name: "all", ref: { table: all } },
        ],
        recipe: {
          method: "bio-calc/1",
          inputs: [
            { name: "part", kind: "table" },
            { name: "all", kind: "table" },
          ],
          steps: [
            { as: "n", op: "count", from: "part" },
            { as: "d", op: "count", from: "all" },
            { as: "share", op: "ratio", numerator: "n", denominator: "d" },
          ],
          output: "share",
        },
        evidenceOf: [{ obligation, occurrence }],
      });
      await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." });
      const says = () => {
        const rule = { norm, path: null, body: harbour };
        const ask = { obligation, version: 1, occurrence, trigger: {}, due: {}, rule } as never;
        return value(occurrenceEvidence(w.analysis)(w.ctx.ann, ask)).evidence.map((one) => [
          one.calculation,
          one.meets,
          one.withdrawn,
        ]);
      };
      assert.deepEqual(says(), [[id, true, undefined]]);
      await wrote(w, withdrawEvent, { event: vote, reason: "I read the wrong line." });
      assert.deepEqual(says(), [[id, null, [vote]]]);
      await wrote(w, bringEventBack, { event: vote });
      assert.deepEqual(says(), [[id, true, undefined]]);
    },
});
