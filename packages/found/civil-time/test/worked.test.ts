// Worked examples of counting the law's way. Each positive row reaches its expected due and its negative control is
// not reached; where a published answer is wrong, the row asserts the right one and that the published one is not
// matched. The court rules are given as rules of the deadlines shape; the records, claims, meeting and FOIA rules are
// the first profile's.
import assert from "node:assert/strict";
import { test } from "node:test";
import { day, edtf, evaluateRule, first, HFX, minute, port, ruleOf } from "./support.ts";

const Z = "America/Los_Angeles";
const court = (over: any) => ({
  rule: "court",
  applies_to: "claim",
  starts: "served",
  computation: "ccp_12",
  closures: "judicial",
  citation: "Code Civ. Proc.",
  status: "researched",
  basis: "2026-10-05",
  ...over,
});
const dueOf = (r: any): string => {
  assert.ok(r.due, JSON.stringify(r));
  return r.due.value;
};
const run = (rule: any, anchor: any, extra: any = {}) =>
  evaluateRule({ rule, anchor, jurisdiction: first(), level: "city", ...extra });
function row(name: string, rule: any, anchor: any, expected: string, negative?: string): any {
  const r = run(rule, anchor);
  const got = dueOf(r);
  assert.equal(got, expected, `${name}: expected ${expected}`);
  if (negative) assert.notEqual(got, negative, `${name}: the negative control ${negative} is reached`);
  return r;
}

const ccp1005 = court({
  units: "days",
  amount: 16,
  count: "business",
  direction: "backward",
  citation: "Code Civ. Proc. § 1005(b)",
});
const ccp1005mail = court({
  units: "days",
  amount: 5,
  count: "calendar",
  direction: "backward",
  roll: true,
  citation: "Code Civ. Proc. § 1005(b), mail",
});
const days = (n: number, roll = true) => court({ units: "days", amount: n, count: "calendar", roll });

// canon:z3v9ry — Rules count the law's way
test("16 court days back from a hearing on Mon 2018-06-18, Memorial Day not counted, is 2018-05-24, never 05-25", () => {
  const r = row("16 court days back", ccp1005, day("2018-06-18", Z), "2018-05-24", "2018-05-25");
  assert.ok(r.trace.skipped.some((s: any) => s.day === "2018-05-28" && s.name === "Memorial Day"));
});

// canon:z3v9ry — Rules count the law's way
test("the mail period's 5 calendar days back from that day rolls back from Sat 2018-05-19 to Fri 2018-05-18", () => {
  const p1 = run(ccp1005, day("2018-06-18", Z));
  const r = row("mail days back", ccp1005mail, p1.due, "2018-05-18", "2018-05-19");
  assert.deepEqual(
    r.trace.roll.map((x: any) => [x.from, x.to]),
    [["2018-05-19", "2018-05-18"]],
  );
});

// canon:z3v9ry — Rules count the law's way
test("30 calendar days from service on 2026-04-01, the first day not counted, is Fri 2026-05-01", () => {
  row("30 days from service", days(30), day("2026-04-01", Z), "2026-05-01", "2026-04-30");
});

// canon:z3v9ry — Rules count the law's way
test("20 calendar days from Fri 2026-04-03 is Thu 2026-04-23: a court holiday inside the period has no effect", () => {
  row("20 days", days(20), day("2026-04-03", Z), "2026-04-23", "2026-04-24");
});

// canon:z3v9ry — Rules count the law's way
test("30 days from 2020-10-01 ends on Sat 10-31 and rolls to Mon 2020-11-02", () => {
  row("30 days, rolled", days(30), day("2020-10-01", Z), "2020-11-02", "2020-10-31");
});

// canon:z3v9ry — Rules count the law's way
test("16 court days back from Fri 2020-10-30 on the 2020 calendar, Columbus Day then a judicial holiday, is 2020-10-07", () => {
  row("16 court days in 2020", ccp1005, day("2020-10-30", Z), "2020-10-07", "2020-10-08");
});

