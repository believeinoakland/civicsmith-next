// Bounded recurrences and fiscal periods, in each profile's zone and on each profile's fiscal-year facts.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, get, type ProfileId } from "@civicsmith/found-jurisdictions";
import type { LevelGiven } from "../contract.ts";
import { day, edtf, expandRecurrence, first, fiscalPeriod, HFX, LA, minute, port } from "./support.ts";

const ex = (rrule: string, dtstart: string, zone: string, from: string, to: string) => {
  const r = expandRecurrence({ rrule, dtstart, zone, from, to });
  assert.ok(Array.isArray(r.instances), JSON.stringify(r));
  return r;
};
const values = (r: any) => r.instances.map((i: any) => i.value);

// canon:88e4xr — The engine takes a view of the jurisdiction and answers in local days, periods and validity
test("a weekly recurrence with an interval and weekdays keeps its wall time across daylight-saving changes in both profiles' zones", () => {
  for (const zone of [LA, HFX]) {
    const r = ex("FREQ=WEEKLY;INTERVAL=2;BYDAY=TU,TH", "2026-10-06T18:00", zone, "2026-10-01", "2026-11-30");
    assert.deepEqual(
      values(r),
      [
        "2026-10-06T18:00",
        "2026-10-08T18:00",
        "2026-10-20T18:00",
        "2026-10-22T18:00",
        "2026-11-03T18:00",
        "2026-11-05T18:00",
        "2026-11-17T18:00",
        "2026-11-19T18:00",
      ],
      zone,
    );
    assert.equal(r.truncated, false);
    assert.ok(r.instances.every((i: any) => i.precision === "minute" && i.zone === zone));
  }
  const la = ex("FREQ=WEEKLY;BYDAY=TU", "2026-10-27T18:00", LA, "2026-10-01", "2026-11-09");
  assert.deepEqual(
    la.instances.map((i: any) => i.instant),
    ["2026-10-28T01:00:00Z", "2026-11-04T02:00:00Z"],
    "the UTC instant moves; the wall time does not",
  );
  assert.deepEqual(values(ex("FREQ=WEEKLY", "2026-10-07T09:00", HFX, "2026-10-01", "2026-10-22")), [
    "2026-10-07T09:00",
    "2026-10-14T09:00",
    "2026-10-21T09:00",
  ]);
});

// canon:88e4xr — The engine takes a view of the jurisdiction and answers in local days, periods and validity
test("monthly and yearly recurrences honour ordinal weekdays, month days counted from either end and set positions; a skipped wall time moves past the gap", () => {
  assert.deepEqual(values(ex("FREQ=MONTHLY;BYDAY=1TU,3TU", "2026-01-06T18:00", LA, "2026-10-01", "2026-12-31")), [
    "2026-10-06T18:00",
    "2026-10-20T18:00",
    "2026-11-03T18:00",
    "2026-11-17T18:00",
    "2026-12-01T18:00",
    "2026-12-15T18:00",
  ]);
  assert.deepEqual(values(ex("FREQ=MONTHLY;BYDAY=-1FR", "2026-01-30T10:00", HFX, "2026-09-01", "2026-12-31")), [
    "2026-09-25T10:00",
    "2026-10-30T10:00",
    "2026-11-27T10:00",
    "2026-12-25T10:00",
  ]);
  assert.deepEqual(values(ex("FREQ=MONTHLY;BYMONTHDAY=15,-1", "2026-01-15T09:00", LA, "2026-01-01", "2026-03-31")), [
    "2026-01-15T09:00",
    "2026-01-31T09:00",
    "2026-02-15T09:00",
    "2026-02-28T09:00",
    "2026-03-15T09:00",
    "2026-03-31T09:00",
  ]);
  assert.deepEqual(
    values(ex("FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1", "2026-01-30T17:00", LA, "2026-01-01", "2026-06-01")),
    ["2026-01-30T17:00", "2026-02-27T17:00", "2026-03-31T17:00", "2026-04-30T17:00", "2026-05-29T17:00"],
  );
  assert.deepEqual(values(ex("FREQ=MONTHLY", "2026-01-31T09:00", LA, "2026-01-01", "2026-06-01")), [
    "2026-01-31T09:00",
    "2026-03-31T09:00",
    "2026-05-31T09:00",
  ]);
  assert.deepEqual(values(ex("FREQ=YEARLY", "2024-02-29T12:00", LA, "2024-01-01", "2025-12-31")), ["2024-02-29T12:00"]);
  assert.deepEqual(values(ex("FREQ=YEARLY;BYDAY=1MO", "2026-01-05T12:00", HFX, "2026-01-01", "2027-12-31")), [
    "2026-01-05T12:00",
    "2027-01-04T12:00",
  ]);
  const gap = ex("FREQ=WEEKLY;BYDAY=SU", "2026-03-01T02:30", LA, "2026-03-01", "2026-03-16");
  assert.deepEqual(values(gap), ["2026-03-01T02:30", "2026-03-08T03:30", "2026-03-15T02:30"]);
  assert.ok(gap.trace.notes.some((n: any) => n.code === "wall_time_shifted" && n.fills.day === "2026-03-08"));
});

