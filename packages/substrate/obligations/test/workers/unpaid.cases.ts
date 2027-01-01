// A duty to pay, matched to a payment whose amount its passage was found not to have: it isn't due yet until its day, and
// can't be told after that, so that one wrong key neither meets it nor calls an office late.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { type MoneyFactId, registerFigureReader } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type MeasuredEvidence,
  matchOccurrence,
  occurrencesOf,
  overdueNow,
  reviseObligation,
  transitionsFor,
} from "../../contract.ts";
import {
  at,
  day,
  declared,
  entity,
  fields,
  firePass,
  looked,
  norm,
  payment,
  value,
  world,
  wrote,
  ZONE,
} from "./support.ts";

/** A duty to pay $1,000 by the day given, held from the instant given, in a team in which "$90,000" is found in no words
 *  cited for it and of every other amount that can't be told. */
async function owing(s: DurableObjectState, now: string, dueOn: string) {
  const w = await world(s, {
    before: (_obligations, { money }) =>
      void value(
        registerFigureReader(money, async (_ctx, _passage, { figure }) => ({
          amount: "value" in figure && figure.value === "90000" ? false : null,
          period: null,
        })),
      ),
  });
  at(w, now);
  const [clerk, vendor] = [await entity(w), await entity(w, "institution", "Harbour Waste Co.")];
  const performance = { act: "pay the hauler", moneyFacts: [await payment(w, clerk, vendor)], reaches: [] };
  const due = { basis: "window", date: day(dueOn) };
  const obligation = await declared(w, fields(clerk, await norm(w), { performance, due }));
  const read = async (asOf: string) => {
    const asked = { obligation, asOf, from: "2026-01-01", to: "2026-12-31" };
    const [one = assert.fail("it has no occurrence")] = (await looked(w, occurrencesOf, asked)).occurrences;
    return one;
  };
  return {
    ...{ w, obligation, performance, read },
    paid: (figure: string, on: string, restricted = false, source?: { readonly fact: MoneyFactId }) =>
      payment(w, clerk, vendor, figure, [], restricted, { period: day(on), fiscal: null }, source),
    /** Matches it to these at the instant, and answers what it then is, and why. */
    matched: async (instant: string, ...facts: readonly MoneyFactId[]) => {
      at(w, instant);
      const match = { event: null, exception: null, payment: facts, reason: "The ledger says so." };
      await wrote(w, matchOccurrence, { obligation, occurrence: (await read(instant)).key, ...match });
      const { state, reason } = await read(instant);
      return [state, reason];
    },
  };
}
const UNFOUND = ["undetermined", "paid_amount_not_found"];

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a payment whose amount its passage doesn't have leaves a duty pending until it is due, and undetermined after":
    async (s) => {
      const [before, after] = ["2026-02-17T16:00:00Z", "2026-03-20T16:00:00Z"];
      const { w, paid, matched, read } = await owing(s, before, "2026-02-20");
      const unfound = await paid("$90,000", "2026-02-16");
      assert.deepEqual(await matched(before, unfound), ["pending", null]);
      assert.deepEqual((await read(before)).match?.payment, [unfound]);

      at(w, after);
      const { state, reason, met } = await read(after);
      assert.deepEqual([state, reason, met], [...UNFOUND, null]);
      const overdue = async () => {
        const asked = { obligation: null, after: null, limit: 10 };
        return value(await overdueNow(w.obligations, w.ctx.ann, asked)).items.length;
      };
      assert.equal(await overdue(), 0);

      const found = await paid("$1,000.00", "2026-02-16");
      assert.deepEqual(await matched(after, found, unfound), UNFOUND, "one of two");
      const readFrom = await paid("$1,000.00", "2026-02-16", false, { fact: unfound });
      assert.deepEqual(await matched(after, readFrom), UNFOUND, "the figure that it was read from");
      assert.deepEqual(await matched(after, found), ["met", null], "of this one it can't be told");
      // Money still to come was paid by nobody's word.
      assert.deepEqual(await matched(after, await paid("$90,000", "2026-04-10")), ["overdue", null]);
      assert.equal(await overdue(), 1);
    },

  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a calculation that meets the duty in time does so beside such a payment, and one of a later day calls nobody late":
    async (s) => {
      const now = "2026-02-10T16:00:00Z";
      const { w, paid, matched, read } = await owing(s, now, "2026-02-05");
      const measured = (on: string): MeasuredEvidence => ({
        calculation: "CALC-2026-0001" as Id<string>,
        when: { value: on, precision: "day", zone: ZONE },
        grade: { scale: "capture", letter: "B" },
        current: true,
        meets: true,
      });
      const { key } = await read(now);
      w.fakes.evidence = new Map([[key, [measured("2026-02-06")]]]);
      assert.deepEqual(await matched(now, await paid("$90,000", "2026-02-03")), UNFOUND);
      w.fakes.evidence = new Map([[key, [measured("2026-02-04")]]]);
      const { state, reason } = await read(now);
      assert.deepEqual([state, reason], ["met", null]);
    },

  // canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
  "a duty that states no amount any more is met by the day of such a payment": async (s) => {
    const now = "2026-03-20T16:00:00Z";
    const { w, obligation, performance, paid, matched, read } = await owing(s, now, "2026-02-20");
    assert.deepEqual(await matched(now, await paid("$90,000", "2026-02-16")), UNFOUND);
    const changes = { performance: { ...performance, moneyFacts: [] } };
    await wrote(w, reviseObligation, { obligation, changes, reason: "It says only by when to pay." });
    const { state, reason } = await read(now);
    assert.deepEqual([state, reason], ["met", null]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "whoever doesn't see the payment is told that the duty is overdue, and whoever does that it can't be told": async (
    s,
  ) => {
    const [tenth, sixteenth] = ["2026-02-10T16:00:00Z", "2026-02-16T16:00:00Z"];
    const { w, obligation, paid, matched } = await owing(s, tenth, "2026-02-15");
    assert.deepEqual(await matched(tenth, await paid("$90,000", "2026-02-05", true)), ["pending", null]);
    await firePass(w);
    at(w, sixteenth);
    await firePass(w);
    const told = async (ctx = w.ctx.ann) => {
      const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 20 };
      return value(await transitionsFor(w.obligations, ctx, asked)).items.map(
        ({ state, cause }) => `${state} ${cause}`,
      );
    };
    assert.deepEqual(await told(), ["pending first_derived", "undetermined due_passed"]);
    assert.deepEqual(await told(w.ctx.bo), ["pending first_derived", "overdue due_passed"]);
  },
});
