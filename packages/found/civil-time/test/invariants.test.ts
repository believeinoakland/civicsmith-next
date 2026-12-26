// The engine's invariants at its contract: no clock is read and the same inputs give the same answers; no place is
// held in code, so answers follow the jurisdiction's facts, and with none every answer that needs one is
// undetermined; every undetermined answer and refusal says which kind of no and why.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as s from "./support.ts";

const { day, minute, first, port, none, ruleOf, LA, HFX } = s;

// One call of every item, on a jurisdiction.
function battery(j: any) {
  const z = j.view.time_zone ? j.view.time_zone.value : "UTC";
  const rule = j.view.deadlines.find((d: any) => d.units === "days");
  return [
    s.localDay("2026-10-05T12:00:00Z", z),
    s.localClock("2026-10-05T12:00:00Z", z),
    s.bounds(day("2026-11-01", z)),
    s.parseEdtf("2026-21?"),
    s.compare(day("2026-10-05", z), minute("2026-10-05T12:00", z)),
    s.isCalendarDate("2026-02-29"),
    s.dayRange("2026-10-01", "2026-10-05", z, "2026-10-05T12:00:00Z"),
    s.joinLocal("2026-10-05", "6:00 PM", z),
    s.validAt({ valid: { from: "2026-01-01", to: null, precision: "day" } }, day("2026-06-01", z), { jurisdiction: j }),
    s.evaluateRule({
      rule,
      anchor: day("2026-10-07", z),
      jurisdiction: j,
      level: "city",
      factOf: () => ({ status: "unconfirmed" }),
    }),
    s.due({
      basis: "dependency",
      precedes: day("2026-10-20", z),
      lead: { amount: 3, count: "business" },
      why: "notice before the meeting",
      jurisdiction: j,
    }),
    s.overdueOn({
      due: { candidates: [day("2026-10-09", z), day("2026-10-12", z)] },
      at: "2026-10-10T19:00:00Z",
      side: "body",
    }),
    s.span(day("2026-10-05", z), day("2026-10-15", z), { unit: "business days", jurisdiction: j }),
    s.expandRecurrence({
      rrule: "FREQ=MONTHLY;BYDAY=1TU",
      dtstart: "2026-01-06T18:00",
      zone: z,
      from: "2026-01-01",
      to: "2026-12-31",
    }),
    s.fiscalPeriod({ date: day("2026-10-05", z), body: "Port Ellery Selectboard", jurisdiction: j }),
  ];
}

// canon:5w4s8s — The engine is pure, and "now" always comes from its caller
test("with every clock made to throw, every item answers, the same each time, and no item changes the jurisdiction it is given", () => {
  const js = [first(), port()];
  const before = js.map((j) => JSON.stringify(battery(j)));
  const g = globalThis as any;
  const RealDate = g.Date;
  const hadTemporal = "Temporal" in g;
  const realTemporal = g.Temporal;
  class ClocklessDate extends RealDate {
    constructor(...a: any[]) {
      if (!a.length) throw new Error("a clock was read: new Date()");
      super(...a);
    }
    static now(): number {
      throw new Error("a clock was read: Date.now()");
    }
  }
  g.Date = ClocklessDate;
  g.Temporal = {
    Now: new Proxy(
      {},
      {
        get() {
          throw new Error("a clock was read: Temporal.Now");
        },
      },
    ),
  };
  try {
    for (let i = 0; i < js.length; i++) {
      assert.equal(JSON.stringify(battery(js[i])), before[i], "the same answers, with no clock");
      assert.equal(JSON.stringify(battery(js[i])), before[i], "and again");
    }
  } finally {
    g.Date = RealDate;
    if (hadTemporal) g.Temporal = realTemporal;
    else delete g.Temporal;
  }
  for (const make of [first, port]) {
    const j = make();
    const copy = structuredClone(j);
    battery(j);
    assert.deepEqual(j, copy);
  }
});

// canon:88e4xr — The engine takes a view of the jurisdiction and answers in local days, periods and validity
// canon:wp5k15 — One engine does every day computation
test("the test profile's answers come from its facts alone, and change exactly as its facts change", () => {
  const r = (j: any) =>
    s.evaluateRule({
      rule: ruleOf(j, "records_answer"),
      anchor: day("2026-03-12", HFX),
      jurisdiction: j,
      level: "city",
    }).due.value;
  assert.equal(r(port()), "2026-03-19");
  const friSat = port();
  friSat.view.weekend = { ...friSat.view.weekend, days: ["fri", "sat"] };
  assert.equal(
    r(friSat),
    "2026-03-22",
    "a Friday and Saturday weekend: Sun 15, Mon 16, (Tue 17 closed), Wed 18, Thu 19, (Fri 20, Sat 21), Sun 22",
  );
  const noHoliday = port();
  noHoliday.view.holidays = noHoliday.view.holidays.map((h: any) => (h.list === "town" ? { ...h, days: [] } : h));
  assert.equal(r(noHoliday), "2026-03-18");
  // 12:00Z is 09:00 in Halifax and 21:00 in Tokyo, past the 16:30 cutoff.
  const tokyo = port();
  tokyo.view.time_zone = { ...tokyo.view.time_zone, value: "Asia/Tokyo" };
  const at = (j: any) =>
    s.evaluateRule({
      rule: ruleOf(j, "records_answer"),
      anchor: "2026-03-12T12:00:00Z",
      jurisdiction: j,
      level: "city",
    }).due.value;
  assert.equal(at(port()), "2026-03-19");
  assert.equal(at(tokyo), "2026-03-20");
  const f = first();
  assert.equal(
    s.evaluateRule({
      rule: ruleOf(f, "records_response"),
      anchor: day("2026-09-15", LA),
      jurisdiction: f,
      level: "city",
    }).due.value,
    "2026-09-28",
  );
});

