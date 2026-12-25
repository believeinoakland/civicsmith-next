// The period that holds a date, one named by its two days, and how two periods stand to each other.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { CivilPeriodQuery } from "../contract.ts";
import { civilPeriod, comparePeriods, day, edtf, first, HFX, LA, minute, namedPeriod, port } from "./support.ts";

type Unit = CivilPeriodQuery["unit"];
const beginning = (weekday: string) => {
  const j = port();
  j.view.week_start.day = weekday;
  return j;
};
const days = (date: CivilPeriodQuery["date"], unit: Unit, jurisdiction = port()) => {
  const p = civilPeriod({ date, unit, jurisdiction });
  assert.equal(p.unit, unit);
  assert.ok(p.trace.runtime);
  return `${p.start}/${p.end}`;
};

// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
test("a day, week, month, quarter or year holds a date by its first and last local day, in a leap year and across a year's end", () => {
  assert.equal(days("2024-02-29", "day"), "2024-02-29/2024-02-29");
  assert.equal(days("2024-02-29", "week"), "2024-02-26/2024-03-03");
  assert.equal(days("2024-02-10", "month"), "2024-02-01/2024-02-29");
  assert.equal(days("2023-02-10", "month"), "2023-02-01/2023-02-28");
  assert.equal(days("2024-02-29", "quarter"), "2024-01-01/2024-03-31");
  assert.equal(days("2024-02-29", "year"), "2024-01-01/2024-12-31");
  assert.equal(days("2026-12-31", "week"), "2026-12-28/2027-01-03");
  assert.equal(days("2027-01-01", "week"), "2026-12-28/2027-01-03");
  assert.equal(days("2026-12-31", "month"), "2026-12-01/2026-12-31");
  assert.equal(days("2026-12-31", "quarter"), "2026-10-01/2026-12-31");
  assert.equal(days("2027-01-01", "quarter"), "2027-01-01/2027-03-31");
  assert.equal(days("2027-01-01", "year"), "2027-01-01/2027-12-31");
  assert.equal(days(minute("2026-12-31T23:59", LA), "year"), "2026-01-01/2026-12-31", "the day of the date's own zone");
  assert.equal(days("2027-01-01T07:59:00Z", "year"), "2027-01-01/2027-12-31");
  assert.equal(days(edtf("2026-03", LA), "quarter"), "2026-01-01/2026-03-31", "a month within one quarter");

  const two = civilPeriod({ date: edtf("2026-12/2027-01", LA), unit: "month" });
  assert.equal(two.code, "not_settled");
  assert.deepEqual(two.why, {
    code: "spans_periods",
    fills: { value: "2026-12/2027-01", unit: "month", start: "2026-12-01", start_2: "2027-01-01" },
  });
  assert.deepEqual(two.candidates, [
    { unit: "month", start: "2026-12-01", end: "2026-12-31" },
    { unit: "month", start: "2027-01-01", end: "2027-01-31" },
  ]);
  assert.equal(civilPeriod({ date: edtf("2026-03/..", LA), unit: "year" }).why.code, "date_open_end");
  assert.equal(civilPeriod({ date: "2026-02-30", unit: "month" }).refused, "date_invalid");
});

// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
test("a week begins on the day the jurisdiction's fact says, named in the trace, and is undetermined where the fact is withheld or not held", () => {
  // Sunday, 1 March 2026.
  assert.equal(days("2026-03-01", "week", beginning("mon")), "2026-02-23/2026-03-01");
  assert.equal(days("2026-03-01", "week", beginning("sun")), "2026-03-01/2026-03-07");
  const { trace } = civilPeriod({ date: "2026-03-01", unit: "week", jurisdiction: port() });
  assert.deepEqual(trace.weekStart, {
    day: "mon",
    citation: port().view.week_start.citation,
    status: "researched",
    basis: "TEST",
  });

  const several = civilPeriod({ date: edtf("2026-03", LA), unit: "week", jurisdiction: port() });
  assert.equal(several.candidates.length, 2);
  assert.deepEqual(several.trace, trace, "the candidates are counted on the same fact");

  const held = first();
  delete held.view.week_start;
  assert.ok(held.view.weekend, "a weekend is held, and says nothing of it");
  const absent = civilPeriod({ date: "2026-03-01", unit: "week", jurisdiction: held });
  assert.deepEqual([absent.code, absent.why], ["fact_absent", { code: "week_start_absent", fills: {} }]);
  held.conflicts = [{ code: "week_start", at: "week_start", values: [] }];
  const withheld = civilPeriod({ date: "2026-03-01", unit: "week", jurisdiction: held });
  assert.deepEqual(
    [withheld.code, withheld.why],
    ["fact_withheld", { code: "week_start_withheld", fills: { at: "week_start" } }],
  );
});

// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
test("a period is named by its first and last day, and refused where the last is before the first or a day is not real", () => {
  const cycle = { unit: "named", start: "2023-01-01", end: "2026-12-31" };
  assert.deepEqual(namedPeriod("2023-01-01", "2026-12-31"), cycle);
  assert.equal(namedPeriod("2026-01-01", "2026-01-01").end, "2026-01-01");
  assert.equal(namedPeriod("2026-01-02", "2026-01-01").refused, "range_inverted");
  assert.deepEqual(namedPeriod("2026-01-01", "2026-02-30"), { refused: "date_invalid", value: "2026-02-30" });
});

