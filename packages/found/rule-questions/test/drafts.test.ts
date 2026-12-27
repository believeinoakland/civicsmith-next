// The drafts of California's lists (test/drafts): each is whole but that no person has read it, so nothing takes it; and
// a few made-up acts, one for each outcome that a list can come to. No body, paper or day in them is real.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, type JsonValue, ruleList } from "@civicsmith/found-jurisdictions";
import * as rq from "../contract.ts";
import * as agenda from "./drafts/agenda-of-a-regular-meeting.ts";
import { answer, laid, read, work } from "./support.ts";

const made = combine(["oakland-alameda" as never]);
if (!made.ok) throw new Error("the place is not held");
const place = { view: made.view, conflicts: made.conflicts };

const drafts: readonly rq.RuleList[] = [...Object.values(agenda)];

// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
test("each draft is whole but for a person's reading, so it is refused, and none is shipped", () => {
  assert.equal(new Set(drafts.map((l) => l.list)).size, drafts.length);
  for (const l of drafts) {
    const read = rq.readList(l as unknown as JsonValue, place);
    assert.deepEqual(read.ok || read.faults, [{ path: "readings", code: "reading_missing" }], l.list);
    assert.equal(ruleList(l.list), null, l.list);
  }
});

// ---- what is laid ----

/** Every word that a paper must hold to be one of a list's kinds. */
const MARKS = [read("The agenda, minutes; I declare")];
/** A passage of a paper laid before a question; `dated` for one that shows a thing only by its own day. */
const says = (question: string, as: string, words: string, dated: string | null = null) =>
  answer(question, {
    laid: [laid(`${question} ${as}`, as, words, { doc: { marks: MARKS, had: "from_body", dated } })],
  });
/** The keeper's letter. */
const keeper = (question: string, as: string, words: string, dated: string) =>
  answer(question, {
    keeper: [laid(`${question} ${as}`, as, words, { doc: { marks: MARKS, had: "from_body", dated } })],
  });
/** A record that is one file, held whole from a day long before to `reaches`, with what of it names the act. */
const file = (question: string, as: string, reaches: string, named: readonly string[] = [], begins = "2010-01-01") => {
  const of = { document: as, as, marks: MARKS, copy: "B", had: "from_body", dated: null } as const;
  return answer(question, {
    looks: [
      {
        looked: `${question} ${as}`,
        listed: [{ of, through: "whole", days: [], begins, reaches, year: null }],
        held: [{ day: reaches, of, through: "whole", named: named.map((x) => read(x)) }],
        terms: [],
      },
    ],
  });
};
/** What is stated of an act of one day, the rule and every other law of the list being in force and the rule binding. */
function stated(list: rq.RuleList, act: string, answers: readonly rq.AnswerGiven[]) {
  const laws = Object.fromEntries(list.laws.map((l) => [l.law, { reads: "yes" }] as const));
  const { states } = work(list, answers, {
    stands: { laws },
    by: { place, level: "city", act: { first: act, last: act } },
  });
  return states.is === "undetermined"
    ? states.missing.map(({ needs }) => (typeof needs === "object" && "question" in needs ? needs.question : needs))
    : states.is;
}
const notSuspended = file("suspended", "governors_orders", "2027-12-31");

test("1. the agenda of a regular meeting", () => {
  const list = agenda.agendaOfARegularMeeting2026;
  const meeting = [
    says("legislative_body", "founding_law", "The council is the governing body of the city."),
    says("regular", "agenda", "City Council Regular Meeting Agenda"),
    says("committee", "agenda", "City Council Regular Meeting Agenda"),
    says("held", "approved_minutes", "The regular meeting was called to order at 5:30 p.m."),
    says("place_open", "posting_declaration", "The place of posting is open to the public day and night."),
    says("website_asked", "founding_law", "The council is the governing body of the city."),
    says("has_website", "agencys_website", "Official website of the city"),
    notSuspended,
  ];
  const on = (answers: rq.AnswerGiven[], act = "2026-01-20") => stated(list, act, [...meeting, ...answers]);
  const online = says("posted_online", "site_record", "Agenda published 9 January 2026 at 4:10 p.m.");
  const declared = (day: string) => says("posted", "posting_declaration", `The agenda was posted on ${day}.`);
  const left = ["time_and_place", "unlisted_item", "well_described", "the_rest"];
  assert.deepEqual(on([declared("9 January 2026"), online]), left);
  // A late posting may be the second; the clerk's answer shows that there was none before.
  assert.deepEqual(on([declared("18 January 2026"), online]), [...left, "posted"].sort(inOrderOf(list)));
  const never = keeper(
    "posted",
    "clerks_answer",
    "The agenda was not posted 72 hours before the meeting.",
    "2026-02-02",
  );
  assert.equal(on([never, online]), "not_followed");
  // A capture made the day before the meeting shows nothing of when it was put there.
  const captured = says("posted_online", "site_capture", "The agenda is posted.", "2026-01-19");
  assert.deepEqual(on([declared("9 January 2026"), captured]), [...left, "posted_online"].sort(inOrderOf(list)));
  const special = says("regular", "agenda", "City Council Special Meeting Agenda");
  assert.equal(
    stated(list, "2026-01-20", [...meeting.filter((a) => a.question !== "regular"), special]),
    "asked_nothing",
  );
  // A committee's late agenda can be read in two ways.
  const committee = says("committee", "agenda", "Regular Meeting of the Standing Committee");
  const ofCommittee = [...meeting.filter((a) => a.question !== "committee"), committee, never, online];
  assert.deepEqual(stated(list, "2026-01-20", ofCommittee), ["committees_late_agenda"]);
});
/** By the order of a list's questions. */
const inOrderOf = (list: rq.RuleList) => (a: string, b: string) => {
  const at = (key: string) => list.questions.findIndex((q) => q.question === key);
  return at(a) - at(b);
};
