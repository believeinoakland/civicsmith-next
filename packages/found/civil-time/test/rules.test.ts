// Time rules, basis kinds, overdue, spans and traces, against the first profile's jurisdiction and the test
// profile's, on the profiles' own facts. The test profile's weekend is Sunday alone, so no answer below can come from
// an assumed weekend.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type OwnDays, type Reason, runtimeVersions } from "../contract.ts";
import {
  compare,
  day,
  due,
  edtf,
  ev,
  evaluateRule,
  first,
  firstUncovered2027,
  HFX,
  LA,
  localDay,
  minute,
  overdueOn,
  port,
  ruleOf,
  span,
  val,
} from "./support.ts";

const custom = (over: any) => ({
  rule: "custom",
  applies_to: "claim",
  starts: "act",
  citation: "a test citation",
  status: "researched",
  basis: "2026-10-05",
  ...over,
});
const run = (j: any, rule: any, anchor: any, extra: any = {}) =>
  evaluateRule({ rule, anchor, jurisdiction: j, level: "city", ...extra });
const pick = (r: any) => {
  assert.ok(r && Number.isInteger(r.min), JSON.stringify(r));
  assert.ok(r.trace);
  return [r.min, r.max];
};

// canon:z3v9ry — Rules count the law's way
test("a day count excludes the first day and includes the last, forward and backward; calendar skips nothing, business skips every closed day", () => {
  const v = first();
  const t = port();
  assert.equal(val(ev(v, "records_response", day("2026-10-05", LA))), "2026-10-15");
  // Weekend Sunday, 03-17 (Harbour Day) on the town list: Fri 13, Sat 14, Mon 16, Wed 18, Thu 19.
  const r = ev(t, "records_answer", day("2026-03-12", HFX));
  assert.equal(val(r), "2026-03-19");
  assert.deepEqual(r.trace.skipped, [
    { day: "2026-03-15", why: "weekend", weekday: "sun" },
    { day: "2026-03-17", why: "closure", name: "Harbour Day", list: "town" },
  ]);
  const back = run(
    t,
    custom({ units: "days", amount: 3, count: "business", direction: "backward", closures: "town" }),
    day("2026-03-19", HFX),
  );
  assert.equal(val(back), "2026-03-14");
  const cal = run(t, custom({ units: "days", amount: 5, count: "calendar", closures: "town" }), day("2026-03-12", HFX));
  assert.equal(val(cal), "2026-03-17");
  assert.deepEqual(cal.trace.skipped, []);
});

// canon:88e4xr — The engine takes a view of the jurisdiction and answers in local days, periods and validity
test("with no closure list named, a count reads the entries for every office and those naming the office; with one, that list alone", () => {
  const v = first();
  const one = custom({ units: "days", amount: 1, count: "business" });
  // Friday 2026-06-19 is on the City offices' list, not on the State Controller's.
  assert.equal(val(run(v, one, day("2026-06-18", LA), { office: "City Council" })), "2026-06-22");
  assert.equal(val(run(v, one, day("2026-06-18", LA), { office: "State Controller" })), "2026-06-19");
  assert.equal(val(run(v, one, day("2026-09-24", LA), { office: { venue: "records_petition" } })), "2026-09-28");
  const none = run(v, one, day("2026-11-10", LA), { office: "Civil Grand Jury" });
  assert.equal(none.undetermined, true);
  assert.equal(none.code, "calendar_uncovered");
  assert.equal(
    val(run(v, { ...one, closures: "federal" }, day("2026-10-09", LA), { office: "City Council" })),
    "2026-10-13",
  );
  const t = port();
  assert.equal(
    val(run(t, one, day("2026-08-13", HFX), { office: "Town Clerk" })),
    "2026-08-15",
    "Fri 14 is the Clerk's records day",
  );
  assert.equal(val(run(t, one, day("2026-08-13", HFX), { office: "Selectboard" })), "2026-08-14");
});

// canon:88e4xr — The engine takes a view of the jurisdiction and answers in local days, periods and validity
test("the weekend is never assumed: with none held, a business count or a roll is undetermined with why, and a calendar count without a roll is not", () => {
  for (const make of [first, port]) {
    const v = make();
    delete v.view.weekend;
    const zone = v.view.time_zone.value;
    const b = run(v, custom({ units: "days", amount: 3, count: "business" }), day("2026-10-05", zone));
    assert.equal(b.undetermined, true);
    assert.deepEqual(b.why, { code: "weekend_counting_absent", fills: {} });
    assert.equal(
      run(v, custom({ units: "days", amount: 3, count: "calendar", roll: true }), day("2026-10-05", zone)).undetermined,
      true,
    );
    assert.equal(
      run(v, custom({ units: "business_hours", amount: 3 }), minute("2026-10-05T10:00", zone)).undetermined,
      true,
    );
    assert.equal(
      val(run(v, custom({ units: "days", amount: 3, count: "calendar" }), day("2026-10-05", zone))),
      "2026-10-08",
    );
  }
});

// canon:z3v9ry — Rules count the law's way
test("a closed last day rolls forward to the next open day or backward to the previous; with no roll the last day stands", () => {
  const v = first();
  const r = ruleOf(v, "records_response");
  assert.equal(val(run(v, r, day("2026-10-01", LA))), "2026-10-12");
  assert.equal(val(run(v, { ...r, roll: undefined }, day("2026-10-01", LA))), "2026-10-11");
  // Backward: 7 days before Mon 09-07 is Mon 08-31 (court vacation), then Sun 08-30 (weekend), then Sat 08-29.
  const t = ev(port(), "filing_reply", day("2026-09-07", HFX));
  assert.equal(val(t), "2026-08-29");
  assert.deepEqual(
    t.trace.roll[0].passed.map((p: any) => p.day),
    ["2026-08-31", "2026-08-30"],
  );
  assert.equal(val(ev(port(), "appeal_window", day("2026-06-30", HFX))), "2026-09-01");
});