// canon:88e4xr — The engine takes a view of the jurisdiction and answers in local days, periods and validity
test("the test profile's stated meeting schedules expand in its zone, ending at their UNTIL", () => {
  const t = port();
  const sb = t.view.recurrences.find((r: any) => r.body === "Port Ellery Selectboard");
  assert.deepEqual(values(ex(sb.rrule, sb.dtstart, t.view.time_zone.value, "2026-10-01", "2026-12-31")), [
    "2026-10-13T19:00",
    "2026-11-10T19:00",
    "2026-12-08T19:00",
  ]);
  const hd = t.view.recurrences.find((r: any) => r.body === "Port Ellery Harbour District");
  assert.deepEqual(values(ex(hd.rrule, hd.dtstart, t.view.time_zone.value, "2026-12-01", "2027-03-01")), [
    "2026-12-10T10:00",
    "2026-12-24T10:00",
  ]);
});

// canon:e8d7zz — A recurrence is expanded within bounds: at most 24 months or 500 instances
test("EXDATE and UNTIL are honoured, and an expansion stops at 24 months after its start or 500 instances, whichever comes first, saying so", () => {
  assert.deepEqual(
    values(ex("FREQ=WEEKLY;BYDAY=TU;EXDATE=20261013T180000", "2026-10-06T18:00", LA, "2026-10-01", "2026-10-31")),
    ["2026-10-06T18:00", "2026-10-20T18:00", "2026-10-27T18:00"],
  );
  assert.deepEqual(
    values(ex("RRULE:FREQ=WEEKLY;BYDAY=TU\nEXDATE:20261020", "2026-10-06T18:00", LA, "2026-10-01", "2026-10-31")),
    ["2026-10-06T18:00", "2026-10-13T18:00", "2026-10-27T18:00"],
  );
  assert.deepEqual(
    values(ex("FREQ=WEEKLY;BYDAY=TU;UNTIL=20261020T235959Z", "2026-10-06T18:00", LA, "2026-10-01", "2026-12-31")),
    ["2026-10-06T18:00", "2026-10-13T18:00"],
  );
  assert.deepEqual(
    values(ex("FREQ=WEEKLY;BYDAY=TU;UNTIL=20261020", "2026-10-06T18:00", LA, "2026-10-01", "2026-12-31")),
    ["2026-10-06T18:00", "2026-10-13T18:00", "2026-10-20T18:00"],
  );
  const long = ex("FREQ=MONTHLY;BYMONTHDAY=1", "2020-01-01T09:00", LA, "2026-10-01", "2035-01-01");
  assert.equal(long.truncated, true);
  assert.equal(long.instances.length, 24);
  assert.equal(long.instances[0].value, "2026-10-01T09:00");
  assert.equal(long.instances.at(-1).value, "2028-09-01T09:00");
  assert.ok(long.trace.notes.some((n: any) => n.code === "stopped_at_months"));
  const daily = ex("FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR,SA,SU", "2026-01-01T09:00", HFX, "2026-01-01", "2027-12-31");
  assert.equal(daily.instances.length, 500);
  assert.equal(daily.truncated, true);
  assert.ok(daily.trace.notes.some((n: any) => n.code === "stopped_at_instances"));
  assert.equal(ex("FREQ=MONTHLY;BYMONTHDAY=1", "2026-01-01T09:00", LA, "2026-01-01", "2026-12-31").truncated, false);
  assert.equal(typeof long.trace.runtime.tz, "string");
});

