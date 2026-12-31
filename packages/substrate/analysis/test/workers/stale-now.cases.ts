// What a member is told of a calculation's mark before the next hourly pass has asked after it: that it is stale only while
// it reads otherwise to them. Ann is in project A, Bea in B, Carl in both, and Bo in none.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { type MoneyFactId, sayWhetherSame, stateStanding } from "@civicsmith/substrate-money";
import {
  type EvidenceAsk,
  type ObligationId,
  occurrencesOf,
  overdueNoticed,
  reviseObligation,
} from "@civicsmith/substrate-obligations";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptCalculation,
  type CalculationId,
  calculationForCase,
  createCalculation,
  gradeFactsOf,
  markedStale,
  occurrenceEvidence,
  staleAgain,
  staleSince,
} from "../../contract.ts";
import {
  capture,
  captured,
  column,
  day,
  entity,
  event,
  fireOnce,
  heldDuty,
  later,
  limitedSince,
  looked,
  PROJECT_B,
  page,
  payment,
  table,
  value,
  type World,
  world,
  wrote,
  YEAR,
  ZONE,
} from "./support.ts";

/** A payment that a document says is final. */
async function paid(w: World): Promise<MoneyFactId> {
  const [town, vendor] = [await entity(w, "body", "Town of Ellery"), await entity(w, "institution", "Acme Paving")];
  const standing = { standing: "final", words: "As adopted", passage: page(captured(w)) };
  return payment(w, town, vendor, "$900.00", false, { standing });
}

/** Bo's total of the payment, or of another calculation's figure; answers its id. */
async function total(
  w: World,
  ref: { readonly moneyFacts: readonly string[] } | { readonly calculation: string },
  evidenceOf: readonly { readonly obligation: string; readonly occurrence: string }[] = [],
): Promise<CalculationId> {
  const over = {
    method: "bio-calc/1",
    inputs: [{ name: "paid", kind: "figure" }],
    steps: [{ as: "n", op: "round", of: "paid", places: 0, mode: "half_even" }],
    output: "n",
  };
  const measuresOn = day("2026-02-20");
  const given = {
    question: "What was paid?",
    terms: { counts: "what was paid", population: null, definition: null, measuresOn, figures: null },
    period: YEAR,
    kind: "total",
    inputs: [{ name: "paid", ref }],
    recipe: "calculation" in ref ? over : null,
    threshold: null,
    methodNote: null,
    evidenceOf,
    focus: null,
  };
  return (await wrote(w, createCalculation, given, w.ctx.bo)).id;
}

/** At a minute, a letter says of the payment how settled it is, to all or to one project; answers the letter. */
async function says(w: World, at: string, fact: string, standing: string, to: false | Id<string> = false) {
  w.clock.set(Date.parse(`${at}:00Z`));
  const letter = captured(w, to);
  await wrote(
    w,
    stateStanding,
    { fact, standing: { standing, words: `It is ${standing}`, passage: page(letter) } },
    w.ctx.ada,
  );
  return letter;
}

/** An hour on, with every consumer that is due run. */
const pass = async (w: World) => {
  later(w, 61);
  await fireOnce(w);
};

/** A duty set off on a day, due 28 days later, and Bo's accepted total of the payment as its evidence. */
async function evidenced(w: World, fact: string, from: string) {
  const { clerk, obligation } = await heldDuty(w, () => ({ kind: "date", date: day(from) }));
  const at = { asOf: "2026-03-09T16:00:00Z", from: null, to: null };
  const [one] = (await looked(w, occurrencesOf, { obligation, ...at })).occurrences;
  if (one === undefined) assert.fail("the duty derives one occurrence");
  const { key: occurrence, trigger, due } = one;
  const of: EvidenceAsk = { obligation: obligation as ObligationId, version: 1, occurrence, trigger, due, rule: null };
  const id = await total(w, { moneyFacts: [fact] }, [{ obligation, occurrence }]);
  await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." }, w.ctx.bo);
  return { id, of, clerk, obligation };
}

const readers = ["ann", "bo", "bea", "carl"] as const;
/** What each is told of the calculation: whether it reads as stale, since what day the feed has it, asked of it alone, and
 *  whether it is current as evidence of the duty. */