// canon:z3v9ry — Rules count the law's way
test("a statutory period rolls on the closures its law names, and a practice calendar is answered beside it, labelled, never as the rule", () => {
  const v = first();
  const r = ev(v, "records_response", day("2026-09-15", LA));
  assert.equal(r.due.value, "2026-09-28");
  assert.equal(r.trace.closures, "judicial");
  assert.deepEqual(
    r.observed.map((o: any) => [o.label, o.closures, o.due.value]),
    [["observed_practice", "city", "2026-09-25"]],
  );
  const t = port();
  const o = ev(t, "records_answer", day("2026-12-21", HFX));
  assert.deepEqual(
    [o.due.value, o.observed[0].closures, o.observed[0].due.value],
    ["2026-12-28", "court", "2026-12-29"],
  );
  const p = run(t, { ...ruleOf(t, "records_answer"), observed: undefined }, day("2026-12-21", HFX), {
    practice: "court",
  });
  assert.equal(p.due.value, "2026-12-28");
  assert.equal(p.observed[0].label, "observed_practice");
  assert.equal(p.observed[0].due.value, "2026-12-29");
});

// canon:z3v9ry — Rules count the law's way
test("hours count clock hours from the anchor's instant, forward or backward, across a daylight-saving change, and never roll", () => {
  const v = first();
  const h = (amount: number, direction: string, anchor: any) =>
    run(v, custom({ units: "hours", amount, direction }), anchor);
  assert.equal(val(h(24, "forward", minute("2026-11-01T00:00", LA))), "2026-11-01T23:00", "the 25-hour day");
  assert.equal(val(h(24, "backward", minute("2026-03-09T00:00", LA))), "2026-03-07T23:00", "the 23-hour day");
  const sat = h(72, "backward", minute("2026-10-20T18:00", LA));
  assert.equal(val(sat), "2026-10-17T18:00");
  assert.deepEqual(sat.trace.roll, [], "an hours due on a Saturday stands");
  assert.equal(sat.due.precision, "minute");
  assert.equal(h(24, "forward", day("2026-10-20", LA)).code, "anchor_undetermined");
});

// canon:z3v9ry — Rules count the law's way
test("business hours count only the hours of days not closed, forward and backward, on the rule's closure list", () => {
  const t = port();
  // 16 business hours back from Mon 03-16 10:00: Mon 10 h, Sun skipped, Sat 6 h.
  assert.equal(val(ev(t, "harbour_notice", minute("2026-03-16T10:00", HFX))), "2026-03-14T18:00");
  const fwd = run(t, { ...ruleOf(t, "harbour_notice"), direction: "forward" }, minute("2026-03-14T20:00", HFX));
  assert.equal(val(fwd), "2026-03-16T12:00");
  assert.deepEqual(
    fwd.trace.skipped.map((s: any) => s.day),
    ["2026-03-15"],
  );
  assert.equal(val(ev(t, "harbour_notice", minute("2026-03-18T06:00", HFX))), "2026-03-16T14:00");
  assert.equal(
    val(ev(first(), "omc_special_meeting_notice", minute("2026-09-09T18:00", LA))),
    "2026-09-04T00:00",
    "Admission Day and Labor Day skipped",
  );
});

// canon:z3v9ry — Rules count the law's way
test("an extension counts from the original due as the rule counts, and where its start is left open gives both candidates", () => {
  const v = first();
  assert.equal(ev(v, "foia_appeal_response", day("2026-10-05", LA)).extension.due.value, "2026-11-18");
  // Day 10 is 09-25 (Native American Day), rolled to 09-28; 14 more from either is 10-09 or 10-12.
  const r = ev(v, "records_response", day("2026-09-15", LA));
  assert.deepEqual(
    r.extension.due.candidates.map((c: any) => c.value),
    ["2026-10-09", "2026-10-12"],
  );
  assert.ok(r.trace.extension.notes.some((n: any) => n.code === "extension_start_open"));
  assert.equal(ev(v, "records_response", day("2026-10-05", LA)).extension.due.value, "2026-10-29");
  const t = ev(port(), "records_answer", day("2026-03-09", HFX));
  assert.equal(t.due.value, "2026-03-14");
  assert.equal(t.extension.due.value, "2026-03-21");
  assert.equal(t.extension.citation, "Test Stat. § 1.141");
});

// canon:z3v9ry — Rules count the law's way
test("a month or year period lands on the same day of the month, and with no such day gives the month's last day and the next month's first", () => {
  const v = first();
  const m = (amount: number, units = "months") => custom({ units, amount });
  const cands = (r: any) => r.due.candidates.map((c: any) => c.value);
  assert.equal(val(run(v, m(6), day("2026-04-17", LA))), "2026-10-17");
  assert.deepEqual(cands(run(v, m(6), day("2026-08-31", LA))), ["2027-02-28", "2027-03-01"]);
  assert.deepEqual(cands(run(v, m(1), day("2028-01-31", LA))), ["2028-02-29", "2028-03-01"]);
  assert.deepEqual(cands(run(v, m(1, "years"), day("2024-02-29", LA))), ["2025-02-28", "2025-03-01"]);
  assert.deepEqual(cands(run(v, { ...m(3), direction: "backward" }, day("2026-05-31", LA))), [
    "2026-02-28",
    "2026-03-01",
  ]);
  assert.deepEqual(cands(run(port(), m(2), day("2026-07-31", HFX))), ["2026-09-30", "2026-10-01"]);
  assert.equal(ev(port(), "appeal_window", day("2026-06-29", HFX)).due.value, "2026-08-29");
});

