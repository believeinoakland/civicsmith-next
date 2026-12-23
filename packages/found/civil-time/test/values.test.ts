// Local days, bounds, EDTF bands, comparison, calendar dates, day ranges, the zone-less join and validity. The zones
// are the two profiles' and zones whose changes fall at midnight or by a half or quarter hour, so no answer can rest
// on a zone's habits.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Precision, Validity } from "../contract.ts";
import {
  bounds,
  compare,
  day,
  dayRange,
  edtf,
  first,
  HFX,
  isCalendarDate,
  joinLocal,
  LA,
  localClock,
  localDay,
  minute,
  parseEdtf,
  port,
  validAt,
} from "./support.ts";

const zones = [
  LA,
  HFX,
  "UTC",
  "Australia/Sydney",
  "America/Santiago",
  "Australia/Lord_Howe",
  "Asia/Kolkata",
  "Pacific/Chatham",
];
const iso = (ms: number) => new Date(ms).toISOString().replace(/\.\d{3}Z$/, "Z");
// Independent readings of a local day and of a wall time: the runtime's own calendar formatting. One reader for each
// zone, since making one costs a hundred times what a reading does.
const readerOf = (options: Intl.DateTimeFormatOptions) => {
  const byZone = new Map<string, Intl.DateTimeFormat>();
  return (zone: string): Intl.DateTimeFormat => {
    const reader = byZone.get(zone) ?? new Intl.DateTimeFormat("en-CA", { ...options, timeZone: zone });
    byZone.set(zone, reader);
    return reader;
  };
};
const dayReader = readerOf({ year: "numeric", month: "2-digit", day: "2-digit" });
const wallReader = readerOf({
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});
const oracleDay = (ms: number, zone: string) => dayReader(zone).format(new Date(ms));
const oracleWall = (ms: number, zone: string) => {
  const v: any = {};
  for (const p of wallReader(zone).formatToParts(new Date(ms))) v[p.type] = p.value;
  return `${v.year}-${v.month}-${v.day}T${v.hour}:${v.minute}:${v.second}`;
};
const oracleOffset = (ms: number, zone: string) => Date.parse(`${oracleWall(ms, zone)}Z`) - ms;

// canon:5b1j8k — The local day is taken from an instant and a zone
test("every half hour of 2026 in eight zones falls on the local day the runtime's calendar names, across each daylight-saving change", () => {
  const t0 = Date.UTC(2026, 0, 1);
  const t1 = Date.UTC(2027, 0, 1);
  for (const z of zones)
    for (let t = t0; t < t1; t += 1800e3) assert.equal(localDay(iso(t), z), oracleDay(t, z), `${iso(t)} in ${z}`);
  assert.equal(localDay("2026-03-08T07:59:59Z", LA), "2026-03-07");
  assert.equal(localDay("2026-03-08T08:00:00Z", LA), "2026-03-08");
  assert.equal(localDay("2026-11-02T07:59:59Z", LA), "2026-11-01");
  assert.equal(localDay("2026-11-02T08:00:00Z", LA), "2026-11-02");
  assert.equal(localDay("2026-09-06T03:59:59Z", "America/Santiago"), "2026-09-05");
  assert.equal(localDay("2026-09-06T04:00:00Z", "America/Santiago"), "2026-09-06");
});