// canon:z3v9ry — Rules count the law's way
test("30 days plus the 5 mail days from 2020-10-01 is 2020-11-05, not the published 11-06", () => {
  const r = run(
    court({ units: "days", amount: 35, count: "calendar", roll: true, citation: "Code Civ. Proc. §§ 1013(a), 12a" }),
    day("2020-10-01", Z),
  );
  assert.equal(dueOf(r), "2020-11-05");
  assert.notEqual(dueOf(r), "2020-11-06");
});

// canon:z3v9ry — Rules count the law's way
test("30 days then 2 court days counted from day 30 is 2020-11-03, not the published 11-04", () => {
  const thirty = run(days(30, false), day("2020-10-01", Z));
  assert.equal(dueOf(thirty), "2020-10-31");
  const r = run(
    court({ units: "days", amount: 2, count: "business", citation: "Code Civ. Proc. § 1010.6" }),
    thirty.due,
  );
  assert.equal(dueOf(r), "2020-11-03");
  assert.notEqual(dueOf(r), "2020-11-04");
});

// canon:z3v9ry — Rules count the law's way
test("six months from the mailing of a rejection on 2023-11-17 is 2024-05-17", () => {
  row("six months", ruleOf(first(), "claim_suit_after_rejection"), day("2023-11-17", Z), "2024-05-17", "2024-05-18");
});

// canon:z3v9ry — Rules count the law's way
test("a special meeting on Mon 2026-10-19 is timely noticed by noon on Fri 2026-10-16, and 12:01 is late", () => {
  const r = row(
    "special meeting notice",
    ruleOf(first(), "omc_special_meeting_monday"),
    minute("2026-10-19T18:00", Z),
    "2026-10-16T12:00",
    "2026-10-16T12:01",
  );
  assert.equal(r.due.precision, "minute");
});

const cpra = () => ruleOf(first(), "records_response");
const records: [string, string, string, string][] = [
  ["2026-10-05", "2026-10-15", "2026-10-14", "10 days"],
  ["2026-10-01", "2026-10-12", "2026-10-11", "Sunday rolls to Monday"],
  ["2026-09-30", "2026-10-12", "2026-10-10", "Saturday rolls to Monday"],
  ["2026-08-26", "2026-09-08", "2026-09-07", "Saturday, Sunday and Labor Day roll to Tuesday"],
  ["2026-10-02", "2026-10-12", "2026-10-13", "Columbus Day is not a closure"],
];
for (const [from, expected, negative, what] of records) {
  // canon:z3v9ry — Rules count the law's way
  test(`a records request received ${from} is due ${expected} (${what}), on the law's calendar and on the City's practice alike`, () => {
    const r = row(from, cpra(), day(from, Z), expected, negative);
    assert.equal(r.observed[0].due.value, expected);
  });
}

// canon:z3v9ry — Rules count the law's way
test("received Tue 2026-09-15, the law answers Mon 2026-09-28, and the City's practice, Fri 2026-09-25, is answered beside it, labelled", () => {
  const r = row("records, law and practice", cpra(), day("2026-09-15", Z), "2026-09-28", "2026-09-25");
  assert.equal(r.observed.length, 1);
  assert.equal(r.observed[0].label, "observed_practice");
  assert.equal(r.observed[0].closures, "city");
  assert.equal(r.observed[0].due.value, "2026-09-25");
});

const candidates = (d: any): string[] => (d.candidates ?? [d]).map((c: any) => c.value);
const foia = (received: string) => run(ruleOf(first(), "foia_response"), day(received, Z), { level: "federal" });

// The time starts on the day of receipt, or up to ten days later (5 U.S.C. § 552(a)(6)(A)).
// canon:z3v9ry — Rules count the law's way
test("FOIA's 20 working days from Mon 2026-10-05, Columbus Day not counted, is Tue 2026-11-03, or up to Fri 11-13 where the time started later", () => {
  assert.deepEqual(candidates(foia("2026-10-05").due), ["2026-11-03", "2026-11-13"]);
});

// canon:z3v9ry — Rules count the law's way
test("FOIA's 10-working-day extension, Veterans Day not counted, is Wed 2026-11-18, or up to Mon 11-30, its own start being no open question", () => {
  const r = foia("2026-10-05");
  assert.deepEqual(candidates(r.extension.due), ["2026-11-18", "2026-11-30"]);
  assert.deepEqual(r.trace.extension.notes, []);
});