// canon:z3v9ry — Rules count the law's way
test("tolled days are not counted, and a rule due by close of business is due at the governing office's close, or on the day with why", () => {
  const v = first();
  const r = ev(v, "records_response", day("2026-10-05", LA), { tolled: [{ from: "2026-10-07", to: "2026-10-09" }] });
  assert.equal(r.due.value, "2026-10-19");
  assert.deepEqual(
    r.trace.skipped.filter((s: any) => s.why === "tolled").map((s: any) => s.day),
    ["2026-10-07", "2026-10-08", "2026-10-09"],
  );
  assert.equal(
    ev(v, "records_response", day("2026-10-05", LA), { tolled: [{ from: "2026-10-09", to: "2026-10-07" }] }).refused,
    "date_invalid",
  );
  const t = port();
  assert.deepEqual(ev(t, "registry_answer", day("2026-10-05", HFX), { office: "Town Clerk" }).due, {
    value: "2026-10-09T12:00",
    precision: "minute",
    zone: HFX,
  });
  const sat = ev(t, "registry_answer", day("2026-10-06", HFX), { office: "Town Clerk" });
  assert.deepEqual(sat.due, { value: "2026-10-10", precision: "day", zone: HFX });
  assert.ok(sat.trace.notes.some((n: any) => n.code === "close_of_business_no_opening" && n.fills.weekday === "sat"));
  assert.equal(ev(t, "claim_notice", day("2026-01-05", HFX)).due.value, "2026-04-06");
  assert.equal(
    ev(t, "claim_notice", day("2026-01-05", HFX), { tolled: [{ from: "2026-03-01", to: "2026-03-03" }] }).due.value,
    "2026-04-08",
  );
  const cob = custom({ units: "days", amount: 2, count: "business", due_at: "close_of_business" });
  assert.equal(val(run(v, cob, day("2026-10-05", LA), { office: "City Auditor" })), "2026-10-07T17:00");
  const none = run(v, cob, day("2026-10-05", LA), { office: "City Council" });
  assert.equal(none.due.value, "2026-10-07");
  assert.ok(none.trace.notes.some((n: any) => n.code === "close_of_business_no_hours"));
  assert.equal(
    val(run(v, { ...cob, due_at: "09:30" }, day("2026-10-05", LA), { office: "City Council" })),
    "2026-10-07T09:30",
  );
});

// canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
// canon:5b1j8k — The local day is taken from an instant and a zone
test("the anchor counts from its local day in the governing zone; after a channel's cutoff from the next open day; a closed day moves only under a receipt rule", () => {
  const v = first();
  // 2026-10-06T05:00Z is 22:00 on 10-05 in the jurisdiction's zone.
  assert.equal(ev(v, "records_response", "2026-10-06T05:00:00Z").due.value, "2026-10-15");
  const sun = ev(v, "records_response", day("2026-10-04", LA));
  assert.deepEqual(
    sun.due.candidates.map((c: any) => c.value),
    ["2026-10-14", "2026-10-15"],
    "the City's receipt rule is its own, and the law counts from receipt",
  );
  assert.equal(sun.trace.receipt.to, "2026-10-05");
  const t = port();
  assert.equal(ev(t, "records_answer", minute("2026-03-12T16:29", HFX)).due.value, "2026-03-19");
  const late = ev(t, "records_answer", minute("2026-03-12T16:31", HFX));
  assert.equal(late.due.value, "2026-03-20");
  assert.deepEqual([late.trace.cutoff.from, late.trace.cutoff.to], ["2026-03-12", "2026-03-13"]);
  assert.equal(ev(t, "records_answer", day("2026-03-15", HFX)).due.value, "2026-03-23");
  assert.equal(ev(t, "records_answer", day("2026-03-17", HFX)).due.value, "2026-03-24");
  const unsaid = port();
  delete unsaid.view.action_kinds.find((k: any) => k.kind === "records_request").venue.bodies;
  assert.deepEqual(
    ev(unsaid, "records_answer", day("2026-03-17", HFX)).due.candidates.map((c: any) => c.value),
    ["2026-03-23", "2026-03-24"],
    "a venue that doesn't say whom it is for leaves both days",
  );
  assert.equal(
    val(run(t, custom({ units: "days", amount: 1, count: "calendar" }), minute("2026-03-14T23:00", HFX))),
    "2026-03-15",
  );
  assert.equal(
    val(run(t, custom({ units: "days", amount: 1, count: "business", closures: "town" }), day("2026-03-15", HFX))),
    "2026-03-16",
  );
  assert.equal(ev(v, "omc_special_meeting_monday", minute("2026-10-20T18:00", LA)).code, "rule_not_applicable");
  assert.equal(val(ev(t, "notice_of_sitting_friday", minute("2026-10-09T19:00", HFX))), "2026-10-07T15:00");
  assert.equal(ev(t, "notice_of_sitting_friday", minute("2026-10-08T19:00", HFX)).code, "rule_not_applicable");
});

// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
// canon:n7366c — For each local fact the system answers its status and the value that governs on this copy
test("a disputed or unreadable calendar entry makes the count undetermined, and a correction counted on is stated with who and when", () => {
  const v = first();
  const st =
    (status: string, extra: any = {}) =>
    () => ({ status, ...extra });
  // Every list is so read here, and the City's, by which its day of receipt is told, is the first that is needed.
  const dis = ev(v, "records_response", day("2026-10-01", LA), { factOf: st("disputed") });
  assert.equal(dis.code, "fact_disputed");
  assert.deepEqual(dis.why, { code: "list_disputed", fills: { list: "city", year: "2026", offices: "" } });
  const abs = ev(v, "records_response", day("2026-10-01", LA), { factOf: st("absent", { why: "read_failed" }) });
  assert.equal(abs.code, "fact_absent");
  assert.deepEqual(abs.why, {
    code: "list_cannot_read_why",
    fills: { list: "city", year: "2026", offices: "", why: "read_failed" },
  });
  const bare = ev(v, "records_response", day("2026-10-01", LA), { factOf: st("absent") });
  assert.deepEqual(bare.why, { code: "list_cannot_read", fills: { list: "city", year: "2026", offices: "" } });
  assert.equal(ev(v, "records_response", day("2026-10-01", LA), { factOf: () => null }).code, "fact_absent");
  const fixed = [{ date: "2026-10-12", name: "corrected in" }];
  const cor = ev(v, "records_response", day("2026-09-30", LA), {
    factOf: st("corrected", { value: fixed, by: "a member", at: "2026-10-02" }),
  });
  assert.equal(cor.due.value, "2026-10-13", "the corrected list governs");
  assert.ok(
    cor.trace.calendar.notes.some(
      (n: any) =>
        n.code === "calendar_corrected" &&
        n.fills.by === "a member" &&
        n.fills.at === "2026-10-02" &&
        n.fills.year === "2026",
    ),
  );
  const un = ev(v, "records_response", day("2026-10-01", LA), { factOf: st("unconfirmed") });
  assert.equal(un.due.value, "2026-10-12");
  assert.ok(un.trace.calendar.notes.some((n: any) => n.code === "calendar_unconfirmed"));
});