// canon:5b1j8k — The local day is taken from an instant and a zone
// canon:exh7c2 — Every world date-time is held with its precision and its zone
test("at every second either side of each zone change, including changes off the hour, the local day and a second's bounds agree with the runtime", () => {
  const changes: [number, string][] = [];
  const t0 = Date.UTC(2026, 0, 1);
  const t1 = Date.UTC(2027, 0, 1);
  for (const z of zones) {
    for (let t = t0; t < t1; t += 3600e3) {
      if (oracleOffset(t, z) === oracleOffset(t + 3600e3, z)) continue;
      let lo = t;
      let hi = t + 3600e3;
      while (hi - lo > 1000) {
        const m = lo + Math.floor((hi - lo) / 2000) * 1000;
        if (oracleOffset(m, z) === oracleOffset(t, z)) lo = m;
        else hi = m;
      }
      changes.push([hi, z]);
    }
  }
  assert.ok(changes.length >= 10, "the zones change in 2026");
  // Local mean time to PST at 12:07:02, and +05:30 to +05:45.
  changes.push([Date.parse("1883-11-18T20:00:00Z"), LA]);
  changes.push([Date.parse("1986-01-01T00:00:00Z") - 5.5 * 3600e3, "Asia/Kathmandu"]);
  for (const [c, z] of changes) {
    for (let t = c - 120e3; t <= c + 120e3; t += 1000) {
      const w = oracleWall(t, z);
      assert.equal(localDay(iso(t), z), w.slice(0, 10), `${iso(t)} in ${z}`);
      const b = bounds({ value: w, precision: "second", zone: z });
      assert.ok(!b.refused, `${w} in ${z} is a wall time`);
      const lo = Date.parse(b.earliest);
      const hi = Date.parse(b.latest);
      assert.ok(lo <= t && t < hi, `${iso(t)} lies within the bounds of ${w} in ${z}`);
      assert.equal(oracleWall(lo, z), w, `the bounds of ${w} in ${z} begin at it`);
    }
  }
});

// canon:5b1j8k — The local day is taken from an instant and a zone
test("a local day is refused for an unknown zone or a malformed instant", () => {
  for (const z of ["Mars/Olympus", "", "+05:00", "PST8PDT/x", "America/"])
    assert.equal(localDay("2026-10-05T12:00:00Z", z).refused, "zone_invalid", z);
  for (const s of [
    "2026-10-05",
    "2026-10-05T12:00:00",
    "2026-10-05T12:00:00.000Z",
    "2026-13-05T12:00:00Z",
    "2026-02-30T12:00:00Z",
    "2026-10-05T24:00:00Z",
  ])
    assert.equal(localDay(s, LA).refused, "date_invalid", s);
});

// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
test("a day covers its whole local day, 23 or 25 hours across a change, in every zone from its first instant to the next day's", () => {
  assert.deepEqual(bounds(day("2026-03-08", LA)), { earliest: "2026-03-08T08:00:00Z", latest: "2026-03-09T07:00:00Z" });
  assert.deepEqual(bounds(day("2026-11-01", LA)), { earliest: "2026-11-01T07:00:00Z", latest: "2026-11-02T08:00:00Z" });
  // Midnight swallowed by the change: the day begins at 01:00.
  assert.deepEqual(bounds(day("2026-09-06", "America/Santiago")), {
    earliest: "2026-09-06T04:00:00Z",
    latest: "2026-09-07T03:00:00Z",
  });
  assert.deepEqual(bounds(day("2026-04-05", "Australia/Lord_Howe")), {
    earliest: "2026-04-04T13:00:00Z",
    latest: "2026-04-05T13:30:00Z",
  });
  for (const z of zones) {
    for (let n = 0; n < 365; n++) {
      const d = new Date(Date.UTC(2026, 0, 1 + n)).toISOString().slice(0, 10);
      const b = bounds(day(d, z));
      const lo = Date.parse(b.earliest);
      const hi = Date.parse(b.latest);
      assert.equal(oracleDay(lo, z), d, `${d} ${z} start`);
      assert.notEqual(oracleDay(lo - 1000, z), d, `${d} ${z} the instant before`);
      assert.notEqual(oracleDay(hi, z), d, `${d} ${z} end`);
      assert.equal(oracleDay(hi - 1000, z), d, `${d} ${z} last second`);
    }
  }
});

// canon:exh7c2 — Every world date-time is held with its precision and its zone
test("a minute covers its minute and a second its second; a wall time met twice covers both, and one the clocks skip is refused", () => {
  assert.deepEqual(bounds(minute("2026-10-05T18:00", LA)), {
    earliest: "2026-10-06T01:00:00Z",
    latest: "2026-10-06T01:01:00Z",
  });
  assert.deepEqual(bounds({ value: "2026-10-05T18:00:07", precision: "second", zone: LA }), {
    earliest: "2026-10-06T01:00:07Z",
    latest: "2026-10-06T01:00:08Z",
  });
  assert.deepEqual(bounds(minute("2026-11-01T01:30", LA)), {
    earliest: "2026-11-01T08:30:00Z",
    latest: "2026-11-01T09:31:00Z",
  });
  assert.equal(bounds(minute("2026-03-08T02:30", LA)).refused, "date_invalid");
});

