// What is told of money that a member hasn't settled: two figures that nobody said are one, an amount committed on a
// contract that goes with no award of it, and the two sums that a check set side by side.
import assert from "node:assert/strict";
import { sayWhetherSame, withdrawFact } from "@civicsmith/substrate-money";
import { holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { contractChecks, reconcile, stateCheckParameter } from "../../contract.ts";
import {
  act,
  dated,
  day,
  document,
  entity,
  event,
  fact,
  looked,
  onPage,
  refusedWith,
  relate,
  said,
  valueOf,
  type World,
  world,
  wrote,
} from "./support.ts";

const committed = { kind: "expenditure", phase: "actual", stage: "encumbered" };
const adopted = { kind: "expenditure", phase: "adopted", stage: null };
const paid = { kind: "expenditure", phase: "actual", stage: "paid" };

/** A contract's checks, by their names. */
async function checksOf(w: World, contract: string, ctx = w.ctx.ann) {
  const all = await looked(w, contractChecks, { contract, chosen: null }, ctx);
  return new Map(all.map((one) => [one.check, one] as const));
}

/** Of committed against paid: why it is undetermined, or how paid stands to committed; and what goes with no award. */
async function paidAgainst(w: World, contract: string, ctx = w.ctx.ann) {
  const check = (await checksOf(w, contract, ctx)).get("committed_against_paid");
  if (check === undefined) return null;
  const came =
    "undetermined" in check ? check.undetermined : check.noticed === null ? "nothing" : check.compared.relation;
  return [came, "untied" in check ? check.untied : "none"];
}

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "a price committed and the same price adopted are not said to be two until a member says so, nor can they be one":
    async (s) => {
      const w = await world(s);
      const price = await fact(w, document(w), { ...committed, figure: "£72,000.00", period: day("2026-09-01") });
      const vote = await fact(w, document(w), { ...adopted, figure: "£72,000", period: day("2026-09-14") });
      const read = await looked(w, reconcile, { a: price, b: vote });
      assert.deepEqual(read.related, { figure: "undetermined", why: "told_apart" });
      assert.deepEqual(read.consistent === false ? read.differs.map(({ dimension }) => dimension) : null, [
        "period",
        "phase",
        "stage",
      ]);
      const same = { facts: [price, vote], same: true, reason: "Both name the crane." };
      refusedWith(await act(w, sayWhetherSame, same), "not_one_figure");
      await said(w, false, [price, vote]);
      assert.deepEqual((await looked(w, reconcile, { a: price, b: vote })).related, { figure: "two" });
    },

  // canon:2hwcny — Two amounts that two documents seem to state of one payment aren't added until a member says whether it is one or two
  "two like rows of one document are told apart by it, and a member may say that they are one; of a withdrawn one nothing was said":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const [first, second] = [await fact(w, doc), await fact(w, doc)];
      const related = async (a: string, b: string) => (await looked(w, reconcile, { a, b })).related;
      assert.deepEqual(await related(first, second), { figure: "undetermined", why: "told_apart" });
      const elsewhere = await fact(w, document(w));
      assert.deepEqual(await related(first, elsewhere), { figure: "undetermined", why: "one_or_two_unsaid" });
      await said(w, true, [first, second]);
      assert.deepEqual(await related(first, second), { figure: "one", earlier: "undetermined" });
      await wrote(w, withdrawFact, { fact: elsewhere, reason: "entered twice" });
      assert.deepEqual(await related(first, elsewhere), { figure: "undetermined", why: "one_or_two_unsaid" });
    },

  // canon:g2kmmr — What was committed on a contract is the encumbered actual money facts concerning its award, and its change orders
  // canon:183v1s — Committed against paid states what was found and at what level, and concludes nothing
  "an amount committed on a contract and tied to no award is named beside the check, alone and beside one that counts, until it is said to be that one":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const contract = await entity(w, "contract", "Contract No. 2026-14");
      await fact(w, doc, { ...paid, figure: "$81,500.00", concerns: [contract] });
      assert.deepEqual(await paidAgainst(w, contract), ["no_committed_held", "none"]);
      const loose = await fact(w, doc, { ...committed, figure: "$72,000", concerns: [contract] });
      assert.deepEqual(await paidAgainst(w, contract), ["no_committed_held", [loose]]);
      const award = await event(w, "award", "2026-01-20", [contract]);
      const order = await event(w, "other", "2026-04-02", [contract]);
      await relate(w, order.id, award.id, "amends");
      const tied = await fact(w, doc, { ...committed, figure: "$72,000", concerns: [award.id, contract] });
      const second = await fact(w, doc, { ...committed, figure: "$1,000", concerns: [contract] });
      await fact(w, doc, { ...committed, figure: "$500", concerns: [order.id, contract] });
      assert.deepEqual(await paidAgainst(w, contract), ["higher", [loose, second].sort()]);
      const check = (await checksOf(w, contract)).get("committed_against_paid");
      assert.ok(check !== undefined && "noticed" in check && check.noticed !== null);
      assert.deepEqual([valueOf(check.compared.first), valueOf(check.compared.against)], ["81500.00", "72500"]);
      await said(w, true, [loose, tied]);
      assert.deepEqual(await paidAgainst(w, contract), ["higher", [second]]);
      const others = [...(await checksOf(w, contract)).values()].filter((one) => "untied" in one);
      assert.deepEqual(
        others.map((one) => one.check),
        ["committed_against_paid"],
      );
    },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an amount tied to no award that the call may not see is not told of and withholds nothing; one whose award it may not see reads as any other":
    async (s) => {
      const w = await world(s);
      const [open, hidden] = [document(w), document(w, true)];
      const contract = await entity(w, "contract", "Contract No. 2026-14");
      await fact(w, open, { ...paid, figure: "$100", concerns: [contract] });
      const before = (await checksOf(w, contract, w.ctx.bo)).get("committed_against_paid");
      const loose = await fact(w, open, {
        ...committed,
        figure: "$72,000",
        concerns: [contract],
        source: { passage: onPage(hidden) },
      });
      assert.deepEqual(await paidAgainst(w, contract), ["no_committed_held", [loose]]);
      assert.deepEqual((await checksOf(w, contract, w.ctx.bo)).get("committed_against_paid"), before);
      const award = await wrote(w, holdEvent, {
        kind: "award",
        status: "scheduled",
        attestation: { datedFact: await dated(w, hidden, "2026-01-20"), passage: null },
        where: null,
        concerns: [contract],
        within: null,
      });
      const tied = await fact(w, open, { ...committed, figure: "$90", concerns: [award.id, contract] });
      assert.deepEqual(await paidAgainst(w, contract), ["higher", [loose]]);
      assert.deepEqual(await paidAgainst(w, contract, w.ctx.bo), ["no_committed_held", [tied]]);
    },

  // canon:183v1s — Committed against paid states what was found and at what level, and concludes nothing
  "what is noticed says the two sums and which is higher: a signed amount under its award, and changes over their share of it":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const contract = await entity(w, "contract", "Paving contract");
      const award = await event(w, "award", "2026-01-20", [contract]);
      const order = await event(w, "other", "2026-04-02", [contract]);
      await relate(w, order.id, award.id, "amends");
      await fact(w, doc, { ...committed, figure: "$2,000", concerns: [award.id] });
      await fact(w, doc, { ...committed, figure: "$600", concerns: [order.id] });
      await fact(w, doc, { ...adopted, figure: "$2,100", concerns: [award.id] });
      await wrote(w, stateCheckParameter, {
        check: "change_orders_against_award",
        name: "share",
        value: "20%",
        cites: { memberWord: "The charter's limit." },
        contract,
      });
      const checks = await checksOf(w, contract);
      const compared = (name: "signed_against_award" | "change_orders_against_award") => {
        const check = checks.get(name);
        assert.ok(check !== undefined && "noticed" in check && check.noticed !== null);
        const { first, against, relation } = check.compared;
        return [Number(valueOf(first)), relation, Number(valueOf(against))];
      };
      assert.deepEqual(compared("signed_against_award"), [2000, "lower", 2100]);
      assert.deepEqual(compared("change_orders_against_award"), [600, "higher", 400]);
    },
});