// canon:z3v9ry — Rules count the law's way
test("FOIA from Wed 2026-11-04, Veterans Day and Thanksgiving not counted, is Fri 2026-12-04, or up to Mon 12-14", () => {
  assert.deepEqual(candidates(foia("2026-11-04").due), ["2026-12-04", "2026-12-14"]);
});

// Fri 2026-09-25 closes the courts and not the City, whose own closed days alone its receipt rule goes by.
// Sat 2026-08-01 is a day that the City's receipt rule moves, to Mon 08-03, and that Monday is one that it doesn't. That
// rule is the City's own, and the law counts from receipt. From 2027 the law counts business days and doesn't say whose:
// Fri 2027-02-12 closes the courts and not the City, and no list of the County's is held.
const asked: [string, string, string, string[], string[]][] = [
  ["city", "records_response", "2026-08-01", ["2026-08-11", "2026-08-13"], ["receipt_rule_own"]],
  ["city", "records_response", "2026-08-03", ["2026-08-13"], []],
  ["city", "records_response", "2026-09-25", ["2026-10-05"], []],
  ["county", "records_response", "2026-08-01", ["2026-08-11", "2026-08-12"], ["office_closures_open"]],
  ["county", "records_response", "2026-08-03", ["2026-08-13", "2026-08-14"], ["office_closures_open"]],
  ["county", "records_response", "2026-09-25", ["2026-10-05", "2026-10-06"], ["office_closures_open"]],
  ["city", "records_response", "2027-02-01", ["2027-02-16", "2027-02-17"], ["business_days_open"]],
  [
    "county",
    "records_response",
    "2027-02-01",
    ["2027-02-16", "2027-02-18"],
    ["office_closures_open", "business_days_open"],
  ],
  ["state", "records_response", "2026-08-01", ["2026-08-11", "2026-08-12"], ["office_closures_open"]],
  ["state", "records_response", "2026-08-03", ["2026-08-13", "2026-08-14"], ["office_closures_open"]],
  [
    "unknown",
    "records_response",
    "2026-08-01",
    ["2026-08-11", "2026-08-14"],
    ["receipt_rule_open", "office_closures_open"],
  ],
  ["unknown", "records_response", "2026-08-03", ["2026-08-13", "2026-08-14"], ["office_closures_open"]],
  // Wed 2026-09-09 and Thu 2027-09-09, Admission Day, close the City and not the courts. An office whose own closed days
  // aren't held may be closed on any last day, which is then the next open one.
  ["city", "records_response", "2026-08-30", ["2026-09-10"], ["receipt_rule_own"]],
  ["county", "records_response", "2026-08-30", ["2026-09-09", "2026-09-10"], ["office_closures_open"]],
  ["city", "records_response", "2027-08-25", ["2027-09-10"], []],
  [
    "county",
    "records_response",
    "2027-08-25",
    ["2027-09-08", "2027-09-10"],
    ["office_closures_open", "business_days_open"],
  ],
  ["federal", "foia_response", "2026-08-01", ["2026-08-28", "2026-09-09"], ["start_may_be_later"]],
  ["federal", "foia_response", "2026-08-03", ["2026-08-31", "2026-09-11"], ["start_may_be_later"]],
];
for (const [level, rule, received, expected, notes] of asked) {
  // canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
  // canon:8ghvb1 — Undetermined is a first-class answer
  test(`a request received ${received} by an office whose level is ${level} is due ${expected.join(" to ")}, by ${rule}`, () => {
    const given = ruleOf(first(), rule);
    const r = run(given, day(received, Z), { level });
    assert.deepEqual(candidates(r.due), expected);
    assert.deepEqual(
      r.trace.notes.map((n: any) => n.code),
      notes,
    );
    assert.deepEqual(
      [r.trace.level, r.trace.startDelay?.when, r.trace.startDelay?.citation],
      [level, given.start_delay?.when, given.start_delay?.citation],
    );
  });
}