// canon:84kats — An imprecise date is held as a band, graded, and never guessed
// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
test("an EDTF value covers its widest reading, an open end is null, and values not of their precision's form are refused", () => {
  assert.deepEqual(bounds(edtf("2026", "UTC")), { earliest: "2026-01-01T00:00:00Z", latest: "2027-01-01T00:00:00Z" });
  assert.deepEqual(bounds(edtf("2026-10", LA)), { earliest: "2026-10-01T07:00:00Z", latest: "2026-11-01T07:00:00Z" });
  assert.deepEqual(bounds(edtf("2026-10-05/..", "UTC")), { earliest: "2026-10-05T00:00:00Z", latest: null });
  assert.deepEqual(bounds(edtf("/2026-10-05", "UTC")), { earliest: null, latest: "2026-10-06T00:00:00Z" });
  for (const [value, precision] of [
    ["2026-10-5", "day"],
    ["2026-02-29", "day"],
    ["2026-10-05T18:00", "day"],
    ["2026-10-05", "minute"],
    ["2026-10-05T25:00", "minute"],
    ["2026-10-05T18:00", "second"],
    ["2026-10-05T18:00:60", "second"],
    ["nope", "edtf"],
  ] as [string, Precision][])
    assert.equal(bounds({ value, precision, zone: "UTC" }).refused, "date_invalid", `${value} at ${precision}`);
  assert.equal(bounds(day("2026-10-05", "Nowhere/Town")).refused, "zone_invalid");
});

// canon:84kats — An imprecise date is held as a band, graded, and never guessed
test("a season holds both the meteorological and the astronomical reading, and winter both years a writer may mean", () => {
  // A day inside one convention's season and outside the other's compares as undetermined, never as before or after.
  for (const [season, inside] of [
    ["2024-21", "2024-06-10"],
    ["2024-21", "2024-03-05"],
    ["2024-22", "2024-09-15"],
    ["2024-22", "2024-06-05"],
    ["2024-23", "2024-12-10"],
    ["2024-23", "2024-09-05"],
    ["2024-24", "2023-12-15"],
    ["2024-24", "2024-02-15"],
    ["2024-24", "2024-12-15"],
    ["2024-24", "2025-02-15"],
    ["2024-24", "2025-03-10"],
  ] as const) {
    const r = compare(edtf(season, LA), day(inside, LA));
    assert.equal(r.undetermined, true, `${season} against ${inside}`);
  }
  // Outside the union the answer is settled.
  for (const [season, outside, answer] of [
    ["2024-21", "2024-06-22", "before"],
    ["2024-22", "2024-09-24", "before"],
    ["2024-23", "2024-12-23", "before"],
    ["2024-23", "2024-08-31", "after"],
    ["2024-24", "2023-11-30", "after"],
    ["2024-24", "2025-03-22", "before"],
  ] as const)
    assert.equal(compare(edtf(season, LA), day(outside, LA)), answer, `${season} against ${outside}`);
});