// canon:88e4xr — The engine takes a view of the jurisdiction and answers in local days, periods and validity
test("any recurrence part outside the subset is refused naming it, a malformed rule is refused as invalid, and an unknown zone is refused", () => {
  for (const [rule, part] of [
    ["FREQ=DAILY", "FREQ=DAILY"],
    ["FREQ=HOURLY", "FREQ=HOURLY"],
    ["FREQ=WEEKLY;COUNT=5", "COUNT"],
    ["FREQ=YEARLY;BYMONTH=3", "BYMONTH"],
    ["FREQ=WEEKLY;BYHOUR=9", "BYHOUR"],
    ["FREQ=WEEKLY;WKST=SU", "WKST"],
    ["FREQ=MONTHLY;BYYEARDAY=1", "BYYEARDAY"],
    ["FREQ=MONTHLY;BYWEEKNO=1", "BYWEEKNO"],
    ["FREQ=WEEKLY;BYMINUTE=0", "BYMINUTE"],
    ["FREQ=WEEKLY;BYSECOND=0", "BYSECOND"],
    ["FREQ=WEEKLY;RDATE=20261001", "RDATE"],
  ] as [string, string][]) {
    const r = expandRecurrence({
      rrule: rule,
      dtstart: "2026-10-06T18:00",
      zone: LA,
      from: "2026-10-01",
      to: "2026-12-31",
    });
    assert.equal(r.refused, "rrule_unsupported", rule);
    assert.equal(r.part, part, rule);
  }
  for (const rule of [
    "",
    "BYDAY=TU",
    "FREQ=WEEKLY;INTERVAL=0",
    "FREQ=WEEKLY;BYDAY=XX",
    "FREQ=WEEKLY;BYDAY=1TU",
    "FREQ=MONTHLY;BYMONTHDAY=0",
    "FREQ=WEEKLY;UNTIL=2026",
    "FREQ=WEEKLY;FREQ=WEEKLY",
    "FREQ=WEEKLY;BYSETPOS=0",
    "FREQ",
  ])
    assert.equal(
      expandRecurrence({ rrule: rule, dtstart: "2026-10-06T18:00", zone: LA, from: "2026-10-01", to: "2026-12-31" })
        .refused,
      "date_invalid",
      rule,
    );
  assert.equal(
    expandRecurrence({
      rrule: "FREQ=WEEKLY",
      dtstart: "2026-10-06T18:00",
      zone: "Moon/Base",
      from: "2026-10-01",
      to: "2026-12-31",
    }).refused,
    "zone_invalid",
  );
  const open = expandRecurrence({
    rrule: "FREQ=WEEKLY",
    dtstart: "2026-10-06T18:00",
    zone: LA,
    from: "2026-10-01",
    to: edtf("2026-12-01/..", LA),
  });
  assert.deepEqual([open.code, open.why], ["not_settled", { code: "window_open_end", fills: {} }]);
});

// A fiscal period's label and days, its trace checked apart.
function period(q: Parameters<typeof fiscalPeriod>[0]) {
  const { trace, ...p } = fiscalPeriod(q);
  if (trace) assert.ok(trace.runtime, "a fiscal period carries the runtime's versions");
  return p;
}