// canon:88e4xr — The engine takes a view of the jurisdiction and answers in local days, periods and validity
test("with no active profile every item that needs a local fact is undetermined, never a default; absence is never an open day, a closed day or a zero", () => {
  const empty = none();
  const rule = {
    rule: "x",
    units: "days",
    amount: 3,
    count: "business",
    starts: "act",
    citation: "c",
    status: "researched",
    basis: "2026-10-05",
  };
  const run = (r: any, anchor: any, j: any = empty) =>
    s.evaluateRule({ rule: r, anchor, jurisdiction: j, level: "city" });
  assert.equal(run(rule, day("2026-10-07", LA)).undetermined, true);
  assert.equal(
    run({ ...rule, count: "calendar", roll: true }, day("2026-10-07", LA)).undetermined,
    true,
    "a roll on no calendar",
  );
  assert.equal(
    run({ ...rule, units: "business_hours", count: undefined }, minute("2026-10-07T10:00", LA)).undetermined,
    true,
  );
  assert.equal(
    s.span(day("2026-10-05", LA), day("2026-10-15", LA), { unit: "business days", jurisdiction: empty }).undetermined,
    true,
  );
  assert.equal(s.fiscalPeriod({ date: day("2026-10-05", LA), body: "x", jurisdiction: empty }).undetermined, true);
  assert.equal(
    s.validAt({ valid: { from: "2026-01-01", to: "2026-12-31", precision: "day" } }, day("2026-06-01", LA), {
      jurisdiction: empty,
    }).undetermined,
    true,
  );
  const wk = { ...empty, view: { ...empty.view, weekend: { days: ["sat", "sun"] } } };
  assert.equal(run(rule, day("2026-10-07", LA), wk).code, "calendar_uncovered");
  // A calendar count with no roll needs no local fact, and the anchor's own zone serves.
  assert.equal(run({ ...rule, count: "calendar" }, day("2026-10-07", LA)).due.value, "2026-10-10");
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("every undetermined answer and every refusal says which kind of no, as a code, and why", () => {
  const v = first();
  const fy = first();
  fy.view.fiscal_year = fy.view.fiscal_year.filter((f: any) => f.body !== "*");
  const nos = [
    s.localDay("x", LA),
    s.localDay("2026-10-05T12:00:00Z", "X/Y"),
    s.bounds(day("2026-02-30", LA)),
    s.parseEdtf("Y17E7"),
    s.parseEdtf("x"),
    s.compare(day("2026-10-05", LA), day("2026-10-05", LA)),
    s.dayRange("2026-10-05", "2026-10-01", LA, "2026-10-05T12:00:00Z"),
    s.joinLocal("2026-03-08", "2:30 AM", LA),
    s.joinLocal("2026-11-01", "1:30 AM", LA),
    s.joinLocal("2026-11-01", "25:00", LA),
    s.validAt({ valid: { from: "2026-01-01", to: null, precision: "day", zone: LA } }, day("2026-06-01", LA)),
    s.validAt(
      { valid: { from: { value: "2026-01-01", event: "EVT-1" }, to: null, precision: "day", zone: LA } },
      day("2026-06-01", LA),
    ),
    s.ev(s.firstUncovered2027(), "records_response", day("2026-12-28", LA)),
    s.evaluateRule({
      rule: { rule: "x", units: "weeks", amount: 1 },
      anchor: day("2026-12-28", LA),
      jurisdiction: v,
      level: "city",
    }),
    s.ev(v, "records_response", day("2026-10-01", LA), { factOf: () => ({ status: "disputed" }) }),
    s.overdueOn({
      due: { undetermined: true, code: "not_settled", why: { code: "end_unstated", fills: {} } },
      at: "2026-10-01T00:00:00Z",
      side: "body",
    }),
    s.expandRecurrence({
      rrule: "FREQ=DAILY",
      dtstart: "2026-10-06T18:00",
      zone: LA,
      from: "2026-10-01",
      to: "2026-12-31",
    }),
    s.fiscalPeriod({ date: day("2026-10-05", LA), body: "nobody", jurisdiction: fy }),
  ];
  for (const n of nos) {
    if (n.refused !== undefined) assert.match(n.refused, /^[a-z_]+$/, JSON.stringify(n));
    else {
      assert.equal(n.undetermined, true, JSON.stringify(n));
      assert.match(n.code, /^[a-z_]+$/, JSON.stringify(n));
      assert.match(n.why.code, /^[a-z_0-9]+$/, JSON.stringify(n));
      for (const x of Object.values(n.why.fills)) assert.equal(typeof x, "string", JSON.stringify(n));
    }
  }
});