// canon:84kats — An imprecise date is held as a band, graded, and never guessed
test("EDTF level 1 is read whole: qualifiers, unspecified digits, seasons, open and unknown interval ends, and long years", () => {
  const p = (s: string) => {
    const r = parseEdtf(s);
    assert.ok(!r.refused, `${s}: ${JSON.stringify(r)}`);
    return r;
  };
  const ends = (s: string) => {
    const r = p(s);
    return [r.earliest, r.latest];
  };
  assert.deepEqual(ends("2026"), ["2026-01-01", "2026-12-31"]);
  assert.deepEqual(ends("2024-02"), ["2024-02-01", "2024-02-29"]);
  assert.deepEqual(ends("2026-10-05"), ["2026-10-05", "2026-10-05"]);
  assert.deepEqual(ends("2026-10-05T18:00:00Z"), ["2026-10-05", "2026-10-05"]);
  assert.deepEqual(ends("-0044-03-15"), ["-0044-03-15", "-0044-03-15"]);
  for (const [s, q] of [
    ["2026?", "uncertain"],
    ["2026~", "approximate"],
    ["2026-10%", "both"],
  ] as const) {
    const r = p(s);
    assert.equal(r.qualifiers.uncertain, q !== "approximate", s);
    assert.equal(r.qualifiers.approximate, q !== "uncertain", s);
  }
  assert.deepEqual(ends("201X"), ["2010-01-01", "2019-12-31"]);
  assert.deepEqual(ends("20XX"), ["2000-01-01", "2099-12-31"]);
  assert.deepEqual(ends("2004-XX"), ["2004-01-01", "2004-12-31"]);
  assert.deepEqual(ends("1985-04-XX"), ["1985-04-01", "1985-04-30"]);
  assert.deepEqual(ends("1985-XX-XX"), ["1985-01-01", "1985-12-31"]);
  assert.equal(p("1985-04-XX").qualifiers.unspecified, true);
  assert.deepEqual(ends("2001-21"), ["2001-03-01", "2001-06-21"]);
  assert.deepEqual(ends("2001-22"), ["2001-06-01", "2001-09-23"]);
  assert.deepEqual(ends("2001-23"), ["2001-09-01", "2001-12-22"]);
  assert.deepEqual(ends("2001-24"), ["2000-12-01", "2002-03-21"]);
  assert.equal(p("2001-24").qualifiers.season, true);
  assert.deepEqual(ends("1964/2008"), ["1964-01-01", "2008-12-31"]);
  assert.deepEqual(ends("2004-06/2006-08"), ["2004-06-01", "2006-08-31"]);
  assert.deepEqual(ends("1985-04-12/.."), ["1985-04-12", null]);
  assert.deepEqual(ends("../1985-04-12"), [null, "1985-04-12"]);
  assert.deepEqual(ends("1985-04-12/"), ["1985-04-12", null]);
  assert.deepEqual(ends("/1985-04-12"), [null, "1985-04-12"]);
  assert.equal(p("1985-04-12/..").qualifiers.end, "open");
  assert.equal(p("1985-04-12/").qualifiers.end, "unknown");
  assert.equal(p("../1985").qualifiers.start, "open");
  assert.deepEqual(ends("1984?/2004~"), ["1984-01-01", "2004-12-31"]);
  assert.deepEqual(ends("Y170000002"), ["+170000002-01-01", "+170000002-12-31"]);
  assert.deepEqual(ends("Y-170000002"), ["-170000002-01-01", "-170000002-12-31"]);
});

// canon:84kats — An imprecise date is held as a band, graded, and never guessed
test("every EDTF level 2 feature is refused naming it, and anything that is not EDTF is refused as invalid", () => {
  for (const [s, feature] of [
    ["[1667,1668]", "set"],
    ["{1667,1668}", "set"],
    ["Y17E7", "exponential_year"],
    ["1950S2", "significant_digits"],
    ["2004-?06-11", "component_qualifier"],
    ["?2004-06-11", "component_qualifier"],
    ["2004?-06-11", "component_qualifier"],
    ["2001-25", "sub_year_grouping"],
    ["2001-41", "sub_year_grouping"],
    ["1XXX", "unspecified_digits"],
    ["156X-12-25", "unspecified_digits"],
    ["1985-XX-12", "unspecified_digits"],
  ] as [string, string][]) {
    const r = parseEdtf(s);
    assert.equal(r.refused, "edtf_unsupported", s);
    assert.equal(r.feature, feature, s);
  }
  for (const s of [
    "",
    "abc",
    "2026-13",
    "2026-02-30",
    "26-10-05",
    "Y2026",
    "2026/2025",
    "../..",
    "2026-10-05T18:00:00Z?",
    "2001-42",
    "2026 ",
    "1/2/3",
  ])
    assert.equal(parseEdtf(s).refused, "date_invalid", JSON.stringify(s));
});