// canon:8x80j0 — Fiscal period
test("the fiscal period holding a date follows the body's fiscal year with its start and end days; none held, or a band across two, is undetermined", () => {
  const v = first();
  const t = port();
  delete v.view.fiscal_year;
  const none1 = fiscalPeriod({ date: day("2026-10-05", LA), body: "Oakland City Council", jurisdiction: v });
  assert.equal(none1.undetermined, true);
  assert.deepEqual(none1.why, { code: "fiscal_year_absent", fills: { body: "Oakland City Council" } });
  const SB = "Port Ellery Selectboard";
  const HD = "Port Ellery Harbour District";
  const sb = fiscalPeriod({ date: day("2026-03-31", HFX), body: SB, jurisdiction: t }).trace;
  assert.deepEqual(
    [sb.body, sb.start, sb.namedBy],
    ["*", "04-01", "start"],
    "the fiscal-year fact read, every body's, is traced",
  );
  assert.deepEqual(period({ date: day("2026-03-31", HFX), body: SB, jurisdiction: t }), {
    label: "FY2025-26",
    start: "2025-04-01",
    end: "2026-03-31",
  });
  assert.deepEqual(period({ date: day("2026-04-01", HFX), body: SB, jurisdiction: t }), {
    label: "FY2026-27",
    start: "2026-04-01",
    end: "2027-03-31",
  });
  assert.deepEqual(period({ date: "2026-04-01", body: "any body", jurisdiction: t }), {
    label: "FY2026-27",
    start: "2026-04-01",
    end: "2027-03-31",
  });
  assert.deepEqual(period({ date: day("2026-10-05", HFX), body: HD, jurisdiction: t }), {
    label: "HD2027",
    start: "2026-10-01",
    end: "2027-09-30",
  });
  assert.deepEqual(period({ date: day("2026-09-30", HFX), body: HD, jurisdiction: t }), {
    label: "HD2026",
    start: "2025-10-01",
    end: "2026-09-30",
  });
  assert.equal(
    fiscalPeriod({ date: { value: "2026-04-01T02:00:00", precision: "second", zone: HFX }, body: SB, jurisdiction: t })
      .label,
    "FY2026-27",
  );
  assert.equal(
    fiscalPeriod({
      date: { value: "2026-04-01T02:00:00", precision: "second", zone: "UTC" },
      body: SB,
      jurisdiction: t,
    }).label,
    "FY2026-27",
  );
  assert.equal(fiscalPeriod({ date: minute("2026-03-31T22:00", HFX), body: SB, jurisdiction: t }).label, "FY2025-26");
  const two = fiscalPeriod({ date: edtf("2026", HFX), body: SB, jurisdiction: t });
  assert.equal(two.undetermined, true);
  assert.deepEqual(
    two.candidates.map((c: any) => c.label),
    ["FY2025-26", "FY2026-27"],
  );
  assert.deepEqual(two.why, {
    code: "spans_two_fiscal_years",
    fills: { value: "2026", label: "FY2025-26", label_2: "FY2026-27" },
  });
  assert.deepEqual(two.trace, sb, "the candidates are counted on the same fiscal year");
  assert.equal(fiscalPeriod({ date: edtf("2026-08", HFX), body: SB, jurisdiction: t }).label, "FY2026-27");
  assert.deepEqual(period({ date: edtf("2026/..", HFX), body: SB, jurisdiction: t }).why, {
    code: "date_open_end",
    fills: {},
  });
  const c = port();
  delete c.view.fiscal_year;
  c.conflicts = [{ code: "fiscal_year", at: "fiscal_year", values: [] }];
  assert.deepEqual(period({ date: day("2026-10-05", HFX), body: SB, jurisdiction: c }).why, {
    code: "fiscal_year_withheld",
    fills: { body: SB, at: "fiscal_year" },
  });
  const bad = port();
  bad.view.fiscal_year = [{ body: "Odd Body", start: "13-40", named_by: "start" }];
  const form = fiscalPeriod({ date: day("2026-10-05", HFX), body: "Odd Body", jurisdiction: bad });
  assert.deepEqual([form.code, form.why], ["fact_invalid", { code: "fiscal_year_form", fills: { body: "Odd Body" } }]);
});