// A day on which the office itself is closed all day is a holiday for the last day (Code Civ. Proc. §§ 12a(a), 12b), as
// Wed 2026-09-09 is at the City; a suit is filed in court, which is open.
const closing: [string, string, string, string, string?][] = [
  ["claim_presentation_injury", "2026-03-09", "city", "2026-09-10"],
  ["claim_presentation_injury", "2026-03-09", "county", "2026-09-09", "2026-09-10"],
  ["claim_board_action", "2026-07-26", "city", "2026-09-10"],
  ["brown_act_demand_agenda", "2026-08-10", "city", "2026-09-10"],
  ["brown_act_demand_agenda", "2026-08-10", "unknown", "2026-09-09", "2026-09-10"],
  // Fri 2026-09-04 is before a weekend and Labor Day, and the City is closed on none of the four days after them.
  ["claim_board_action", "2026-07-21", "unknown", "2026-09-04", "2026-09-08"],
  ["claim_suit_after_rejection", "2026-03-09", "city", "2026-09-09"],
];
for (const [rule, from, level, expected, later] of closing) {
  // canon:z3v9ry — Rules count the law's way
  test(`the last day of ${rule} from ${from}, at an office whose level is ${level}, is ${expected}${later ? ` or ${later}` : ""}`, () => {
    const r = run(ruleOf(first(), rule), day(from, Z), { level });
    assert.deepEqual(candidates(r.due), later ? [expected, later] : [expected]);
    assert.equal(r.trace.officeClosures?.closures, expected === "2026-09-10" ? "city" : undefined);
  });
}

// 14 days from Wed 2026-09-09 is Wed 09-23, and from Thu 09-10 is Thu 09-24, on which the office may be closed too; Fri
// 09-25 closes the courts, so the next open day is Mon 09-28.
// canon:8ghvb1 — Undetermined is a first-class answer
test("an extension of a last day on which the office may be closed runs to the latest day it may end on", () => {
  const { extension } = run(cpra(), day("2026-08-30", Z), { level: "county" });
  assert.deepEqual(candidates(extension.due), ["2026-09-23", "2026-09-28"]);
});