// canon:25jh66 — Comparison is three-valued: before, after or undetermined
// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
test("one value is before or after another only when their spans do not overlap; otherwise undetermined, naming the overlap", () => {
  const a = day("2026-10-05", LA);
  assert.equal(compare(a, day("2026-10-06", LA)), "before");
  assert.equal(compare(day("2026-10-06", LA), a), "after");
  const same = compare(a, day("2026-10-05", LA));
  assert.equal(same.undetermined, true);
  assert.deepEqual(same.why, { code: "same_value", fills: { value: "2026-10-05", precision: "day" } });
  // A minute inside the day is neither before nor after it: the day is never its midnight.
  const inside = compare(a, minute("2026-10-05T00:00", LA));
  assert.equal(inside.undetermined, true);
  assert.deepEqual(inside.why, {
    code: "overlap",
    fills: {
      value: "2026-10-05",
      precision: "day",
      zone: LA,
      value_2: "2026-10-05T00:00",
      precision_2: "minute",
      zone_2: LA,
    },
  });
  assert.equal(compare(minute("2026-10-04T23:59", LA), a), "before");
  assert.equal(compare(day("2026-10-05", "UTC"), day("2026-10-05", LA)).undetermined, true);
  assert.equal(compare(minute("2026-10-05T18:00", LA), day("2026-10-05", "UTC")), "after");
  assert.equal(compare("2026-10-05T00:00:00Z", "2026-10-05T00:00:01Z"), "before");
  assert.equal(compare("2026-10-05T00:00:00Z", "2026-10-05T00:00:00Z").undetermined, true);
  assert.equal(compare(edtf("2004", "UTC"), edtf("2005-01", "UTC")), "before");
  assert.equal(compare(edtf("200X", "UTC"), edtf("2005", "UTC")).undetermined, true);
});

// canon:25jh66 — Comparison is three-valued: before, after or undetermined
test("an open or unknown end makes undetermined any comparison it could decide, and leaves one its known end decides", () => {
  const e = (value: string) => edtf(value, "UTC");
  const openEnd = compare(e("2004/.."), e("2010"));
  assert.equal(openEnd.undetermined, true);
  assert.deepEqual(openEnd.why, { code: "end_open", fills: { value: "2004/.." } });
  assert.deepEqual(compare(e("2004/"), e("2010")).why, { code: "end_unknown", fills: { value: "2004/" } });
  assert.deepEqual(compare(e("../2012"), e("2010")).why, { code: "start_open", fills: { value: "../2012" } });
  assert.deepEqual(compare(e("/2012"), e("2010")).why, { code: "start_unknown", fills: { value: "/2012" } });
  const both = compare(e("2004/.."), e("../2010"));
  assert.equal(both.why.code, "end_open");
  assert.deepEqual(both.also, [{ code: "start_open", fills: { value: "../2010" } }]);
  assert.equal(compare(e("2012/.."), e("2010")), "after");
  assert.equal(compare(e("../2004"), e("2010")), "before");
  assert.equal(compare(e("../2012"), e("2010")).undetermined, true);
  assert.equal(compare(e("2004"), day("2026-02-30", "UTC")).refused, "date_invalid");
});

// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
test("a calendar date is exactly a real day of the proleptic Gregorian calendar, checked against every day of 1599 to 2401", () => {
  assert.equal(isCalendarDate("2024-02-29"), true);
  assert.equal(isCalendarDate("2026-02-31"), false);
  assert.equal(isCalendarDate("2026-13-01"), false);
  for (const s of [
    "2026-1-01",
    "2026-01-1",
    "20260101",
    " 2026-01-01",
    "2026-01-01T00:00",
    "2026-00-10",
    "2026-01-00",
    "",
    null,
    20260101,
  ])
    assert.equal(isCalendarDate(s), false, String(s));
  for (let t = Date.UTC(1599, 0, 1); t < Date.UTC(2402, 0, 1); t += 86400e3) {
    const d = new Date(t).toISOString().slice(0, 10);
    assert.equal(isCalendarDate(d), true, d);
  }
  for (let y = 1599; y <= 2401; y++) {
    const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    assert.equal(isCalendarDate(`${y}-02-29`), leap, `${y}-02-29`);
    for (const m of ["04", "06", "09", "11"]) assert.equal(isCalendarDate(`${y}-${m}-31`), false);
  }
  assert.equal(isCalendarDate("0000-02-29"), true);
  assert.equal(isCalendarDate("1900-02-29"), false);
});