// The state's year begins on 1 July (Gov. Code § 13290), a county's too (§ 29001(e)), Oakland's (Charter § 800), and the
// federal one on 1 October (31 U.S.C. § 1102); a city or a district may have another than July's (Gov. Code § 970(a), (c)).
const JULY = ["FY2026-27", "2026-07-01", "2027-06-30"];
const OCTOBER = ["FY2026", "2025-10-01", "2026-09-30"];
const levels: [string, LevelGiven | undefined, string[] | null][] = [
  ["Oakland City Council", undefined, JULY],
  ["Alameda County", undefined, JULY],
  ["California State Controller's Office", undefined, JULY],
  ["United States Congress", undefined, OCTOBER],
  ["Some Agency", "federal", OCTOBER],
  ["City of Oakland", undefined, JULY],
  ["Some Agency", "city", null],
  ["Some Agency", "district", null],
  ["Some Agency", "unknown", null],
  ["Some Agency", undefined, null],
  ["*", undefined, JULY],
];
for (const [body, level, expected] of levels) {
  // canon:8x80j0 — Fiscal period
  // canon:8ghvb1 — Undetermined is a first-class answer
  test(`August 2026 is in ${expected?.[0] ?? "no fiscal year that is known"} of ${body}, whose level is ${level ?? "not given"}`, () => {
    const query = { date: edtf("2026-08", LA), jurisdiction: first(), ...(level ? { level } : {}) };
    const found = fiscalPeriod({ ...query, body });
    if (expected === null) assert.deepEqual(found.why, { code: "fiscal_year_absent", fills: { body } });
    else {
      assert.deepEqual([found.label, found.start, found.end], expected);
      assert.equal(
        fiscalPeriod({ ...query, body: found.trace.body }).label,
        found.label,
        "asked again, it is the same",
      );
    }
  });
}

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("a body on whose fiscal year the profiles disagree is undetermined, and never given every body's; one that no profile names is", () => {
  const HD = "Port Ellery Harbour District";
  const held: any = get("test-port-ellery" as ProfileId);
  const years = held.fiscal_year.map((f: any) => (f.body === HD ? { ...f, start: "02-01" } : f));
  const j: any = combine([held, { ...held, id: "test-port-ellery-two", fiscal_year: years }]);
  assert.deepEqual(period({ date: "2024-07-05", body: HD, jurisdiction: j }), {
    undetermined: true,
    code: "fact_withheld",
    why: { code: "fiscal_year_withheld", fills: { body: HD, at: `fiscal_year[${HD}]` } },
  });
  assert.deepEqual(period({ date: "2024-07-05", body: "any body", jurisdiction: j }), {
    label: "FY2024-25",
    start: "2024-04-01",
    end: "2025-03-31",
  });
  // Of two places, one gives the federal year by its level and the other by the one of whoever is not named; and neither
  // gives a district's but the second.
  const both: any = combine(["oakland-alameda", "test-port-ellery"] as any);
  const of = (level: LevelGiven, k = both) =>
    fiscalPeriod({ date: "2026-05-05", body: "Some Agency", level, jurisdiction: k });
  assert.deepEqual(of("federal").why.fills.at, "fiscal_year[*], fiscal_year[federal]");
  const [every] = both.conflicts.filter((c: any) => c.at === "fiscal_year[*]");
  const none = { ...both, conflicts: [{ ...every, values: [every.values[0]] }] };
  assert.equal(of("district", none).code, "fact_absent", "no profile speaks of a district's year");
});