// The made-up town's office takes requests until 16:30 by its own clock, half an hour ahead of the place's. Tue 03-17 is
// closed, and Sundays alone are the weekend.
// canon:exh7c2 — Every world date-time is held with its precision and its zone
// canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
test("a cutoff, and the day of receipt, go by the clock of the office's own zone, and are undetermined where the profiles disagree on it", () => {
  const ST_JOHNS = "America/St_Johns";
  const j = port();
  j.view.action_kinds.find((k: any) => k.kind === "records_request").venue.time_zone = { value: ST_JOHNS };
  const asked = (at: string, extra: any, of = j) =>
    evaluateRule({ rule: ruleOf(of, "records_answer"), anchor: minute(at, HFX), jurisdiction: of, ...extra });
  const late = asked("2026-03-16T16:15", { level: "city" });
  assert.deepEqual([dueOf(late), late.trace.officeZone], ["2026-03-24", ST_JOHNS]);
  assert.equal(dueOf(asked("2026-03-16T15:55", { level: "city" })), "2026-03-23");
  const examiner = { level: "county", office: "Examiner of Accounts" };
  assert.equal(dueOf(asked("2026-03-17T23:45", examiner)), "2026-03-24");
  assert.equal(dueOf(asked("2026-03-17T23:15", examiner)), "2026-03-23");
  const at = "action_kinds[records_request].venue.time_zone";
  const apart = { ...j, conflicts: [{ code: "action_kinds", at, values: [] }] };
  assert.deepEqual(asked("2026-03-16T16:15", { level: "city" }, apart).why, {
    code: "receipt_withheld",
    fills: { at },
  });
  // A whole day has no time of day for a clock to move, however it is written.
  const whole = { ...examiner, anchor: edtf("2026-03-16", HFX) };
  assert.equal(dueOf(asked("2026-03-16T12:00", whole)), dueOf(asked("2026-03-16T12:00", examiner)));
  // Another body's office of the same role says nothing of this one's zone, and its own does.
  const zoneOf = (body: string) => ({
    ...j,
    conflicts: [{ code: "counterparties", at: `counterparties[Examiner of Accounts/${body}].time_zone`, values: [] }],
  });
  assert.equal(dueOf(asked("2026-03-17T23:15", examiner, zoneOf("Another Body"))), "2026-03-23");
  const { body } = j.view.counterparties.find((c: any) => c.role === "Examiner of Accounts");
  assert.equal(asked("2026-03-17T23:15", examiner, zoneOf(body)).why.code, "receipt_withheld");
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("where the profiles disagree on an office's zone or its hours, its close of business is told as withheld, and never as not held", () => {
  const j = port();
  const clerk = j.view.counterparties.find((c: any) => c.role === "Town Clerk");
  const rule = { ...ruleOf(j, "claim_notice"), due_at: "close_of_business" };
  for (const fact of ["time_zone", "hours"]) {
    const at = `counterparties[Town Clerk/${clerk.body}].${fact}`;
    const r = evaluateRule({
      rule,
      anchor: day("2026-03-16", HFX),
      jurisdiction: { ...j, conflicts: [{ code: "counterparties", at: at, values: [] }] as any },
      level: "city",
      office: "Town Clerk",
    });
    assert.deepEqual(r.trace.notes, [{ code: "close_of_business_withheld", fills: { at } }]);
    assert.equal(r.due.precision, "day");
  }
});

// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
test("the practice held beside the records rule is the City's, so the County has none, and for an office of unknown level it is undetermined", () => {
  for (const [level, practices] of [
    ["county", []],
    ["unknown", [["city", undefined, "practice_unstated"]]],
  ]) {
    const r = run(cpra(), day("2026-09-15", Z), { level });
    assert.deepEqual(candidates(r.due), ["2026-09-28", "2026-09-29"]);
    assert.deepEqual(
      (r.observed ?? []).map((o: any) => [o.closures, o.due, o.why.code]),
      practices,
    );
  }
  const practice = (rule: string, received: string, level: string) =>
    run(ruleOf(first(), rule), day(received, Z), { level }).observed.map((o: any) => [o.closures, candidates(o.due)]);
  assert.deepEqual(practice("records_response", "2026-08-01", "city"), [["city", ["2026-08-13"]]]);
  assert.deepEqual(
    practice("foia_appeal_response", "2026-08-03", "unknown"),
    practice("foia_appeal_response", "2026-08-03", "federal"),
    "the kind's law binds federal bodies alone, so the office is one",
  );
});

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("a practice that the profiles disagree on is undetermined for each office it may be of, and none is told for another", () => {
  const j: any = first();
  const { observed, ...rule } = cpra();
  const values = [observed, { ...observed, bodies: ["city", "county"] }].map((value) => ({ profile: "p", value }));
  j.conflicts = [{ code: "x", at: "deadlines[records_response/records_request].observed", values }];
  for (const [level, told, due] of [
    ["city", [["city", "practice_withheld"]], ["2026-09-28"]],
    ["state", undefined, ["2026-09-28", "2026-09-29"]],
  ] as const) {
    const r: any = evaluateRule({ rule, anchor: day("2026-09-15", Z), jurisdiction: j, level } as any);
    assert.deepEqual(candidates(r.due), due);
    assert.deepEqual(
      r.observed?.map((o: any) => [o.closures, o.why.code]),
      told,
    );
  }
});

// canon:z3v9ry — Rules count the law's way
test("72 hours before a regular meeting on Tue 2026-10-20 18:00 is Sat 2026-10-17 18:00, not 18:01", () => {
  const r = row(
    "72 hours",
    ruleOf(first(), "agenda_posting_regular"),
    minute("2026-10-20T18:00", Z),
    "2026-10-17T18:00",
    "2026-10-17T18:01",
  );
  assert.equal(r.due.precision, "minute");
});

// canon:z3v9ry — Rules count the law's way
test("48 business hours before Wed 2026-10-14 18:00 is Mon 2026-10-12 18:00, Columbus Day not being a City holiday", () => {
  row(
    "48 business hours",
    ruleOf(first(), "omc_special_meeting_notice"),
    minute("2026-10-14T18:00", Z),
    "2026-10-12T18:00",
    "2026-10-09T18:00",
  );
});