const AS_OF = "2026-10-05T12:00:00Z";

// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
test("a day range runs from the first instant of its first day to the first instant after its last, in the zone, as of the caller's instant", () => {
  assert.deepEqual(dayRange("2026-10-01", "2026-10-05", LA, AS_OF), {
    start: "2026-10-01T07:00:00Z",
    end: "2026-10-06T07:00:00Z",
    asOf: AS_OF,
  });
  assert.deepEqual(dayRange("2026-11-01", "2026-11-01", LA, AS_OF), {
    start: "2026-11-01T07:00:00Z",
    end: "2026-11-02T08:00:00Z",
    asOf: AS_OF,
  });
  assert.deepEqual(dayRange("2026-03-01", "2026-03-31", HFX, AS_OF), {
    start: "2026-03-01T04:00:00Z",
    end: "2026-04-01T03:00:00Z",
    asOf: AS_OF,
  });
  for (const z of zones) {
    const r = dayRange("2026-01-01", "2026-12-31", z, AS_OF);
    assert.equal(r.start, bounds(day("2026-01-01", z)).earliest);
    assert.equal(r.end, bounds(day("2026-12-31", z)).latest);
  }
  assert.equal(dayRange("2026-10-05", "2026-10-04", LA, AS_OF).refused, "range_inverted");
  assert.equal(dayRange("2026-02-30", "2026-03-04", LA, AS_OF).refused, "date_invalid");
  assert.equal(dayRange("2026-03-01", "2026-3-04", LA, AS_OF).refused, "date_invalid");
  assert.equal(dayRange("2026-03-01", "2026-03-04", "Atlantis/Main", AS_OF).refused, "zone_invalid");
  assert.equal(
    dayRange("2026-03-01", "2026-03-04", LA, "2026-10-05").refused,
    "date_invalid",
    "an as-of is an instant",
  );
});

// canon:exh7c2 — Every world date-time is held with its precision and its zone
test("a zone-less date and a clock time written h:mm AM or PM, case and spacing folded, join into a minute in the zone", () => {
  const want = { value: "2026-10-05T18:00", precision: "minute", zone: LA };
  for (const t of ["6:00 PM", "06:00 PM", "6:00PM", "6:00 pm", " 6:00   p.m. ", "6 : 00 Pm"])
    assert.deepEqual(joinLocal("2026-10-05", t, LA), want, t);
  assert.deepEqual(joinLocal("2026-10-05T00:00:00", "6:00 PM", LA), want);
  assert.equal(joinLocal("2026-10-05", "12:00 AM", LA).value, "2026-10-05T00:00");
  assert.equal(joinLocal("2026-10-05", "12:30 PM", LA).value, "2026-10-05T12:30");
  assert.equal(joinLocal("2026-10-05", "11:59 PM", LA).value, "2026-10-05T23:59");
  for (let m = 0; m < 1440; m++) {
    const h24 = Math.floor(m / 60);
    const mm = String(m % 60).padStart(2, "0");
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    assert.equal(
      joinLocal("2026-10-05", `${h12}:${mm} ${h24 < 12 ? "AM" : "PM"}`, HFX).value,
      `2026-10-05T${String(h24).padStart(2, "0")}:${mm}`,
    );
  }
});