// canon:25jh66 — Comparison is three-valued: before, after or undetermined
// canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
test("one period lies within another, is the same, or overlaps it without being the same, by whole days however each is stated", () => {
  const says = (a: Parameters<typeof comparePeriods>[0], b: Parameters<typeof comparePeriods>[1]) => {
    const r = comparePeriods(a, b);
    return [r.within, r.same, r.overlapping];
  };
  const year = { start: "2026-01-01", end: "2026-12-31" };
  const march = { start: "2026-03-01", end: "2026-03-31" };
  assert.deepEqual(says(march, year), ["yes", "no", "yes"]);
  assert.deepEqual(says(year, march), ["no", "no", "yes"]);
  assert.deepEqual(says(year, namedPeriod("2026-01-01", "2026-12-31")), ["yes", "yes", "no"]);
  assert.deepEqual(says({ start: "2026-02-23", end: "2026-03-01" }, march), ["no", "no", "yes"], "it crosses the edge");
  assert.deepEqual(says({ start: "2026-02-01", end: "2026-02-28" }, march), ["no", "no", "no"], "side by side");
  assert.deepEqual(says(edtf("2026-03", LA), march), ["yes", "yes", "no"], "read in the other's zone");
  assert.deepEqual(says(edtf("2026-03-01/2026-03-31", LA), edtf("2026-03", LA)), ["yes", "yes", "no"]);
  assert.deepEqual(says("2026-03-31", march), ["yes", "no", "yes"]);
  assert.deepEqual(says(minute("2026-03-31T23:30", LA), march), ["yes", "no", "yes"]);
  assert.deepEqual(says(day("2026-03-31", HFX), day("2026-03-31", LA)), ["no", "no", "yes"], "two zones' days");
  assert.equal(comparePeriods(march, { start: "2026-03-02", end: "2026-03-01" }).refused, "range_inverted");
  assert.equal(comparePeriods(march, day("2026-03-02", "X/Y")).refused, "zone_invalid");
});

// canon:84kats — An imprecise date is held as a band, graded, and never guessed
test("a period whose days aren't known exactly is compared only as far as every reading agrees, and else undetermined with why", () => {
  const says = (a: Parameters<typeof comparePeriods>[0], b: Parameters<typeof comparePeriods>[1]) => {
    const r = comparePeriods(a, b);
    return [r.within, r.same, r.overlapping].map((x) => (typeof x === "string" ? x : x.why.code));
  };
  const imprecise = "period_imprecise";
  const year = { start: "2026-01-01", end: "2026-12-31" };
  const march = { start: "2026-03-01", end: "2026-03-31" };
  assert.deepEqual(says(edtf("2026-03~", LA), year), ["yes", "no", "yes"]);
  assert.deepEqual(says(edtf("2026-03~", LA), march), ["yes", imprecise, imprecise]);
  assert.deepEqual(says(march, edtf("2026-XX", LA)), [imprecise, imprecise, imprecise]);
  assert.deepEqual(says(year, edtf("2026-22", LA)), ["no", "no", "yes"], "a summer is shorter than its year");
  assert.deepEqual(says(edtf("2026-22", LA), march), ["no", "no", "no"]);
  assert.deepEqual(says(edtf("2026-01-01/..", LA), year), ["end_open", "end_open", "end_open"]);
  assert.deepEqual(says(edtf("2026-01-01/", LA), { start: "2025-01-01", end: "2025-12-31" }), ["no", "no", "no"]);
  assert.deepEqual(says(march, edtf("/2026-12-31", LA)), ["start_unknown", "no", "start_unknown"]);
  // Each end of an interval is known, or not, by itself.
  const later = { start: "2026-02-01", end: "2026-12-31" };
  assert.deepEqual(says(edtf("2026-01-01/2026-03~", LA), later), ["no", "no", "yes"], "it begins on 1 January");
  assert.deepEqual(says(edtf("2026-01~/2026-12~", LA), march), ["no", "no", "yes"], "it holds March whole");
  // An end falls only between two days.
  assert.deepEqual(says(edtf("2026-03-01?", LA), "2026-03-01"), ["yes", "yes", "no"], "one day within its bounds");
  assert.deepEqual(
    says(edtf("2026-03~", LA), edtf("2026-03~", HFX))[1],
    "no",
    "days of two zones never begin together",
  );
  assert.deepEqual(says(edtf("2026-03-01T10:00:00", LA), "2026-03-01"), ["yes", "no", "yes"], "a second in its day");
  assert.deepEqual(says(minute("2026-11-01T01:30", LA), "2026-11-01T09:00:00Z"), ["no", "no", "no"], "between the two");
  assert.deepEqual(comparePeriods(edtf("2026-03?", LA), edtf("2026-03/..", LA)).same, {
    undetermined: true,
    code: "not_settled",
    why: { code: imprecise, fills: { value: "2026-03?" } },
    also: [{ code: "end_open", fills: { value: "2026-03/.." } }],
  });
});