// canon:n7366c — For each local fact the system answers its status and the value that governs on this copy
test("a correction governs whenever the reader says the governing value is one, whatever the status reads now, and never otherwise", () => {
  const v = first();
  const st =
    (status: string, extra: any = {}) =>
    () => ({ status, ...extra });
  const fixed = [{ date: "2026-10-12", name: "corrected in" }];
  for (const status of ["confirmed", "unconfirmed"]) {
    const r = ev(v, "records_response", day("2026-09-30", LA), {
      factOf: st(status, { corrected: true, value: fixed }),
    });
    assert.equal(r.due.value, "2026-10-13", `the confirmed correction governs (${status})`);
    assert.ok(r.trace.calendar.notes.some((n: any) => n.code === "correction_governs" && n.fills.status === status));
    assert.ok(r.trace.calendar.entries.some((e: any) => e.governs === "correction" && e.status === status));
  }
  const whole = ev(v, "records_response", day("2026-09-30", LA), {
    factOf: st("confirmed", { corrected: true, value: { year: 2026, days: fixed } }),
  });
  assert.equal(whole.due.value, "2026-10-13", "a correction given as the whole entry governs by its days");
  const notCorr = ev(v, "records_response", day("2026-09-30", LA), {
    factOf: st("confirmed", { corrected: false, value: fixed }),
  });
  assert.equal(notCorr.due.value, "2026-10-12", "a profile value is not a correction: the view's days govern");
  assert.ok(!notCorr.trace.calendar.entries.some((e: any) => e.governs));
  assert.equal(
    ev(v, "records_response", day("2026-09-30", LA), { factOf: st("disputed", { corrected: true, value: fixed }) })
      .code,
    "fact_disputed",
    "a dispute after a correction is still undetermined",
  );
});

// canon:9d0fng — Where a source leaves an extension's start open, both readings are counted and the due date is uncertain
test("a rule whose text changes is counted by the text its time starts under, and by both where the time runs across the day", () => {
  const t = port();
  const base = custom({
    units: "days",
    amount: 5,
    count: "calendar",
    closures: "town",
    extension: { days: 4, count: "calendar", when: "by notice" },
    observed: { closures: "court", bodies: ["city"], status: "researched", basis: "TEST" },
  });
  const later = { count: "business", extension: { days: 4, count: "business", when: "by notice" }, citation: "later" };
  const rule = { ...base, amended: { from: "2026-03-16", ...later } };
  const on = (value: string) => run(t, rule, day(value, HFX));
  const days = (d: any) => (d.candidates ?? [d]).map((c: any) => c.value);
  const plain = (r: any, value: string) => run(t, r, day(value, HFX));

  // The town is closed on Sundays and on 03-17. From 03-16, five business days: 18, 19, 20, 21, 23.
  assert.deepEqual(on("2026-03-16"), plain({ ...base, ...later }, "2026-03-16"));
  assert.deepEqual(days(on("2026-03-16").due), ["2026-03-23"]);
  assert.equal(on("2026-03-16").trace.citation, "later");
  assert.deepEqual(on("2026-03-02"), plain(base, "2026-03-02"), "ended with its extension before the change");

  // From 03-12: five days end on 03-17; five business days are 13, 14, 16, 18, 19.
  const across = on("2026-03-12");
  assert.deepEqual(days(across.due), ["2026-03-17", "2026-03-19"]);
  assert.deepEqual(days(across.extension.due), ["2026-03-21", "2026-03-24"]);
  assert.deepEqual(across.trace.notes, [{ code: "rule_amended_open", fills: { from: "2026-03-16" } }]);
  assert.deepEqual([across.trace.citation, across.trace.amended.citation], ["a test citation", "later"]);
  assert.equal(across.observed[0].due.candidates.length, 2);
  assert.equal(overdueOn({ due: across, at: "2026-03-18T12:00:00Z", side: "body" }).code, "possibly_overdue");

  // From 03-09 the five days end on 03-14, before the change, and only the extension runs across it:
  // four business days more are 16, 18, 19, 20.
  const extended = on("2026-03-09");
  assert.deepEqual(days(extended.due), ["2026-03-14"]);
  assert.deepEqual(days(extended.extension.due), ["2026-03-18", "2026-03-20"]);

  // An anchor that spans the day is counted by both.
  assert.deepEqual(days(run(t, rule, edtf("2026-03-14/2026-03-16", HFX)).due), ["2026-03-19", "2026-03-23"]);
  for (const amended of ["2026-03-16", {}, { from: "2026-02-30" }]) {
    const r = run(t, { ...base, amended }, day("2026-03-12", HFX));
    assert.deepEqual([r.code, r.field, r.why.code], ["rule_invalid", "amended", "rule_amended"]);
  }
});

