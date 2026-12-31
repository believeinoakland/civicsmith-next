// The fiscal year as a paper prints it: which labels name a year, which are refused and with what names, and what a cell
// of a table says that may as well be a month.
import assert from "node:assert/strict";
import { setTeamFiscalYear } from "@civicsmith/kernel-instance";
import { casesObject } from "@civicsmith/workers-test/cases";
import { readFact, recordFact, writeFactsFromTable } from "../../contract.ts";
import {
  act,
  document,
  entity,
  fact,
  factArgs,
  type HARBOR,
  hex,
  looked,
  supplier,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const labeled = (label: string) => ({ period: { period: null, fiscal: { label, body: null } } });

/** The town, whose year is named by the two that it lies in, and whose papers write it "Year 2026/27" too. */
const TWO_YEARS = (town: typeof HARBOR) => ({
  ...town,
  fiscal_year: town.fiscal_year.map((year) => ({ ...year, named_by: "start", label: "FY{start}-{end2}" })),
  vocabulary: {
    fiscal_year_forms: [{ pattern: { re: "\\bYear\\s+(\\d{4})/(\\d{2})\\b", flags: "i" }, basis: "TEST" }],
  },
});

/** The days a fact's label was placed at, or why it isn't. */
async function placedAt(w: World, id: string) {
  const { period } = (await looked(w, readFact, { fact: id })).fact;
  return period.period?.value ?? ("undetermined" in period ? period.undetermined.why : null);
}

/** What a label is taken for: its days, or the reason of its refusal with the names of the years there. */
async function read(w: World, label: string) {
  const answer = await act(w, recordFact, factArgs(document(w), labeled(label)));
  if (answer.ok) {
    const { fiscal } = (await looked(w, readFact, { fact: answer.value.written.fact })).fact.period;
    assert.equal(fiscal?.label, label, "the label stays as it is printed");
    return placedAt(w, answer.value.written.fact);
  }
  assert.equal(answer.code, "period_malformed");
  return (answer.facts ?? []).map((one) => one.code ?? one.value);
}

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
  "a year named by two years is the one that begins in the first, however it is printed; what may be another is refused with the names there":
    async (s) => {
      const w = await world(s, { profile: TWO_YEARS });
      for (const label of ["FY2026-27", "FY 2026/27", "fy2026-2027", "Year 2026/27", "2026/27", "2026-27"])
        assert.equal(await read(w, label), "2026-07-01/2027-06-30", label);
      // As a fiscal year that a member names it is no month.
      assert.equal(await read(w, "2011/12"), "2011-07-01/2012-06-30");
      const names = (...there: readonly string[]) => ["label_outside_year", there.join(", ")];
      assert.deepEqual(await read(w, "FY2027"), names("FY2026-27", "FY2027-28"));
      for (const label of ["2026/28", "Q1 FY2026", "First half 2026/27", "FY2026-28"])
        assert.deepEqual(await read(w, label), names("FY2025-26", "FY2026-27"), label);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a year named by one is read only where the place names its years so, and two years only where the year lies in both":
    async (s) => {
      const w = await world(s);
      for (const label of ["FY2026", "FY 2026", "2026", "FY2025-26", "2025/26"])
        assert.equal(await read(w, label), "2025-07-01/2026-06-30", label);
      assert.deepEqual(await read(w, "Budget 2026"), ["label_outside_year", "FY2026, FY2027"]);
      value(await act(w, setTeamFiscalYear, { fiscalYear: { start: "01-01", namedBy: "start" } }, w.ctx.admin));
      assert.deepEqual(await read(w, "2026/27"), ["label_outside_year", "FY2025, FY2026"]);
    },

  // canon:rwz6hm — A coarser figure is never turned into finer ones
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a cell that may as well be a month is no fiscal year, at once or once the place's year is known, though a member's label is":
    async (s) => {
      const w = await world(s, { profile: TWO_YEARS });
      const [table, binding] = [hex("a"), hex("b")];
      w.bindings.set(`${table}:${binding}`, { by: "ann", seenBy: "all" });
      await supplier(w, await entity(w, "body", "Town of Harbor"), "V-999");
      const parties = { payer: "V-999", payerSpace: "vendor", payee: "V-999", payeeSpace: "vendor" };
      const axes = { amount: "$5", kind: "payment", phase: "actual", stage: "paid", basis: "cash" };
      const cell = async (row: string, period: string) => {
        const rows = [{ row, fields: { ...axes, ...parties, period } }];
        const [answer] = await wrote(w, writeFactsFromTable, { table, binding, rows });
        assert.ok(answer !== undefined);
        return answer;
      };
      assert.deepEqual(await cell("2", "2011/12"), {
        row: "2",
        refused: "period_malformed",
        detail: "label_outside_year",
      });
      const year = await cell("3", "2026/27");
      assert.ok("written" in year);
      assert.equal(await placedAt(w, year.written), "2026-07-01/2027-06-30");
      w.reprofile(({ fiscal_year: _years, ...town }) => town);
      const month = await cell("4", "2011/12");
      assert.ok("written" in month);
      const typed = await fact(w, document(w), labeled("2011/12"));
      assert.deepEqual(
        [await placedAt(w, month.written), await placedAt(w, typed)],
        ["year_unstated", "year_unstated"],
      );
      w.reprofile(TWO_YEARS);
      assert.equal(await placedAt(w, month.written), "label_outside_year");
      assert.equal(await placedAt(w, typed), "2011-07-01/2012-06-30");
    },
});