// canon:exh7c2 — Every world date-time is held with its precision and its zone
test("a joined wall time met twice is undetermined with both instants, one that never occurs is undetermined, and unreadable input is refused", () => {
  const twice = joinLocal("2026-11-01T00:00:00", "1:30 AM", LA);
  assert.equal(twice.undetermined, true);
  assert.deepEqual(twice.candidates, ["2026-11-01T08:30:00Z", "2026-11-01T09:30:00Z"]);
  assert.deepEqual(twice.why, { code: "wall_time_twice", fills: { value: "2026-11-01T01:30", zone: LA } });
  const gap = joinLocal("2026-03-08", "2:30 AM", LA);
  assert.equal(gap.undetermined, true);
  assert.deepEqual(gap.why, { code: "wall_time_skipped", fills: { value: "2026-03-08T02:30", zone: LA } });
  for (const t of ["18:00", "6 PM", "13:00 PM", "0:30 AM", "6:60 PM", "six PM", ""])
    assert.equal(joinLocal("2026-10-05", t, LA).refused, "date_invalid", t);
  for (const d of ["2026-10-05T18:00:00", "10/05/2026", "2026-02-30"])
    assert.equal(joinLocal(d, "6:00 PM", LA).refused, "date_invalid", d);
  assert.equal(joinLocal("2026-10-05", "6:00 PM", "Not/AZone").refused, "zone_invalid");
});

const valid = (from: any, to: any, extra: any = {}) => ({
  valid: { from, to, precision: "day", zone: LA, ...extra },
  basis: "M-1",
});

// canon:88e4xr — The engine takes a view of the jurisdiction and answers in local days, periods and validity
test("a validity is out wholly before its start or after its end, in wholly within both, otherwise undetermined; a bound not stated is never always", () => {
  const v = valid("2026-01-01", "2026-12-31");
  assert.equal(validAt(v, day("2025-12-31", LA)), "out");
  assert.equal(validAt(v, day("2027-01-01", LA)), "out");
  assert.equal(validAt(v, day("2026-01-01", LA)), "in");
  assert.equal(validAt(v, day("2026-12-31", LA)), "in");
  assert.equal(validAt(v, minute("2026-06-01T12:00", LA)), "in");
  assert.equal(validAt(v, "2026-06-01T12:00:00Z"), "in");
  assert.equal(validAt(v, edtf("2025-12/2026-01", LA)).undetermined, true);
  const noEnd = validAt(valid("2026-01-01", null), day("2026-06-01", LA));
  assert.equal(noEnd.undetermined, true);
  assert.deepEqual(noEnd.why, { code: "end_unstated", fills: {} });
  assert.equal(validAt(valid("2026-01-01", null), day("2025-06-01", LA)), "out");
  assert.deepEqual(validAt(valid(null, "2026-12-31"), day("2026-06-01", LA)).why, {
    code: "start_unstated",
    fills: {},
  });
  assert.equal(validAt(valid(null, "2026-12-31"), day("2027-06-01", LA)), "out");
  const two = validAt(valid(null, null), day("2026-06-01", LA));
  assert.deepEqual([two.why.code, ...two.also.map((w: any) => w.code)], ["start_unstated", "end_unstated"]);
  assert.equal(validAt(v, "2026-01-01T07:59:59Z"), "out");
  assert.equal(validAt(v, "2026-01-01T08:00:00Z"), "in");
  assert.equal(
    validAt({ valid: { from: "2026", to: "2026", precision: "edtf", zone: "UTC" } }, day("2026-07-01", "UTC")),
    "in",
  );
  assert.deepEqual(validAt(v, edtf("2025-12/2026-01", LA)).why.code, "overlaps_start");
  assert.deepEqual(validAt(v, edtf("2026-12/2027-01", LA)).why.code, "overlaps_end");
  assert.equal(validAt(v, day("2026-02-30", LA)).refused, "date_invalid");
  assert.equal(
    validAt(valid("2026-01-01", "2026-12-31", { zone: "Nowhere/Town" }), day("2026-06-01", LA)).refused,
    "zone_invalid",
  );
});