// canon:9d0fng — Where a source leaves an extension's start open, both readings are counted and the due date is uncertain
test("a records request is answered in calendar days until the law changes, in business days after it, and between the two across it", () => {
  const v = first();
  v.view.holidays.push({
    year: 2027,
    list: "city",
    days: [{ date: "2027-01-01", name: "New Year's Day" }],
    citation: "a test list",
  });
  assert.equal(val(ev(v, "records_response", day("2026-12-01", LA))), "2026-12-11");
  assert.equal(val(ev(v, "records_response", day("2027-01-04", LA))), "2027-01-19", "the 18th is a closure");
  const across = ev(v, "records_response", day("2026-12-23", LA));
  assert.deepEqual(
    across.due.candidates.map((c: any) => c.value),
    ["2027-01-04", "2027-01-08"],
  );
});

// canon:xxheea — A time rule is profile data with a citation, a status and a confirmation horizon, taken from a primary source
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
test("an uncovered year, a withheld fact, an unmeasured basis, an undetermined anchor and a rule form not counted are each undetermined with why", () => {
  const v = first();
  const y = ev(firstUncovered2027(), "records_response", day("2026-12-28", LA));
  assert.equal(y.code, "calendar_uncovered");
  assert.deepEqual(y.why, { code: "uncovered_list", fills: { list: "judicial", year: "2027" } });
  assert.equal(y.trace.rule, "records_response", "the head of the trace rides with an undetermined count");
  const c = first();
  delete c.view.weekend;
  c.conflicts = [{ code: "weekend", at: "weekend", values: [] }];
  assert.equal(ev(c, "records_response", day("2026-10-01", LA)).code, "fact_withheld");
  assert.equal(
    run(v, custom({ units: "days", amount: 1, count: "calendar", basis: "UNMEASURED" }), day("2026-10-01", LA)).code,
    "unmeasured",
  );
  const why: Reason = { code: "end_unstated", fills: {} };
  const anchored = ev(v, "records_response", { undetermined: true, code: "not_settled", why });
  assert.equal(anchored.code, "anchor_undetermined");
  assert.deepEqual(anchored.why, why, "the anchor's own reason is passed on as given");
  assert.equal(ev(v, "records_response", edtf("2026-10/..", LA)).code, "anchor_undetermined");
  for (const [over, field] of [
    [{ units: "weeks", amount: 1 }, "units"],
    [{ units: "days", amount: 0, count: "calendar" }, "amount"],
    [{ units: "days", amount: 1.5, count: "calendar" }, "amount"],
    [{ units: "days", amount: 1, count: "court" }, "count"],
    [{ units: "days", amount: 1 }, "count"],
    [{ units: "hours", amount: 1, count: "calendar" }, "count"],
    [{ units: "days", amount: 1, count: "calendar", direction: "sideways" }, "direction"],
    [{ units: "days", amount: 1, count: "calendar", roll: "yes" }, "roll"],
    [{ units: "days", amount: 1, count: "calendar", due_at: "noon" }, "due_at"],
    [{ units: "days", amount: 1, count: "calendar", extension: { days: 0 } }, "extension"],
  ] as const) {
    const r = run(v, custom(over), day("2026-10-01", LA));
    assert.equal(r.code, "rule_invalid", field);
    assert.equal(r.field, field);
  }
  assert.equal(
    run(v, custom({ units: "days", amount: 1, count: "calendar", computation: "nope" }), day("2026-10-01", LA)).code,
    "fact_absent",
  );
  const odd = first();
  odd.view.computation = [{ key: "ccp_12", rule: "include_both" }];
  assert.equal(ev(odd, "records_response", day("2026-10-01", LA)).code, "rule_invalid");
  assert.equal(
    run(v, custom({ units: "days", amount: 1, count: "business", closures: "lunar" }), day("2026-10-01", LA)).code,
    "fact_absent",
  );
});

// canon:84kats — An imprecise date is held as a band, graded, and never guessed
test("an uncertain due is its earliest and latest candidates, from a band anchor", () => {
  const r = ev(first(), "records_response", edtf("2026-10", LA));
  // 10-01 gives 10-12; 10-31, a Saturday, is received Monday 11-02 under the venue's receipt rule, giving 11-12.
  assert.deepEqual(
    r.due.candidates.map((c: any) => c.value),
    ["2026-10-12", "2026-11-12"],
  );
  for (const c of r.due.candidates) assert.equal(c.precision, "day");
  const t = ev(port(), "records_answer", edtf("2026-03-12/2026-03-13", HFX));
  assert.deepEqual(
    t.due.candidates.map((c: any) => c.value),
    ["2026-03-19", "2026-03-20"],
  );
});

// canon:f1g411 — Every due date carries its basis kind from the start
test("a due date carries its basis kind; law sets only a rule's; a dependency moves with the event it precedes", () => {
  const v = first();
  const rule = due({
    basis: "rule",
    rule: ruleOf(v, "records_response"),
    anchor: day("2026-10-05", LA),
    jurisdiction: v,
    level: "city",
  });
  assert.deepEqual([rule.due.value, rule.basisKind, rule.lawSet], ["2026-10-15", "rule", true]);
  assert.ok(rule.trace);
  const com = due({ basis: "commitment", date: day("2026-11-01", LA), citation: "the body's letter of 2026-10-02" });
  assert.deepEqual(
    [com.due.value, com.basisKind, com.lawSet, com.trace.citation],
    ["2026-11-01", "commitment", false, "the body's letter of 2026-10-02"],
  );
  const win = due({ basis: "window", date: day("2026-11-03", LA) });
  assert.deepEqual([win.basisKind, win.lawSet], ["window", false]);
  const dep = (meeting: string) =>
    due({
      basis: "dependency",
      precedes: day(meeting, LA),
      lead: 7,
      why: "comments before the hearing",
      jurisdiction: v,
    });
  assert.deepEqual([dep("2026-10-20").due.value, dep("2026-10-27").due.value], ["2026-10-13", "2026-10-20"]);
  assert.equal(dep("2026-10-20").lawSet, false);
  const bus = due({
    basis: "dependency",
    precedes: day("2026-03-18", HFX),
    lead: { amount: 3, count: "business", closures: "town" },
    why: "papers before the hearing",
    jurisdiction: port(),
  });
  assert.equal(bus.due.value, "2026-03-13", "Mon 16, Sat 14, Fri 13 (Tue 17 and Sun 15 closed)");
  assert.equal(bus.trace.why, "papers before the hearing", "a dependency says why");
  const undet = due({
    basis: "rule",
    rule: ruleOf(v, "records_response"),
    anchor: day("2026-12-28", LA),
    jurisdiction: firstUncovered2027(),
    level: "city",
  });
  assert.deepEqual([undet.undetermined, undet.basisKind, undet.lawSet], [true, "rule", true]);
});

