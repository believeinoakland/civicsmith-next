// The drafts of California's lists (test/drafts): each is whole but that no person has read it, so nothing takes it; and
// a few made-up acts, one for each outcome that a list can come to. No body, paper or day in them is real.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, type JsonValue, ruleList } from "@civicsmith/found-jurisdictions";
import * as rq from "../contract.ts";
import * as budget from "./drafts/a-school-districts-budget.ts";
import * as agenda from "./drafts/agenda-of-a-regular-meeting.ts";
import * as records from "./drafts/answer-to-a-records-request.ts";
import * as comment from "./drafts/comment-on-a-grand-jurys-report.ts";
import * as vacancies from "./drafts/hearing-on-job-vacancies.ts";
import * as special from "./drafts/notice-of-a-special-meeting.ts";
import * as review from "./drafts/review-of-a-local-emergency.ts";
import * as statement from "./drafts/statement-on-taking-office.ts";
import { answer, laid, read, work } from "./support.ts";

const made = combine(["oakland-alameda" as never]);
if (!made.ok) throw new Error("the place is not held");
const place = { view: made.view, conflicts: made.conflicts };

const drafts: readonly rq.RuleList[] = [...Object.values(agenda), ...Object.values(special), ...Object.values(records)];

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
const MARKS = [read("The agenda, notice, minutes; I declare; the grand jury")];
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
/** The approved minutes of every meeting that a calendar lists, whole, and what of them names the act, by day. */
const minutes = (
  question: string,
  begins: string,
  reaches: string,
  days: readonly string[],
  items: Record<string, string> = {},
) => {
  const of = (as: string, document: string) =>
    ({ document, as, marks: MARKS, copy: "B", had: "from_body", dated: null }) as const;
  return answer(question, {
    looks: [
      {
        looked: `${question} minutes`,
        listed: [
          {
            of: of("calendar_of_meetings", "calendar"),
            through: "whole",
            days: days.map((day) => ({ day, read: read(day) })),
            begins,
            reaches,
            year: null,
          },
        ],
        held: days.map((day) => ({
          day,
          of: of("approved_minutes", `minutes ${day}`),
          through: "whole",
          named: items[day] ? [read(items[day])] : [],
        })),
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

test("2. the notice of a special meeting", () => {
  const list = special.noticeOfASpecialMeeting;
  const meeting = [
    says("legislative_body", "founding_law", "The council is the governing body of the city."),
    says("special", "agenda", "City Council Special Meeting Agenda"),
    says("held", "approved_minutes", "The special meeting was called to order at 6:00 p.m."),
    file("emergency", "approved_minutes", "2026-01-15", [], "2026-01-15"),
    says("place_open", "posting_declaration", "The place of posting is open to the public day and night."),
    says("has_website", "agencys_website", "Official website of the city"),
    ...["posted_online", "online_a_day_before"].map((q) => says(q, "site_record", "Notice published 13 January 2026.")),
    notSuspended,
  ];
  const but = (...answers: rq.AnswerGiven[]) =>
    stated(list, "2026-01-15", [...meeting.filter((m) => !answers.some((a) => a.question === m.question)), ...answers]);
  const declared = says("posted", "posting_declaration", "The notice was posted on 13 January 2026.");
  // A committee so created may be one of less than a quorum, which is no legislative body.
  const created = "The committee is created by resolution of the city council.";
  assert.ok(but(declared, says("legislative_body", "founding_law", created)).includes("legislative_body"));
  const left = ["time_place_and_business", "other_business", "the_rest"];
  assert.deepEqual(but(declared), left);
  const late = keeper(
    "posted",
    "clerks_answer",
    "The notice was posted less than 24 hours before the meeting.",
    "2026-02-02",
  );
  assert.equal(but(late), "not_followed");
  const determined = "The council determined that an emergency exists.";
  assert.deepEqual(but(late, says("emergency", "approved_minutes", determined)), ["what_the_emergency_lifts"]);
  // On the website the day before: whether the 24 hours hold for it too isn't settled.
  const online = ["posted_online", "online_a_day_before"].map((q) =>
    says(q, "site_record", "Notice published 14 January 2026."),
  );
  const open = ["time_place_and_business", "online_a_day_before", "websites_hours", "other_business", "the_rest"];
  assert.deepEqual(but(declared, ...online), open);
  assert.equal(but(says("special", "agenda", "City Council Regular Meeting Agenda")), "asked_nothing");
});

test("3. the answer to a request for records", () => {
  const list = records.answerToARecordsRequest2027;
  const request = [
    says("agency", "founding_law", "The city is a chartered city."),
    says("copies_asked", "acknowledgment", "We received your request for copies of the records of the contract."),
    says("received", "acknowledgment", "Your request was received on 4 January 2027."),
    says("notified", "reply", "Emailed on 9 February 2027."),
    notSuspended,
  ];
  const but = (answers: rq.AnswerGiven[], l = list, act = "2027-01-04") =>
    stated(l, act, [...request.filter((m) => !answers.some((a) => a.question === m.question)), ...answers]);
  const determined = (day: string) =>
    ["determined", "determined_by_the_longest"].map((q) =>
      says(q, "reply", `On ${day} the city has determined that your request seeks disclosable public records.`),
    );
  // The last day is 19 January, 18 January being a holiday.
  assert.deepEqual(but(determined("15 January 2027")), ["notified_promptly", "the_rest"]);
  // The file holds an acknowledgment and nothing else.
  const inFile = (...items: string[]) =>
    ["determined", "extended", "determined_by_the_longest"].map((q) => file(q, "requests_file", "2027-03-31", items));
  assert.equal(but(inFile("We received your request.")), "not_followed");
  // A letter in it that can't be read is passed over by nobody.
  const letter = inFile("We received your request.", "Your request has been sent to the City Attorney for review.");
  assert.ok(but(letter).includes("determined"));
  // The agency says so itself; and the day it names must not be before the last one.
  const none = (day: string) =>
    ["determined", "determined_by_the_longest"].map((q) =>
      keeper(q, "agencys_answer", `No determination was made by ${day}.`, "2027-04-01"),
    );
  assert.equal(but(none("26 March 2027")), "not_followed");
  assert.ok(but(none("15 January 2027")).includes("determined"));
  // Within an extension whose notice is in order on its face.
  const extended = says(
    "extended",
    "notice_of_extension",
    "On 14 January 2027 the time to respond to your request is extended.",
  );
  const [, byLongest] = determined("2 February 2027");
  const before = keeper("determined", "agencys_answer", "No determination was made by 22 January 2027.", "2027-04-01");
  assert.deepEqual(but([extended, before, byLongest as rq.AnswerGiven]), [
    "extension_in_order",
    "notified_promptly",
    "the_rest",
  ]);
  assert.equal(but([says("agency", "founding_law", "The Superior Court of the County")]), "asked_nothing");
  // Received in 2026, its days ending in 2027: counted by both texts, so what is late by the one alone can't be told.
  const across = says("received", "acknowledgment", "Your request was received on 28 December 2026.");
  const old = records.answerToARecordsRequest2026;
  assert.ok(but([across, ...determined("12 January 2027")], old, "2026-12-28").includes("determined"));
  assert.deepEqual(but([across, ...determined("6 January 2027")], old, "2026-12-28"), [
    "notified_promptly",
    "the_rest",
  ]);
});

test("4. the review of a local emergency", () => {
  const list = review.reviewOfALocalEmergency;
  const councils = "On 12 January 2026 a local emergency is proclaimed.";
  const continued = "On 3 March 2026 the local emergency is continued.";
  const of = (...answers: rq.AnswerGiven[]) => {
    const other = [
      says("proclaimed", "resolution", councils),
      says("by_official", "resolution", "The City Council hereby proclaims a local emergency."),
      noEnd,
      notSuspended,
    ].filter((m) => !answers.some((a) => a.question === m.question));
    return stated(list, "2026-03-03", [...other, ...answers]);
  };
  const noEnd = keeper("ends_by_itself", "clerks_certificate", "No end was set for the local emergency.", "2026-06-30");
  const stretch = (words: string) => [says("began", "resolution", words), says("first_stretch", "resolution", words)];
  const days = ["2026-03-17", "2026-04-07", "2026-04-21", "2026-05-19"];
  const silent = (question: string, items: Record<string, string> = {}) =>
    minutes(question, "2026-03-04", "2026-06-30", days, items);
  // The first stretch, of 50 days: that no other was longer the form can't ask.
  assert.deepEqual(
    of(...stretch(councils), says("reviewed", "resolution", continued), silentFrom("ended", "2026-01-13")),
    ["other_stretches"],
  );
  // The next, with no review before 19 May, 77 days on; what comes after the sixtieth day changes nothing.
  assert.equal(of(...stretch(continued), silent("ended"), silent("reviewed")), "not_followed");
  // A report that was merely received is no review that can be told, and no silence.
  const report = silent("reviewed", { "2026-04-21": "Report on the local emergency, received." });
  assert.deepEqual(of(...stretch(continued), silent("ended"), report), ["reviewed", "other_stretches"]);
  const ended = says("ended", "resolution", "On 21 April 2026 the local emergency is terminated.");
  assert.equal(of(...stretch(continued), ended, silent("reviewed")), "asked_nothing");
  // Continued with an end of its own: whether that ends it can be read in two ways.
  const itself = says("ends_by_itself", "resolution", "The local emergency expires on 2 April 2026.");
  assert.deepEqual(of(...stretch(continued), silent("ended"), silent("reviewed"), itself), ["what_its_own_end_does"]);
  // Nobody looked whether its papers set one.
  const unasked = answer("ends_by_itself");
  assert.ok(of(...stretch(continued), silent("ended"), silent("reviewed"), unasked).includes("ends_by_itself"));
  // The heading of a resolution, as of the one that ratifies an official's, doesn't say who proclaimed it.
  const heading = says("by_official", "resolution", "Resolution of the City Council");
  assert.ok(of(...stretch(continued), silent("ended"), silent("reviewed"), heading).includes("by_official"));
  // An official's: 64 days from the proclamation, 57 from the ratification.
  const officials = "On 5 January 2026 a local emergency is proclaimed.";
  const first = "On 10 March 2026 the local emergency is continued.";
  const none = keeper(
    "reviewed",
    "clerks_certificate",
    "The need for continuing the local emergency was not reviewed by 6 March 2026.",
    "2026-06-30",
  );
  const byOfficial = of(
    says("proclaimed", "proclamation", officials),
    says("by_official", "proclamation", "Proclamation of the City Administrator"),
    says("designated", "ordinance", "The City Administrator may proclaim a local emergency."),
    says("ratified", "resolution", "On 12 January 2026 the proclamation of a local emergency is ratified."),
    ...stretch(officials),
    silentFrom("ended", "2026-01-06"),
    none,
    says("reviewed_from_ratified", "resolution", first),
  );
  assert.deepEqual(byOfficial, ["which_day_starts", "other_stretches"]);
});
const silentFrom = (question: string, begins: string) =>
  minutes(question, begins, "2026-06-30", ["2026-01-20", "2026-02-17", "2026-03-03", "2026-03-17"]);

test("5. the comment on a grand jury's report", () => {
  const list = comment.commentOnAGrandJurysReport;
  const report = [
    says("final_report", "report", "Final Report of the Grand Jury"),
    says("short_jury", "report", "Alameda County Civil Grand Jury"),
    says("directed", "report", "Responses required from the City Council"),
    says("responder_bound", "founding_law", "The council is the governing body of the city."),
    says("governing_body", "founding_law", "The council is the governing body of the city."),
    says("submitted", "stamped_report", "Filed 22 June 2026"),
    says("own_comment", "resolution", "On 15 September 2026 the City Council approved this response."),
    notSuspended,
  ];
  const of = (...answers: rq.AnswerGiven[]) =>
    stated(list, "2026-06-22", [...report.filter((m) => !answers.some((a) => a.question === m.question)), ...answers]);
  const response = (day: string) => says("commented_in_90", "courts_receipt", `Response received ${day}`);
  // In time and the Council's own; whether it speaks of each finding the form can't ask.
  assert.deepEqual(of(response("18 September 2026")), ["on_each_finding"]);
  // Approved only after the 90 days.
  const later = says("own_comment", "resolution", "On 6 October 2026 the City Council approved this response.");
  assert.deepEqual(of(response("18 September 2026"), later), ["own_comment", "on_each_finding"]);
  // A letter's own day doesn't show that it went.
  const letter = says(
    "commented_in_90",
    "letter_to_the_judge",
    "Response to the grand jury's final report, 18 September 2026",
  );
  assert.deepEqual(of(letter), ["commented_in_90", "on_each_finding"]);
  // The 90th day is Sunday 20 September; whether the last day moves to the Monday is tried both ways.
  assert.deepEqual(of(response("21 September 2026")), ["commented_in_90", "on_each_finding"]);
  // Late: a second one it may be, until the clerk of the court says that none came before.
  assert.deepEqual(of(response("9 October 2026")), ["commented_in_90", "on_each_finding"]);
  const none = keeper(
    "commented_in_90",
    "courts_answer",
    "No response was received by 21 September 2026.",
    "2026-10-12",
  );
  assert.equal(of(none), "not_followed");
  // Only the day of publication is known.
  const published = says("submitted", "publication", "Filed 29 June 2026");
  assert.deepEqual(of(published, response("25 September 2026")), [
    "commented_in_90",
    "own_comment",
    "on_each_finding",
    "suspended",
  ]);
  assert.equal(of(none, says("final_report", "report", "Request for Documents")), "asked_nothing");
});

test("6. the statement on taking office", () => {
  const list = statement.statementOnTakingOffice2027;
  const title = "Certificate of Election as Member of the City Council";
  /** One file that lists the statements, with the person's name and the office's as the papers of the act give them. */
  const listing = (question: string, as: string, named: string[] = []) => {
    const one = file(question, as, "2027-03-31", named);
    const terms = [
      { term: "person", read: read("Example") },
      { term: "office", read: read("City Council") },
    ];
    return { ...one, looks: one.looks.map((l) => ({ ...l, terms })) };
  };
  const person = [
    says("office", "certificate", title),
    says("state_officer", "certificate", title),
    says("subject_to_confirmation", "founding_law", "Elected by the voters of the city"),
    says("assumed", "oath", "Took the oath of office on 4 January 2027"),
    says("same_office_before", "certificate", "Item 4: newly elected"),
    says("term_begun", "certificate", "The term begins on 4 January 2027."),
    listing("filed", "commissions_record"),
    listing("filed_with_the_clerk", "both_records"),
    listing("yearly_filed_before", "both_records"),
    notSuspended,
  ];
  const of = (...answers: rq.AnswerGiven[]) =>
    stated(list, "2027-01-04", [...person.filter((m) => !answers.some((a) => a.question === m.question)), ...answers]);
  assert.deepEqual(of(says("filed", "commissions_record", "Assuming office statement filed 29 January 2027")), [
    "the_rest",
  ]);
  assert.equal(of(), "not_followed");
  const yearly = (day: string) =>
    ["yearly_filed_before", "yearly_filed_in_60_days"].map((q) =>
      says(q, "commissions_record", `Annual statement filed ${day}`),
    );
  assert.equal(of(...yearly("1 December 2026")), "asked_nothing");
  assert.deepEqual(of(...yearly("1 April 2026")), ["yearly_filed_in_60_days"]);
  // On paper with the clerk, in time.
  const withClerk = says("filed_with_the_clerk", "clerks_list", "Assuming office statement filed 29 January 2027");
  assert.deepEqual(of(withClerk), ["paper_counts", "the_rest"]);
  // Mailed in time, so the Commission's record has it by a later day and the clerk's list not at all.
  const mailed = listing("filed_with_the_clerk", "both_records", [
    "Example, Ada: assuming office statement filed 10 February 2027",
  ]);
  const late = keeper(
    "filed",
    "commissions_record_answer",
    "No assuming office statement was filed by 3 February 2027.",
    "2027-04-01",
  );
  assert.deepEqual(of(late, mailed), ["filed_with_the_clerk", "paper_counts", "the_rest"]);
  assert.deepEqual(of(says("office", "certificate", "Certificate of Election as City Auditor")), ["office"]);
  assert.deepEqual(of(says("same_office_before", "certificate", "Item 4: re-elected")), ["whether_assumed_then"]);
  // Sworn in before the term began.
  const early = says("term_begun", "certificate", "The term begins on 11 January 2027.");
  assert.deepEqual(of(early), ["whether_assumed_then"]);
});

test("7. the hearing on job vacancies", () => {
  const list = vacancies.hearingOnJobVacancies;
  const year = "The fiscal year began on 1 July 2026.";
  const meetings = ["2026-07-07", "2026-10-06", "2027-02-02", "2027-05-04", "2027-06-22"];
  const none = (items: Record<string, string> = {}) =>
    minutes("presented", "2026-06-01", "2027-06-30", meetings, items);
  const act = [
    says("public_agency", "founding_law", "The city is a chartered city."),
    ...["year_began", "year_holds_the_budget"].map((q) => says(q, "resolution", year)),
    says("budget_adopted", "resolution", "On 22 June 2027 the two-year budget is adopted."),
    says("before_a_committee", "approved_minutes", "Minutes of the regular meeting of the City Council"),
    says("whole_budget", "resolution", "Resolution: Two-year budget"),
    notSuspended,
  ];
  const of = (...answers: rq.AnswerGiven[]) =>
    stated(list, "2027-06-22", [...act.filter((m) => !answers.some((a) => a.question === m.question)), ...answers]);
  const heard = (day: string) =>
    says(
      "presented",
      "approved_minutes",
      `On ${day} the public hearing on vacancies, recruitment and retention was held.`,
    );
  assert.equal(of(heard("4 May 2027")), "followed");
  assert.equal(of(none()), "not_followed");
  const committees = says("before_a_committee", "approved_minutes", "Minutes of the standing committee");
  assert.deepEqual(of(heard("4 May 2027"), committees), ["another_hearing"]);
  // Received and filed on the consent calendar: nothing shows a public hearing, and it isn't passed over.
  assert.deepEqual(of(none({ "2027-05-04": "Report on vacancies, received and filed." })), [
    "year_began",
    "another_hearing",
    "presented",
  ]);
  // On the day of the budget itself, whichever came first; and a hearing of the fiscal year before.
  assert.deepEqual(of(heard("22 June 2027")), ["year_began", "another_hearing", "presented"]);
  assert.deepEqual(of(heard("5 May 2026")), ["another_hearing"]);
  assert.equal(
    of(none(), says("public_agency", "founding_law", "The district is a school district.")),
    "asked_nothing",
  );
});

test("8. a school district's budget", () => {
  const list = budget.aSchoolDistrictsBudget;
  const heard = "On 9 June 2027 the public hearing on the budget was held.";
  const act = [
    says("district_board", "list_of_districts", "Governing Board of the Unified School District"),
    says("hearing", "approved_minutes", heard),
    says("hearing_first", "approved_minutes", heard),
    says("adopted", "resolution", "On 23 June 2027 the budget is adopted."),
    says("agenda_posted", "posting_declaration", "The agenda was posted on 4 June 2027."),
    notSuspended,
  ];
  const of = (...answers: rq.AnswerGiven[]) =>
    stated(list, "2027-06-23", [...act.filter((m) => !answers.some((a) => a.question === m.question)), ...answers]);
  const received = (day: string) => says("filed", "countys_receipt", `Budget received ${day}`);
  const left = ["by_1_july", "place_of_inspection", "conducted_so", "the_rest"];
  assert.deepEqual(of(received("25 June 2027")), left);
  // Received on 30 June: it may be the second time, until the county's superintendent says that none came before.
  assert.ok(of(received("30 June 2027")).includes("filed"));
  const none = keeper("filed", "superintendents_answer", "No budget was received by 28 June 2027.", "2027-07-06");
  assert.equal(of(none), "not_followed");
  assert.equal(of(none, says("district_board", "list_of_districts", "Charter School")), "asked_nothing");
  // The agenda came late: whether there was another hearing, with one in time, its secretary has to say.
  const late = keeper(
    "agenda_posted",
    "clerks_answer",
    "The agenda was not posted 72 hours before the meeting.",
    "2027-07-06",
  );
  assert.ok(of(received("25 June 2027"), late).includes("another_hearing"));
  const no = "Only one public hearing on the budget was held.";
  const other = keeper("another_hearing", "secretarys_certificate", no, "2027-07-06");
  assert.equal(of(received("25 June 2027"), late, other), "not_followed");
  const never = minutes("hearing_first", "2026-06-01", "2027-06-30", ["2026-09-08", "2027-06-09"]);
  assert.equal(of(received("25 June 2027"), never), "not_followed");
});

/** By the order of a list's questions. */
const inOrderOf = (list: rq.RuleList) => (a: string, b: string) => {
  const at = (key: string) => list.questions.findIndex((q) => q.question === key);
  return at(a) - at(b);
};