// canon:88e4xr — The engine takes a view of the jurisdiction and answers in local days, periods and validity
// canon:exh7c2 — Every world date-time is held with its precision and its zone
test("an event bound resolves through its instant, is undetermined without one, is refused with a value too, and the zone defaults to the jurisdiction's", () => {
  const ev = (at?: any) => ({ event: "EVT-0000000000000001", edge: "start", ...(at ? { at } : {}) });
  assert.equal(validAt(valid(ev(minute("2026-03-01T09:00", LA)), "2026-12-31"), day("2026-06-01", LA)), "in");
  assert.equal(validAt(valid(ev("2026-03-01T17:00:00Z"), "2026-12-31"), day("2026-02-01", LA)), "out");
  const un = validAt(valid(ev(), "2026-12-31"), day("2026-06-01", LA));
  assert.equal(un.undetermined, true);
  assert.deepEqual(un.why, { code: "event_unresolved", fills: { event: "EVT-0000000000000001", edge: "start" } });
  assert.deepEqual(validAt(valid({ event: "EVT-0000000000000001" }, "2026-12-31"), day("2026-06-01", LA)).why, {
    code: "event_unresolved",
    fills: { event: "EVT-0000000000000001" },
  });
  assert.equal(validAt(valid(ev(), "2026-12-31"), day("2027-06-01", LA)), "out", "the stated bound still decides");
  assert.equal(
    validAt(valid({ value: "2026-01-01", event: "EVT-0000000000000001", edge: "start" }, null), day("2026-06-01", LA))
      .refused,
    "bound_both",
  );
  const noZone: Validity = { valid: { from: "2026-01-01", to: "2026-12-31", precision: "day" } };
  assert.equal(validAt(noZone, "2026-01-01T07:59:59Z", { jurisdiction: first() }), "out");
  assert.equal(validAt(noZone, "2026-01-01T07:59:59Z", { jurisdiction: port() }), "in", "Halifax's day had begun");
  const unstated = validAt(noZone, day("2026-06-01", LA));
  assert.deepEqual(unstated.why, { code: "zone_unstated", fills: {} }, "no zone stated and no jurisdiction");
});

// canon:5b1j8k — The local day is taken from an instant and a zone
test("the wall clock of an instant in a zone agrees with the runtime's and with the local day, across daylight-saving changes", () => {
  assert.deepEqual(localClock("2026-10-12T23:30:00Z", LA), { hour: 16, minute: 30 });
  assert.deepEqual(localClock("2026-11-01T08:30:00Z", LA), { hour: 1, minute: 30 });
  assert.deepEqual(localClock("2026-11-01T09:30:00Z", LA), { hour: 1, minute: 30 });
  assert.deepEqual(localClock("2026-11-01T10:30:00Z", LA), { hour: 2, minute: 30 });
  assert.deepEqual(localClock("2026-03-08T09:59:59Z", LA), { hour: 1, minute: 59 });
  assert.deepEqual(localClock("2026-03-08T10:00:00Z", LA), { hour: 3, minute: 0 });
  assert.deepEqual(localClock("2026-10-05T00:00:00Z", "Asia/Kolkata"), { hour: 5, minute: 30 });
  assert.deepEqual(localClock("2026-10-05T00:00:00Z", "Pacific/Chatham"), { hour: 13, minute: 45 });
  const t0 = Date.UTC(2026, 0, 1);
  const t1 = Date.UTC(2027, 0, 1);
  for (const z of zones) {
    for (let t = t0; t < t1; t += 1800e3) {
      const w = oracleWall(t, z);
      assert.deepEqual(
        localClock(iso(t), z),
        { hour: Number(w.slice(11, 13)), minute: Number(w.slice(14, 16)) },
        `${iso(t)} in ${z}`,
      );
    }
  }
});

// canon:5b1j8k — The local day is taken from an instant and a zone
test("a wall clock is refused for an unknown zone or a malformed instant, the instant judged first", () => {
  for (const z of ["Mars/Olympus", "", "+05:00", "PST8PDT/x", "America/"])
    assert.equal(localClock("2026-10-05T12:00:00Z", z).refused, "zone_invalid", z);
  for (const s of [
    "2026-10-05",
    "2026-10-05T12:00:00",
    "2026-10-05T12:00:00.000Z",
    "2026-13-05T12:00:00Z",
    "2026-10-05T24:00:00Z",
  ])
    assert.equal(localClock(s, LA).refused, "date_invalid", s);
  assert.equal(localClock("x", "Mars/Olympus").refused, "date_invalid");
  assert.equal(localDay("x", "Mars/Olympus").refused, "date_invalid");
});