// canon:f1g411 — Every due date carries its basis kind from the start
// canon:fgdedr — Only a rule may be called a deadline the law sets
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
test("a day that an order states is a rule's with its citation and nothing counted; a report's, a contract's and the body's own, no law's, are told apart", () => {
  const date = day("2026-10-30", LA);
  const order = due({ basis: "rule", statedBy: "law", date, citation: "Order of 2 October 2026, paragraph 4" });
  assert.deepEqual(order, {
    due: date,
    basisKind: "rule",
    lawSet: true,
    statedBy: "law",
    trace: {
      basisKind: "rule",
      statedBy: "law",
      date,
      citation: "Order of 2 October 2026, paragraph 4",
      runtime: runtimeVersions(),
    },
  });
  const report = due({ basis: "commitment", statedBy: "report", date, citation: "Recommendation 3" });
  const contract = due({ basis: "commitment", statedBy: "contract", date, citation: "Franchise, section 4.2" });
  const own = due({ basis: "commitment", date, citation: "the body's letter" });
  assert.deepEqual(
    [report, contract, own].map((one) => [
      one.basisKind,
      one.lawSet,
      one.statedBy,
      one.trace.statedBy,
      one.trace.citation,
    ]),
    [
      ["commitment", false, "report", "report", "Recommendation 3"],
      ["commitment", false, "contract", "contract", "Franchise, section 4.2"],
      ["commitment", false, "body", "body", "the body's letter"],
    ],
  );
  // One whose day can't be read is still told as what sets it.
  const unread = due({ basis: "rule", statedBy: "law", date: day("2026-02-30", LA), citation: "Order" });
  assert.deepEqual(
    [unread.refused, unread.basisKind, unread.lawSet, unread.statedBy],
    ["date_invalid", "rule", true, "law"],
  );
});

// canon:f1g411 — Every due date carries its basis kind from the start
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
test("a number of days that a text itself gives is told as whose it is; a last day that is closed, or may be, leaves a later one open, with no end where the closed days aren't held", () => {
  const five = { days: 5, count: "calendar" } as const;
  const [report, law] = [
    { basis: "commitment", statedBy: "report" } as const,
    { basis: "rule", statedBy: "law" } as const,
  ];
  const own = (set: typeof report | typeof law | { basis: "commitment" }, from: string, after: OwnDays = five) =>
    due({ ...set, after, from: day(from, LA), citation: "Section 4", jurisdiction: first(), office: "City Council" });
  const told = (one: any) => [one.basisKind, one.lawSet, one.statedBy, one.trace.statedBy ?? null];
  const days = (one: any) => ("candidates" in one.due ? one.due.candidates : [one.due]).map((d: any) => d.value);
  const notes = (one: any) => one.trace.notes.map((n: any) => [n.code, n.fills.from, n.fills.to]);

  // Monday 26 October: Saturday the 31st, or Monday.
  const closed = own({ basis: "commitment" }, "2026-10-26");
  assert.deepEqual(days(closed), ["2026-10-31", "2026-11-02"]);
  assert.deepEqual(notes(closed), [["last_day_closed", "2026-10-31", "2026-11-02"]]);
  assert.deepEqual([told(closed), closed.trace.roll], [["commitment", false, "body", "body"], []]);
  const open = own(report, "2026-10-28");
  assert.deepEqual(
    [days(open), notes(open), told(open)],
    [["2026-11-02"], [], ["commitment", false, "report", "report"]],
  );

  // The council's closed days of 2027 aren't held.
  const unknown = own(law, "2026-12-31");
  assert.deepEqual(days(unknown), ["2027-01-05", "2027-01-06/.."]);
  assert.deepEqual(notes(unknown), [["last_day_unknown", "2027-01-05", "2027-01-06"]]);
  assert.deepEqual(told(unknown), ["rule", true, "law", "law"]);
  const by = (at: string) => overdueOn({ due: unknown, at, side: "body" });
  assert.equal(by("2027-01-06T07:00:00Z"), "not_overdue", "still the last day where the office is");
  assert.deepEqual(
    [by("2028-01-06T20:00:00Z").code, by("2028-01-06T20:00:00Z").why.code],
    ["due_undetermined", "due_open_end"],
  );

  // Thursday 24 December: Friday is a holiday, so Monday, Tuesday and Wednesday.
  const business = own(law, "2026-12-24", { days: 3, count: "business" });
  assert.deepEqual([days(business), notes(business)], [["2026-12-30"], []]);
  const uncovered = own(law, "2026-12-31", { days: 3, count: "business" });
  assert.deepEqual([uncovered.undetermined, uncovered.statedBy, uncovered.lawSet], [true, "law", true]);
});

// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
test("overdue reads the local day in the due's zone, never the UTC day; the team's side takes the earliest candidate, the body's only the latest", () => {
  const d = day("2026-10-15", LA);
  assert.equal(overdueOn({ due: d, at: "2026-10-16T05:00:00Z", side: "group" }), "not_overdue");
  assert.equal(overdueOn({ due: d, at: "2026-10-16T07:00:00Z", side: "body" }), "overdue");
  const noon = minute("2026-10-16T12:00", LA);
  assert.equal(overdueOn({ due: noon, at: "2026-10-16T19:00:59Z", side: "body" }), "not_overdue");
  assert.equal(overdueOn({ due: noon, at: "2026-10-16T19:01:00Z", side: "body" }), "overdue");
  const u = { candidates: [day("2026-10-09", LA), day("2026-10-12", LA)] };
  assert.equal(overdueOn({ due: u, at: "2026-10-10T19:00:00Z", side: "group" }), "overdue");
  const between = overdueOn({ due: u, at: "2026-10-10T19:00:00Z", side: "body" });
  assert.equal(between.code, "possibly_overdue");
  assert.deepEqual(between.why, {
    code: "possibly_overdue_day",
    fills: { value: "2026-10-09", value_2: "2026-10-12", day: "2026-10-10", zone: LA },
  });
  assert.equal(overdueOn({ due: u, at: "2026-10-13T19:00:00Z", side: "body" }), "overdue");
  assert.equal(overdueOn({ due: u, at: "2026-10-09T19:00:00Z", side: "body" }), "not_overdue");
  const timed = overdueOn({
    due: { candidates: [minute("2026-10-09T10:00", LA), minute("2026-10-12T10:00", LA)] },
    at: "2026-10-10T20:00:00Z",
    side: "body",
  });
  assert.equal(timed.why.code, "possibly_overdue_instant");
  const r = ev(first(), "records_response", day("2026-10-05", LA));
  assert.equal(
    overdueOn({ due: r, at: "2026-10-16T08:00:00Z", side: "body" }),
    "overdue",
    "a rule's answer is read through its due",
  );
  const why: Reason = { code: "end_unstated", fills: {} };
  const un = overdueOn({
    due: { undetermined: true, code: "not_settled", why },
    at: "2026-10-16T08:00:00Z",
    side: "body",
  });
  assert.deepEqual([un.code, un.why], ["due_undetermined", why]);
  assert.equal(
    overdueOn({ due: edtf("2026-10-05/..", LA), at: "2026-10-16T08:00:00Z", side: "body" }).why.code,
    "due_open_end",
  );
  assert.equal(overdueOn({ due: d, at: "2026-10-16", side: "body" }).refused, "date_invalid");
});

// canon:88e4xr — The engine takes a view of the jurisdiction and answers in local days, periods and validity
test("a span in days, business days, hours, months or years is counted on local days, its least and greatest bounding every reading", () => {
  const v = first();
  const t = port();
  assert.deepEqual(pick(span(day("2026-10-05", LA), day("2026-10-15", LA), { unit: "days" })), [10, 10]);
  assert.deepEqual(pick(span(day("2026-10-15", LA), day("2026-10-05", LA), { unit: "days" })), [-10, -10]);
  assert.deepEqual(pick(span(edtf("2026-10", LA), day("2026-11-15", LA), { unit: "days" })), [15, 45]);
  assert.deepEqual(pick(span("2026-10-06T05:00:00Z", day("2026-10-06", LA), { unit: "days" })), [0, 0]);
  assert.deepEqual(
    pick(
      span(day("2026-03-12", HFX), day("2026-03-19", HFX), {
        unit: "business days",
        jurisdiction: t,
        closures: "town",
      }),
    ),
    [5, 5],
  );
  assert.deepEqual(
    pick(
      span(day("2026-10-05", LA), day("2026-10-15", LA), {
        unit: "business days",
        jurisdiction: v,
        office: "City Council",
      }),
    ),
    [8, 8],
  );
  const noWk = first();
  delete noWk.view.weekend;
  assert.deepEqual(
    span(day("2026-10-05", LA), day("2026-10-15", LA), { unit: "business days", jurisdiction: noWk }).why,
    {
      code: "weekend_absent",
      fills: {},
    },
  );
  assert.equal(
    span(day("2026-10-05", LA), day("2026-10-15", LA), { unit: "business days" }).why.code,
    "span_needs_jurisdiction",
  );
  assert.deepEqual(
    pick(span(minute("2026-11-01T00:00", LA), minute("2026-11-02T00:00", LA), { unit: "hours" })),
    [25, 25],
  );
  assert.deepEqual(pick(span(day("2026-11-01", LA), day("2026-11-02", LA), { unit: "hours" })), [0, 49]);
  assert.deepEqual(pick(span(day("2026-01-31", LA), day("2026-02-28", LA), { unit: "months" })), [0, 0]);
  assert.deepEqual(pick(span(day("2026-01-15", LA), day("2026-03-15", LA), { unit: "months" })), [2, 2]);
  assert.deepEqual(pick(span(day("2020-02-29", LA), day("2026-02-28", LA), { unit: "years" })), [5, 5]);
  assert.deepEqual(pick(span(edtf("2020", LA), day("2026-06-30", LA), { unit: "years" })), [5, 6]);
  const open = span(edtf("2020/..", LA), day("2026-06-30", LA), { unit: "days" });
  assert.deepEqual([open.code, open.why.code], ["open_end", "span_open_end"]);
});

// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
test("a trace names the rule and its citation, the anchor, each skipped and rolled day with why, the cutoff, each entry's status and the runtime's versions", () => {
  const v = first();
  const r = ev(v, "records_response", day("2026-09-04", LA), { factOf: () => ({ status: "unconfirmed" }) });
  const tr = r.trace;
  assert.equal(tr.rule, "records_response");
  assert.equal(tr.citation, ruleOf(v, "records_response").citation);
  assert.deepEqual(tr.anchor, day("2026-09-04", LA));
  assert.equal(tr.anchorDay, "2026-09-04");
  assert.equal(r.due.value, "2026-09-14");
  assert.equal(tr.closures, "judicial");
  assert.ok(tr.calendar.entries.every((e: any) => e.status === "unconfirmed"));
  assert.deepEqual([...new Set(tr.calendar.entries.map((e: any) => e.list))], ["judicial", "city"]);
  assert.equal(tr.extension.citation, ruleOf(v, "records_response").extension.citation);
  assert.equal(tr.runtime.tz, process.versions.tz || "unknown");
  assert.equal(tr.runtime.icu, process.versions.icu || "unknown");
  const s = ev(v, "records_response", day("2026-08-26", LA));
  assert.deepEqual(s.trace.roll[0].passed, [
    { day: "2026-09-05", why: "weekend", weekday: "sat" },
    { day: "2026-09-06", why: "weekend", weekday: "sun" },
    { day: "2026-09-07", why: "closure", name: "Labor Day", list: "judicial" },
  ]);
  const b = ev(port(), "records_answer", minute("2026-03-12T16:45", HFX));
  assert.equal(b.trace.cutoff.time, "16:30");
  assert.equal(b.trace.cutoff.citation, "Test Stat. § 1.105");
  assert.ok(due({ basis: "window", date: day("2026-11-03", LA) }).trace.runtime);
  assert.ok(span(day("2026-10-05", LA), day("2026-10-15", LA), { unit: "days" }).trace.runtime);
});

// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
test("the value operations answer bare, and the contract offers the runtime's versions a caller storing their answer keeps beside it", () => {
  assert.deepEqual(runtimeVersions(), { tz: process.versions.tz || "unknown", icu: process.versions.icu || "unknown" });
  assert.deepEqual(ev(first(), "records_response", day("2026-09-04", LA)).trace.runtime, runtimeVersions());
  assert.equal(localDay("2026-10-05T06:00:00Z", LA), "2026-10-04");
  assert.equal(compare(day("2026-10-04", LA), day("2026-10-05", LA)), "before");
  assert.equal(overdueOn({ due: day("2026-10-04", LA), at: "2026-10-06T00:00:00Z", side: "body" }), "overdue");
});

// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
test("every undetermined count says why as a code with string fills: rule forms, withheld and absent facts, uncovered years, anchors", () => {
  const v = first();
  const zone = LA;
  const rule = (extra: any = {}) => ({
    rule: "x",
    units: "days",
    amount: 3,
    count: "business",
    starts: "act",
    ...extra,
  });
  const go = (j: any, r: any, anchor: any = day("2026-10-05", zone), extra: any = {}) => run(j, r, anchor, extra);
  const coded = (a: any, why: string, code?: string) => {
    assert.equal(a.undetermined, true, JSON.stringify(a));
    if (code) assert.equal(a.code, code);
    assert.equal(a.why.code, why);
    for (const x of Object.values(a.why.fills)) assert.equal(typeof x, "string");
  };
  coded(go(v, rule({ units: "weeks" })), "rule_units", "rule_invalid");
  coded(go(v, rule({ amount: 0 })), "rule_amount");
  coded(go(v, rule({ direction: "sideways" })), "rule_direction");
  coded(go(v, rule({ count: undefined })), "rule_count_unstated");
  coded(go(v, rule({ count: "lunar" })), "rule_count");
  coded(go(v, rule({ units: "months", count: "calendar" })), "rule_count_with_units");
  coded(go(v, rule({ roll: "yes" })), "rule_roll");
  coded(go(v, rule({ closures: 5 })), "rule_closures");
  coded(go(v, rule({ due_at: "late" })), "rule_due_at");
  coded(go(v, rule({ applies_on: "tue" })), "rule_applies_on");
  coded(go(v, rule({ extension: { days: 0 } })), "rule_extension_days");
  coded(go(v, rule({ extension: { days: 3, count: "lunar" } })), "rule_extension_count");
  coded(go(v, rule({ computation: "nope" })), "computation_absent", "fact_absent");
  coded(go(v, rule({ basis: "UNMEASURED" })), "unmeasured", "unmeasured");
  coded(go(v, rule({ units: "hours", count: undefined })), "anchor_hours_precision", "anchor_undetermined");
  coded(go(v, rule(), edtf("2026-10-05/..", zone)), "anchor_open_end");
  coded(go(v, rule({ applies_on: ["tue"] })), "not_applicable_day", "rule_not_applicable");
  coded(go(v, rule({ applies_on: ["tue"] }), edtf("2026-10", zone)), "not_applicable_span");
  coded(go(v, rule({ closures: "nolist" })), "closure_list_absent");
  const w = first();
  delete w.view.weekend;
  w.conflicts = [{ code: "weekend", at: "weekend", values: [] }];
  const wh = go(w, rule());
  coded(wh, "weekend_counting_withheld", "fact_withheld");
  assert.equal(wh.why.fills.at, "weekend");
  coded(
    span(day("2026-10-05", zone), day("2026-10-15", zone), { unit: "business days", jurisdiction: w }),
    "weekend_withheld",
  );
  const comp = first();
  comp.conflicts = [{ code: "computation", at: "computation", values: [] }];
  coded(go(comp, rule({ computation: "nope" })), "computation_withheld");
  const lst = first();
  lst.view.holidays = lst.view.holidays.filter((h: any) => h.list !== "judicial");
  lst.conflicts = [{ code: "holidays", at: "holidays", values: [] }];
  coded(go(lst, rule({ closures: "judicial" })), "closure_list_withheld");
  const yr = firstUncovered2027();
  yr.conflicts = [{ code: "holidays", at: "holidays.2027", values: [] }];
  coded(ev(yr, "records_response", day("2026-12-28", LA)), "list_year_withheld", "fact_withheld");
  coded(go(v, rule(), day("2026-12-28", zone), { office: "clerk" }), "uncovered_office_office", "calendar_uncovered");
  coded(
    go(firstUncovered2027(), rule({ closures: "judicial" }), day("2026-12-30", zone), { office: { venue: "court" } }),
    "uncovered_list_office",
  );
  coded(go(v, rule(), day("2026-12-28", zone)), "uncovered_office");
});