const told = (w: World, id: CalculationId, of: EvidenceAsk) =>
  readers.map((who) => {
    const ctx = w.ctx[who];
    const { items } = value(staleSince(w.analysis, ctx, null, 50, id));
    assert.ok(items.every(({ calculation }) => calculation === id));
    const evidence = value(occurrenceEvidence(w.analysis)(ctx, of)).evidence.map(({ current }) => current);
    const isStale = value(gradeFactsOf(w.analysis, ctx, id)).status === "stale";
    return [isStale, items.map(({ at }) => at.slice(5, 10)), evidence];
  });
const STALE = [true, ["04-05"], [false]];
const AS_MADE = [false, [], [true]];

/** Whether the calculation reads as stale to each, and the days on which it was marked so by what they see. */
const markedTo = (w: World, id: CalculationId) =>
  readers.map((who) => [
    value(gradeFactsOf(w.analysis, w.ctx[who], id)).status === "stale",
    [...new Set(markedStale(w.analysis, w.ctx[who], id).map((one) => one.slice(5, 10)))],
  ]);
const MARKED = [true, ["04-05"]];
const UNMARKED = [false, []];

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  "a mark that a letter undid tells nobody that the calculation is stale, nor whoever can't see the one that brings it back":
    async (s) => {
      const w = await world(s);
      const fact = await paid(w);
      const { id, of } = await evidenced(w, fact, "2026-02-02");
      await total(w, { moneyFacts: [fact] });
      await says(w, "2026-04-05T10:00", fact, "preliminary");
      await pass(w);
      assert.deepEqual(told(w, id, of), [STALE, STALE, STALE, STALE]);

      await says(w, "2026-04-05T11:10", fact, "final");
      assert.deepEqual(told(w, id, of), [AS_MADE, AS_MADE, AS_MADE, AS_MADE], "before the pass");
      // A case asks after it by `standingMark` alone, so what it keeps goes by the mark.
      assert.equal(value(calculationForCase(w.analysis, w.ctx.bo, id)).calculation.status, "stale");

      const letter = await says(w, "2026-04-05T11:20", fact, "preliminary");
      assert.deepEqual(told(w, id, of), [STALE, STALE, STALE, STALE], "it is one run");
      limitedSince(w, letter);
      const now = [STALE, AS_MADE, AS_MADE, STALE];
      assert.deepEqual(told(w, id, of), now, "before the pass");
      await pass(w);
      assert.deepEqual(told(w, id, of), now);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "two payments said to be one with a third are told of as that to nobody who can't see the paper of the third": async (
    s,
  ) => {
    const w = await world(s);
    const [town, vendor] = [await entity(w, "body", "Town of Ellery"), await entity(w, "institution", "Acme Paving")];
    const [spring, summer] = [
      await event(w, "meeting", day("2025-04-01")),
      await event(w, "meeting", day("2025-06-01")),
    ];
    const at = (concerns: string) => payment(w, town, vendor, "$900.00", false, { concerns: [concerns] });
    const [first, second] = [await at(spring.id), await at(summer.id)];
    const id = await total(w, { moneyFacts: [first, second] });
    w.clock.set(Date.parse("2026-04-05T10:00:00Z"));
    const letter = captured(w);
    // Of the very same amount, so that the third is neither counted nor left out.
    const third = await payment(w, town, vendor, "$900.00", false, { source: { passage: page(letter) } }, w.ctx.ada);
    await wrote(w, sayWhetherSame, { facts: [first, second, third], same: true, reason: "One invoice." }, w.ctx.ada);
    await pass(w);
    assert.deepEqual(markedTo(w, id), [MARKED, MARKED, MARKED, MARKED]);
    limitedSince(w, letter);
    assert.deepEqual(markedTo(w, id), [MARKED, UNMARKED, UNMARKED, MARKED], "before the pass");
    await pass(w);
    assert.deepEqual(markedTo(w, id), [MARKED, UNMARKED, UNMARKED, MARKED]);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "a table that a later paper states again is told of as the one that counts to nobody who can't see that paper":
    async (s) => {
      const w = await world(s);
      const valid = { from: "2025-01-01", to: "2025-12-31", precision: "day", zone: ZONE };
      const states = async (csv: string, on: string) => {
        const address = capture(w, csv);
        // Its day is the member's own word, since a finding would cite the paper, which then couldn't be limited alone.
        const said = { standing: null, resolution: null, sourceDate: { date: day(on), reason: "Its cover says so." } };
        const more = { vintage: { key: "paid", valid: { valid } }, capture: address, said };
        const { key } = value(await table(w, csv, [column("k")], more)).written;
        return { key, document: w.fakes.captures.get(address)?.document ?? "" };
      };
      const [first, second] = [await states("k\r\na\r\n", "2025-02-03"), await states("k\r\na\r\nb\r\n", "2025-03-03")];
      const figures = { states: { by: "latest" } };
      const given = {
        question: "How many were there?",
        terms: { counts: "what was paid", population: null, definition: null, measuresOn: null, figures },
        period: YEAR,
        kind: "count",
        inputs: [first, second].map(({ key }, nth) => ({ name: `t${nth}`, ref: { table: key } })),
        recipe: null,
        threshold: null,
        methodNote: null,
        evidenceOf: [],
        focus: null,
      };
      const { id } = await wrote(w, createCalculation, given);
      w.clock.set(Date.parse("2026-04-05T10:00:00Z"));
      // Of the very same cells, so that it is the first table, and now the later one.
      const again = await states("k\na\n", "2025-04-03");
      assert.equal(again.key, first.key);
      await pass(w);
      assert.deepEqual(markedTo(w, id), [MARKED, MARKED, MARKED, MARKED]);
      limitedSince(w, again.document);
      assert.deepEqual(markedTo(w, id), [MARKED, UNMARKED, UNMARKED, MARKED], "before the pass");
      await pass(w);
      assert.deepEqual(markedTo(w, id), [MARKED, UNMARKED, UNMARKED, MARKED]);
    },

  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  "a calculation upon another is as made again with it, and both marks are lifted as the one above is asked anew":
    async (s) => {
      const w = await world(s);
      const fact = await paid(w);
      const id = await total(w, { moneyFacts: [fact] });
      const upon = await total(w, { calculation: id });
      const stale = (ctx: World["ctx"]["bo"]) =>
        [id, upon].map((one) => value(gradeFactsOf(w.analysis, ctx, one)).status === "stale");
      await says(w, "2026-04-05T10:00", fact, "preliminary");
      await pass(w);
      await pass(w);
      assert.deepEqual(
        [stale(w.ctx.bo), stale(w.ctx.scheduler)],
        [
          [true, true],
          [true, true],
        ],
      );
      await says(w, "2026-04-05T12:10", fact, "final");
      assert.deepEqual(
        [stale(w.ctx.bo), stale(w.ctx.scheduler)],
        [
          [false, false],
          [true, true],
        ],
      );
      staleAgain(w.analysis)(w.ctx.scheduler, upon);
      assert.deepEqual(
        [stale(w.ctx.bo), stale(w.ctx.scheduler)],
        [
          [false, false],
          [false, false],
        ],
      );
    },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  "a duty that comes due before the next pass is overdue to none for whom a letter has just undone the mark": async (
    s,
  ) => {
    const w = await world(s);
    const fact = await paid(w);
    // Due on 1 April, which ends there at three in the morning of the 2nd, in universal time.
    const { clerk, obligation } = await evidenced(w, fact, "2026-03-04");
    const noticed = () =>
      readers.map(
        (who) =>
          value(overdueNoticed(w.obligations, w.ctx[who], null, 50)).items.filter(
            (one) => one.obligation === obligation,
          ).length,
      );
    await says(w, "2026-03-20T10:00", fact, "preliminary");
    await pass(w);
    w.clock.set(Date.parse("2026-04-02T02:30:00Z"));
    await fireOnce(w);
    assert.deepEqual(noticed(), [0, 0, 0, 0]);
    await says(w, "2026-04-02T02:40", fact, "final", PROJECT_B);
    // The act makes the pass over the duties due at once, forty minutes after the one over the calculations.
    await wrote(w, reviseObligation, { obligation, changes: { obligee: clerk }, reason: "It is owed." });
    w.clock.set(Date.parse("2026-04-02T03:10:00Z"));
    await fireOnce(w);
    assert.deepEqual(noticed(), [1, 1, 0, 0]);
    await pass(w);
    await pass(w);
    assert.deepEqual(noticed(), [1, 1, 0, 0]);
  },
});
