// Who is told that a payment met a duty, where its figure was written from a table that a hidden project had first, and
// that somebody outside it could read only later, by a paper of their own.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { keySeen, matchOccurrence, occurrencesOf, overdueNoticed, standsOn, transitionsFor } from "../../contract.ts";
import {
  at,
  captured,
  declared,
  entity,
  expunged,
  fields,
  firePass,
  looked,
  norm,
  PROJECT_A,
  page,
  payment,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const TABLE = "c".repeat(64);
const HERS = "2026-01-01T00:00:00.000Z" as Instant;
const HIS = "2026-03-02T12:00:00.000Z" as Instant;

/** A duty to pay, and a payment read from a row of a table that whoever is in project A had from the first, and anybody
 *  else from noon on 2 March. */
async function town(s: DurableObjectState) {
  const w = await world(s);
  at(w, "2026-03-01T16:00:00Z");
  w.fakes.readSince.set(TABLE, ({ projects }) => (projects === "all" || projects.includes(PROJECT_A) ? HERS : HIS));
  const [clerk, vendor] = [await entity(w), await entity(w, "institution", "Harbour Waste Co.")];
  const n = await norm(w);
  const source = { tableRow: { table: TABLE, row: "1", binding: "b".repeat(64) } };
  const ledger = await payment(w, clerk, vendor, "$1,000.00", [], false, undefined, source);
  // The machine writes what it reads of a row, which takes a town whose suppliers have numbers.
  s.storage.sql.exec(`UPDATE "meaning__substrate_money__fact" SET machine = 1 WHERE id = ?`, ledger);
  const paid = (from: unknown) => payment(w, clerk, vendor, "$1,000.00", [], false, undefined, from);
  const term = await payment(w, clerk, vendor);
  const pay = { act: "pay", moneyFacts: [term], reaches: [] };
  const duty = await declared(w, fields(clerk, n, { performance: pay }));
  const changes = async (ctx: CallContext) => {
    const asked = { obligation: duty, occurrence: null, knownOn: null, after: null, limit: 50 };
    return value(await transitionsFor(w.obligations, ctx, asked)).items;
  };
  await firePass(w);
  const matches = async (payment: readonly string[], ctx: CallContext) => {
    const occurrence = (await changes(ctx))[0]?.occurrence;
    const call = { obligation: duty, occurrence, event: null, exception: null, payment, reason: "It did." };
    await wrote(w, matchOccurrence, call, ctx);
  };
  /** The states that a call is told the duty went through, and how often it is told that it was overdue. */
  const told = async (ctx: CallContext) => {
    const late = value(overdueNoticed(w.obligations, ctx, null, 500)).items;
    return [(await changes(ctx)).map((one) => one.state).join(" "), late.length];
  };
  return { w, duty, ledger, paid, matches, told };
}
const passes = async (w: World, when: string) => {
  at(w, when);
  await firePass(w);
};

export const Cases = casesObject({
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a payment matched before somebody could read its figure met nothing for them, until they match it themselves":
    async (s) => {
      const { w, ledger, matches, told } = await town(s);
      const { ann, bo } = w.ctx;
      await matches([ledger], ann);
      await passes(w, "2026-03-01T17:00:00Z");
      await passes(w, "2026-03-04T16:00:00Z");
      assert.deepEqual(
        [await told(ann), await told(bo)],
        [
          ["pending met", 0],
          ["pending overdue", 1],
        ],
      );

      at(w, "2026-03-04T17:00:00Z");
      await matches([ledger], bo);
      await passes(w, "2026-03-04T18:00:00Z");
      assert.deepEqual(
        [await told(ann), await told(bo)],
        [
          ["pending met", 0],
          ["pending overdue met", 1],
        ],
      );
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "that a payment met a duty takes, of whoever is told, that they could read its figures as it was matched": async (
    s,
  ) => {
    const { w, duty, ledger, matches } = await town(s);
    const { ann, bo, scheduler } = w.ctx;
    /** How the duty stands to a call, and who of Ann, Bo and the scheduler is in each key that whoever is told must be. */
    const behind = async (ctx: CallContext) => {
      const ask = { obligation: duty, asOf: "2026-03-04T18:00:00Z", from: null, to: null };
      const [occurrence = assert.fail("it is due")] = (await looked(w, occurrencesOf, ask, ctx)).occurrences;
      const days = { earliest: "2026-03-01", latest: "2026-03-01" };
      const keys = standsOn(w.obligations, ctx, { obligation: duty, days, occurrence }).on.filter((id) =>
        id.startsWith("{"),
      );
      return [occurrence.state, keys.map((key) => [ann, bo, scheduler].map((who) => keySeen(w.obligations, who, key)))];
    };
    await matches([ledger], ann);
    at(w, "2026-03-04T16:00:00Z");
    assert.deepEqual(
      [await behind(ann), await behind(bo)],
      [
        ["met", [[true, false, true]]],
        ["overdue", []],
      ],
    );

    await matches([ledger], bo);
    at(w, "2026-03-04T18:00:00Z");
    assert.deepEqual([await behind(ann), await behind(bo)], Array(2).fill(["met", [[true, true, true]]]));
  },

  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  "a payment matched in the very second in which its figure could first be read met the duty for whoever matched it":
    async (s) => {
      const { w, ledger, matches, told } = await town(s);
      at(w, HIS);
      await matches([ledger], w.ctx.bo);
      await passes(w, "2026-03-02T13:00:00Z");
      assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], Array(2).fill(["pending met", 0]));
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what went of a payment matched before somebody could read a figure of it isn't told to them": async (s) => {
    const { w, duty, ledger, paid, matches } = await town(s);
    const letter = captured(w);
    await matches([ledger, await paid({ passage: page(letter) })], w.ctx.ann);
    at(w, "2026-03-04T16:00:00Z");
    await expunged(w, letter, { ground: "unlawful_to_hold" });
    const gone = async (ctx: CallContext) => {
      const ask = { obligation: duty, asOf: "2026-03-04T16:00:00Z", from: null, to: null };
      const [one] = (await looked(w, occurrencesOf, ask, ctx)).occurrences;
      return one?.matchRemoved.map(({ document }): Id<string> => document);
    };
    assert.deepEqual([await gone(w.ctx.ann), await gone(w.ctx.bo)], [[letter], []]);
  },
});
