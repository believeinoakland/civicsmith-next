// Whether facts may be summed, and reconciling two readings.
import assert from "node:assert/strict";
import { setTeamFiscalYear } from "@civicsmith/kernel-instance";
import { casesObject } from "@civicsmith/workers-test/cases";
import { readFact, reconcile, summable, withdrawFact } from "../../contract.ts";
import {
  act,
  day,
  document,
  entity,
  fact,
  looked,
  party,
  refusedWith,
  value,
  valueOf,
  world,
  wrote,
  ZONE,
} from "./support.ts";

export const Cases = casesObject({
  // canon:hjgryg — A total is given only within one kind, phase or stage, basis, currency and period
  // canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
  // canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
  // canon:rja616 — Transfers between funds are flagged when amounts are summed across a whole city
  "facts are summable only within one kind, phase or stage, basis, currency and period, naming each axis that differs":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const general = await entity(w, "fund", "General Fund");
      const water = await entity(w, "fund", "Water Fund");
      const a = await fact(w, doc);
      const b = await fact(w, doc, { figure: "$5.00" });
      const transfer = await fact(w, doc, {
        kind: "transfer",
        payer: party(general, { fund: general }),
        payee: party(water, { fund: water }),
      });
      assert.deepEqual(await looked(w, summable, { facts: [a, b] }), { summable: true, transfersBetweenFunds: [] });
      assert.deepEqual(await looked(w, summable, { facts: [a, transfer] }), {
        summable: false,
        differs: [{ axis: "kind", values: ["payment", "transfer"] }],
      });
      const t2 = await fact(w, doc, {
        kind: "transfer",
        payer: party(general, { fund: general }),
        payee: party(water, { fund: water }),
      });
      assert.deepEqual(await looked(w, summable, { facts: [transfer, t2] }), {
        summable: true,
        transfersBetweenFunds: [transfer, t2],
      });
      const year = await fact(w, doc, {
        period: { period: { value: "2026-03", precision: "edtf", zone: ZONE }, fiscal: null },
      });
      const euro = await fact(w, doc, { figure: "€5", basis: "accrual" });
      assert.deepEqual(await looked(w, summable, { facts: [a, year, euro] }), {
        summable: false,
        differs: [
          { axis: "basis", values: ["cash", "accrual"] },
          { axis: "currency", values: ["USD", "EUR"] },
          { axis: "period", values: ["2026-03-01", "2026-03"] },
        ],
      });
      refusedWith(await act(w, summable, { facts: Array.from({ length: 501 }, () => a) }), "facts_over");
      refusedWith(await act(w, summable, { facts: [] }), "arguments_malformed");
      refusedWith(await act(w, summable, { facts: [a, "MNY-2026-9999"] }), "fact_unknown");
      await wrote(w, withdrawFact, { fact: b, reason: "a duplicate" });
      refusedWith(await act(w, summable, { facts: [a, b] }), "fact_withdrawn");
    },

  // canon:hjgryg — A total is given only within one kind, phase or stage, basis, currency and period
  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a fact whose period is undetermined is never summed or reconciled by a guess, until its year is stated": async (
    s,
  ) => {
    const port = { role: "Port Clerk", body: "Port of Harbor", level: "county", elected: false, basis: "TEST" };
    const w = await world(s, {
      profile: (h) => ({
        ...h,
        counterparties: [...h.counterparties, port],
        fiscal_year: [...h.fiscal_year, { ...h.fiscal_year[0], body: "Port of Harbor", start: "10-01" }],
      }),
    });
    const doc = document(w);
    const label = { period: null, fiscal: { label: "FY2026", body: null } };
    const placed = await fact(w, doc);
    const one = await fact(w, doc, { period: label });
    const two = await fact(w, doc, { period: label });
    const transfer = await fact(w, doc, { kind: "transfer", period: label });
    assert.deepEqual(await looked(w, summable, { facts: [one, two] }), {
      summable: "undetermined",
      periodUndetermined: [one, two],
    });
    assert.deepEqual(await looked(w, summable, { facts: [placed, one] }), {
      summable: "undetermined",
      periodUndetermined: [one],
    });
    assert.deepEqual(await looked(w, summable, { facts: [one, transfer] }), {
      summable: false,
      differs: [{ axis: "kind", values: ["payment", "transfer"] }],
    });
    assert.deepEqual(await looked(w, reconcile, { a: one, b: two }), {
      consistent: "undetermined",
      periodUndetermined: [one, two],
    });
    assert.deepEqual(await looked(w, reconcile, { a: placed, b: one }), {
      consistent: "undetermined",
      periodUndetermined: [one],
    });
    value(await act(w, setTeamFiscalYear, { fiscalYear: { start: "01-01", namedBy: "start" } }, w.ctx.admin));
    assert.deepEqual(await looked(w, summable, { facts: [one, two] }), { summable: true, transfersBetweenFunds: [] });
    assert.deepEqual(await looked(w, summable, { facts: [placed, one] }), {
      summable: false,
      differs: [{ axis: "period", values: ["2026-03-01", "FY2026 (2026-01-01/2026-12-31)"] }],
    });
    assert.deepEqual(await looked(w, reconcile, { a: one, b: two }), { consistent: true });
  },

  // canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
  // canon:vg7kd8 — Amounts at different precision are not a contradiction
  // canon:n8e337 — Two readings that disagree are answered with why
  "two readings are consistent within the coarser one's precision; otherwise each dimension that differs is named":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const about = await fact(w, doc, { figure: "about $2 million" });
      const exact = await fact(w, doc, { figure: "$2,097,431" });
      assert.deepEqual(await looked(w, reconcile, { a: about, b: exact }), { consistent: true });
      const rounded = await fact(w, doc, { figure: "$2.1 million", basis: "accrual", period: day("2026-04-01") });
      const other = await fact(w, doc, { figure: "$2,500,000" });
      assert.deepEqual(await looked(w, reconcile, { a: rounded, b: other }), {
        consistent: false,
        differs: [
          { dimension: "basis", a: "accrual", b: "cash" },
          { dimension: "period", a: "2026-04-01", b: "2026-03-01" },
          { dimension: "rounding", a: "$2.1 million", b: "$2,500,000" },
        ],
      });
      refusedWith(await act(w, reconcile, { a: about, b: "MNY-2026-9999" }), "fact_unknown");
      const read = await looked(w, readFact, { fact: exact });
      assert.equal(valueOf(read.fact.figure), "2097431");
    },

  // canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
  "figures stated at the same precision that differ name the amount; rounding is named only across precisions": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const one = await fact(w, doc, { figure: "$2,000,000" });
    const two = await fact(w, doc, { figure: "$2,000,001" });
    assert.deepEqual(await looked(w, reconcile, { a: one, b: two }), {
      consistent: false,
      differs: [{ dimension: "amount", a: "$2,000,000", b: "$2,000,001" }],
    });
    const low = await fact(w, doc, { figure: "$2.1 million" });
    const high = await fact(w, doc, { figure: "$2.5 million" });
    assert.deepEqual(await looked(w, reconcile, { a: low, b: high }), {
      consistent: false,
      differs: [{ dimension: "amount", a: "$2.1 million", b: "$2.5 million" }],
    });
    const about = await fact(w, doc, { figure: "about $3 million" });
    assert.deepEqual(await looked(w, reconcile, { a: low, b: about }), {
      consistent: false,
      differs: [{ dimension: "rounding", a: "$2.1 million", b: "about $3 million" }],
    });
    assert.deepEqual(await looked(w, reconcile, { a: one, b: high }), {
      consistent: false,
      differs: [{ dimension: "rounding", a: "$2,000,000", b: "$2.5 million" }],
    });
  },

  // canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
  "an approximate figure against a rounded one, or a range against a single figure, differs by rounding even where their widths match":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const reconciled = async (a: string, b: string) =>
        looked(w, reconcile, { a: await fact(w, doc, { figure: a }), b: await fact(w, doc, { figure: b }) });
      assert.deepEqual(await reconciled("about $2 million", "$4 million"), {
        consistent: false,
        differs: [{ dimension: "rounding", a: "about $2 million", b: "$4 million" }],
      });
      assert.deepEqual(await reconciled("$1-2 million", "$5 million"), {
        consistent: false,
        differs: [{ dimension: "rounding", a: "$1-2 million", b: "$5 million" }],
      });
      assert.deepEqual(await reconciled("about $2 million", "about $4 million"), {
        consistent: false,
        differs: [{ dimension: "amount", a: "about $2 million", b: "about $4 million" }],
      });
    },

  // canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
  // canon:vg7kd8 — Amounts at different precision are not a contradiction
  // canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
  "an approximate reading is consistent only within half a unit of its last stated digit; phase, stage, kind, currency and parties are named":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const vendor = await entity(w, "institution", "Acme Paving");
      const about = await fact(w, doc, { figure: "about $2 million" });
      const five = await fact(w, doc, { figure: "$5" });
      assert.deepEqual(await looked(w, reconcile, { a: about, b: five }), {
        consistent: false,
        differs: [{ dimension: "rounding", a: "about $2 million", b: "$5" }],
      });
      const near = await fact(w, doc, { figure: "$2,400,000" });
      assert.deepEqual(await looked(w, reconcile, { a: about, b: near }), { consistent: true });
      const adopted = await fact(w, doc, { phase: "adopted", stage: null, kind: "expenditure", payee: party(vendor) });
      const euro = await fact(w, doc, { figure: "€1,000.00", stage: "encumbered" });
      assert.deepEqual(await looked(w, reconcile, { a: adopted, b: euro }), {
        consistent: false,
        differs: [
          { dimension: "kind", a: "expenditure", b: "payment" },
          { dimension: "phase", a: "adopted", b: "actual" },
          { dimension: "stage", a: "", b: "encumbered" },
          { dimension: "currency", a: "USD", b: "EUR" },
          { dimension: "parties", a: `not_stated > ${vendor}`, b: "not_stated > not_stated" },
        ],
      });
      const paid = await fact(w, doc);
      assert.deepEqual(await looked(w, summable, { facts: [paid, adopted] }), {
        summable: false,
        differs: [
          { axis: "kind", values: ["payment", "expenditure"] },
          { axis: "phase", values: ["actual", "adopted"] },
          { axis: "stage", values: ["paid", ""] },
        ],
      });
    },

  // canon:m6svhy — A money fact follows its source's visibility
  "a fact the call may not see is unknown to a sum and to a comparison": async (s) => {
    const w = await world(s);
    const [seen, unseen] = [await fact(w, document(w)), await fact(w, document(w, true))];
    refusedWith(await act(w, summable, { facts: [seen, unseen] }, w.ctx.bo), "fact_unknown");
    refusedWith(await act(w, reconcile, { a: seen, b: unseen }, w.ctx.bo), "fact_unknown");
  },
});
