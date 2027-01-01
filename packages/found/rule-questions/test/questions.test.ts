// How a question reads by itself: each kind, each way it may not be known, several documents, and a record's silence.
import assert from "node:assert/strict";
import { test } from "node:test";
import type * as rq from "../contract.ts";
import { daysIn, mayBeDay, sameSum, standsIn, sumsIn } from "../contract.ts";
import {
  answer,
  asking,
  contracts,
  doc,
  kind,
  laid,
  look,
  MEETINGS,
  orders,
  place,
  read,
  reads,
  usd,
  work,
} from "./support.ts";

const of = (i: number) => contracts().questions[i] as rq.RuleQuestion;
const vote = (over: object = {}, more: Partial<rq.RuleQuestion> = {}) =>
  asking({ ...of(1).takes, ...over } as rq.Takes, { asks: of(1).asks, settledBy: of(1).settledBy, ...more });
const amount = (over: object = {}, more: Partial<rq.RuleQuestion> = {}) =>
  asking({ ...of(0).takes, ...over } as rq.Takes, more);
const sum = (words: string, over: Parameters<typeof laid>[3] = {}, as = "contract") =>
  laid(`${as} ${words}`, as, `Total price: ${words}`, over);
const minutes = (id: string, words: string, day = "2026-02-24") =>
  laid(id, "minutes", words, { doc: { document: `minutes ${day}` } });
const passed = minutes("yes", "24 February 2026: the contract was approved");

test("an amount against a limit", () => {
  const by = (stands: string, words: string, limits?: object[]) =>
    reads(amount({ stands, ...(limits ? { limits } : {}) }), { laid: [sum(words)] });
  assert.deepEqual(
    ["over", "at_least", "under", "at_most"].map((s) => [by(s, "$50,000.00"), by(s, "$50,000.01")]),
    [
      ["no", "yes"],
      ["yes", "yes"],
      ["no", "no"],
      ["yes", "no"],
    ],
  );
  assert.equal(by("over", "about $49,000"), "figure_unsettled");
  assert.equal(by("over", "$72,000", [{ from: null, limit: { ...usd("50000"), currency: "CAD" } }]), "unit_differs");
  assert.equal(by("over", "$3 or 4 million"), "figure_unsettled");
  // A limit raised on 1 March: an act of an unsure day is held against both.
  const raised = [
    { from: null, limit: usd("50000") },
    { from: "2026-03-01", limit: usd("80000") },
  ];
  assert.equal(by("over", "$72,000", raised), "no");
  const act = { first: "2026-02-27", last: "2026-03-03" };
  const list = amount({ limits: raised });
  assert.equal(reads(list, { laid: [sum("$72,000")] }, { act }), "act_undated");
  assert.equal(reads(list, { laid: [sum("$90,000")] }, { act }), "yes");
  assert.equal(reads(list, { laid: [sum("$90,000")] }, { act: null }), "act_undated");
});

test("every other sum of money in a document from which an amount is laid is answered for", () => {
  const text =
    "Total price: $48,000. A deposit of $5,000 is paid at once, and the $5,000.00 is kept. The price in all is $90,000.";
  const [price, ...others] = sumsIn(text, place).map((s) => text.slice(s.start, s.end));
  assert.deepEqual([price, ...others], ["$48,000", "$5,000", "$5,000.00", "$90,000"]);
  const by = (said: Record<string, string>, more: Partial<rq.Laid> = {}) => {
    const each = [price as string, ...others].map((one) => ({ read: read(one), said: said[one] ?? null }));
    return reads(amount(), { laid: [sum("$48,000", { sums: { each, through: "whole" }, ...more })] });
  };
  assert.equal(by({}), "sum_unanswered");
  assert.equal(by({ "$5,000": "the deposit" }), "sum_unanswered");
  assert.equal(by({ "$90,000": "another lot" }), "sum_unanswered");
  assert.equal(by({ "$5,000": "the deposit", "$90,000": " " }), "sum_unanswered");
  assert.equal(
    by({ "$5,000": "the deposit", "$90,000": "another lot" }),
    "no",
    "one said once is said wherever it stands",
  );
  assert.equal(by({}, { sums: null }), "read_in_part");
  const unread = [{ read: read("$3.4567"), said: "another lot" }];
  assert.equal(
    by({}, { sums: { each: unread, through: "whole" } }),
    "sum_unanswered",
    "what can't be read is no answer",
  );
  const written = sumsIn("Ninety thousand dollars, and then $3.4567.", place).map(({ figure }) => figure);
  assert.equal(written.length, 2);
  assert.equal(written[0] && "value" in written[0] ? written[0].value : null, "90000");
  assert.equal(written[1], null);
  const [a, b] = sumsIn("$5,000 and $5,000.00", place).map(({ figure }) => figure as NonNullable<typeof figure>);
  assert.equal(a && b && sameSum(a, b), true);
});

test("one passage doesn't speak for a contract, whoever laid which", () => {
  const [low, high] = ["Total price: $48,000", "not to exceed $72,000"];
  for (const [shows, other] of [
    [low, high],
    [high, low],
    ["the parties agree", `${low}; ${high}`],
  ] as const)
    assert.equal(
      reads(amount(), { laid: [laid("a", "contract", shows, { elsewhere: [read(other)] })] }),
      "shown_both_ways",
    );
  assert.equal(reads(amount(), { laid: [sum("$90,000", { elsewhere: [read(high)] })] }), "yes");
  assert.equal(reads(amount(), { laid: [sum("$72,000", { through: "part" })] }), "read_in_part");
  assert.equal(reads(amount(), { laid: [sum("$72,000", { through: "unchecked" })] }), "text_unchecked");
  // Of a thing done, a word elsewhere that undoes it.
  const signed = vote({}, { settledBy: [kind("minutes", "the resolution", { ofOneAct: true })] });
  const elsewhere = [read("motion failed")];
  assert.equal(reads(signed, { laid: [{ ...passed, elsewhere }] }), "says_both");
});

test("only what counts as evidence answers, and what gives no reading isn't passed over", () => {
  const good = sum("$72,000");
  const with_ = (over: Parameters<typeof laid>[3]) => laid("other", "contract", "Total price: $90,000", over);
  const cases: [rq.Laid, alone: string, beside: string][] = [
    [with_({ doc: { copy: null } }), "no_copy", "yes"],
    [with_({ shows: read("Total price: $90,000", "machine") }), "text_unchecked", "text_unchecked"],
    [with_({ doc: { marks: [] } }), "kind_not_shown", "kind_not_shown"],
    [with_({ doc: { marks: [read("the lease")] } }), "not_that_document", "not_that_document"],
    [with_({ doc: { as: "letter" } }), "not_that_document", "not_that_document"],
    [with_({ shows: read("the parties agree") }), "says_nothing", "says_nothing"],
  ];
  for (const [one, alone, beside] of cases) {
    assert.equal(reads(amount(), { laid: [one] }), alone);
    assert.equal(reads(amount(), { laid: [good, one] }), beside);
  }
  // One laid as of a kind that counts for less, without the words of that kind, isn't of it, and isn't outranked as such.
  const less = kind("memo", "the memorandum", { holds: ["memorandum"] });
  const ranked = amount({}, { settledBy: [...of(0).settledBy, less] });
  const memo = (marks: rq.WordsRead[]) => laid("other", "memo", "Total price: $40,000", { doc: { marks } });
  assert.equal(reads(ranked, { laid: [good, memo([])] }), "kind_not_shown");
  assert.equal(reads(ranked, { laid: [good, memo([read("A memorandum")])] }), "yes");
  const body = amount({}, { settledBy: [kind("contract", "the contract", { fromBody: true })] });
  assert.equal(reads(body, { laid: [good] }), "not_from_body");
  assert.equal(reads(body, { laid: [sum("$72,000", { doc: { had: "from_body" } })] }), "yes");
  // A document of the act that nobody laid, and one that was removed for good, may each say otherwise.
  assert.equal(reads(amount(), { laid: [good], unread: ["x"] }), "held_unread");
  assert.equal(reads(amount(), { laid: [good], removed: true }), "evidence_removed");
  assert.equal(reads(amount(), {}), "nothing_laid");
});

test("which of several documents counts", () => {
  const report = sum("$48,000", {}, "report");
  assert.equal(reads(amount(), { laid: [report] }), "better_wanted");
  assert.equal(
    reads(amount({}, { settledBy: [of(0).settledBy[0] as never, kind("report", "r", { alone: true })] }), {
      laid: [report],
    }),
    "no",
  );
  const both = work(amount(), [answer("q", { laid: [report, sum("$72,000")] })]).reads[0];
  assert.deepEqual([both?.reads, both?.outranked], ["yes", ["report $48,000"]]);
  // Two of one rank are both tried; by `last`, the later of those dated no later than the act.
  const dated = (words: string, day: string | null) => sum(words, { doc: { document: words, dated: day } });
  const [first, second] = [dated("$48,000", "2026-01-05"), dated("$72,000", "2026-02-05")];
  assert.equal(reads(amount(), { laid: [first, second] }), "shown_both_ways");
  const last = amount({}, { several: "last" });
  assert.equal(reads(last, { laid: [second, first] }), "yes");
  assert.equal(reads(last, { laid: [first, dated("$72,000", "2026-03-04")] }), "no");
  assert.equal(reads(last, { laid: [first, dated("$72,000", null)] }), "last_untold");
  assert.equal(reads(last, { laid: [dated("$72,000", null)] }), "last_untold");
  // What an earlier one doesn't say is no matter once a later one governs.
  assert.equal(
    reads(last, { laid: [second, laid("x", "contract", "nothing", { doc: { document: "x", dated: "2026-01-05" } })] }),
    "yes",
  );
});

test("a day against another, counted by the place's calendar", () => {
  const list = (than: rq.DayFrom, stands: rq.DayTest["stands"] = "on_or_before") =>
    asking({ kind: "day", test: { stands, than }, called: ["received"] }, { settledBy: [kind("log", "the log")] });
  const on = (day: string, than: rq.DayFrom, over: Partial<rq.ReadBy> = {}) =>
    reads(list(than), { laid: [laid("a", "log", `Received ${day}; answered 9 March 2026`)] }, over);
  const rule = {
    rule: "x",
    units: "days",
    amount: 5,
    count: "business",
    direction: "forward",
    closures: "town",
    citation: "T",
    basis: "TEST",
    status: "researched",
  };
  const deadline: rq.DayFrom = { the: "deadline", rule, from: { the: "act" } };
  assert.deepEqual([on("9 March 2026", deadline), on("10 March 2026", deadline)], ["yes", "no"]);
  assert.equal(on("9 March 2026", deadline, { corrected: ["2026-03-06"] }), "calendar_unsettled");
  assert.equal(
    on("9 March 2036", deadline, { act: { first: "2036-03-03", last: "2036-03-03" } }),
    "calendar_unsettled",
  );
  // An extension, and a count that the law leaves open, are tried each way.
  const longer: rq.DayFrom = {
    ...deadline,
    rule: { ...rule, extension: { days: 5, count: "business", when: "w", citation: "c" } },
  };
  assert.equal(on("10 March 2026", longer), "against_unknown");
  const either: rq.DayFrom = {
    the: "either",
    of: [deadline, { the: "before", count: 1, unit: "months", of: { the: "act" } }],
  };
  assert.deepEqual(
    [on("3 February 2026", either), on("4 February 2026", either), on("20 March 2026", either)],
    ["yes", "against_unknown", "no"],
  );
  // The last day of February, where the month has no such day.
  const back: rq.DayFrom = { the: "before", count: 1, unit: "months", of: { the: "act" } };
  const act = { first: "2026-03-31", last: "2026-03-31" };
  assert.deepEqual([on("28 February 2026", back, { act }), on("1 March 2026", back, { act })], ["yes", "no"]);
  assert.equal(on("03/04/26", back), "day_unsettled");
  assert.equal(on("3 March 2026 at 11:30 pm PST", back), "day_unsettled");
  assert.equal(on("3 February 2026 at 11:30 pm AST", back), "yes");
  // A day read for another question, and none where that one isn't known.
  const other: rq.RuleQuestion = {
    ...of(0),
    question: "sent",
    takes: { kind: "day", test: null, called: [] },
    settledBy: [kind("post", "the post")],
  };
  const from = asking(
    { kind: "day", test: { stands: "after", than: { the: "question", question: "sent" } }, called: [] },
    { settledBy: [kind("log", "the log")] },
    [other],
  );
  const got = answer("q", { laid: [laid("a", "log", "5 March 2026")] });
  const sent = (...days: string[]) => answer("sent", { laid: days.map((d, i) => laid(`s${i}`, "post", d)) });
  const read1 = (...given: rq.AnswerGiven[]) => work(from, given).reads[0];
  assert.equal(read1(got, sent("4 March 2026"))?.reads, "yes");
  assert.equal(read1(got, sent("4 March 2026", "1 March 2026"))?.reads, "yes");
  assert.deepEqual(read1(got, sent("4 March 2026", "6 March 2026"))?.why, ["against_unknown"]);
  assert.deepEqual(read1(got)?.why, ["against_unknown"]);
  assert.deepEqual(read1(got, { ...sent("4 March 2026"), unread: ["x"] })?.why, ["against_unknown"]);
});

test("a thing done, voted, undone", () => {
  const looks = [look()];
  const lost = minutes("no", "10 February 2026: the motion to approve the contract failed", "2026-02-10");
  assert.equal(reads(vote(), { laid: [passed] }), "yes");
  assert.equal(reads(vote(), { laid: [lost] }), "other_day");
  assert.equal(reads(vote(), { laid: [lost], looks }), "no");
  assert.equal(reads(vote({ once: true }), { laid: [lost] }), "no");
  assert.equal(reads(vote(), { laid: [lost, passed], looks }), "shown_both_ways");
  assert.equal(reads(vote({}, { several: "last" }), { laid: [lost, passed] }), "yes");
  // "Not approved" isn't "approved", and a line that ends in the middle of a word hides nothing.
  assert.equal(reads(vote({ once: true }), { laid: [minutes("n", "24 February 2026: not ap-\nproved")] }), "no");
  assert.equal(reads(vote(), { laid: [minutes("n", "24 February 2026: item 5")] }), "says_nothing");
  assert.equal(reads(vote(), { laid: [minutes("n", "the contract was approved")] }), "day_missing");
  assert.equal(reads(vote(), { laid: [{ ...passed, day: read("10 February 2026") }] }), "says_several");
  // Undone later: the last of them governs, once the record says nothing after it.
  const undone = minutes("later", "24 February 2026: the contract was not approved");
  const early = minutes("early", "13 January 2026: approved", "2026-01-13");
  const last = vote({}, { several: "last" });
  const after = {
    id: "l",
    items: { "2026-01-13": "24-118 approved", "2026-02-24": "24-118: not approved" },
  };
  assert.equal(reads(last, { laid: [early, undone] }), "other_day");
  assert.equal(reads(last, { laid: [early, undone], looks: [look(after)] }), "no");
  assert.equal(
    reads(last, { laid: [early, undone], looks: [look({ ...after, listed: { reaches: "2026-02-28" } })] }),
    "record_incomplete,other_day".split(",").reverse().join(),
  );
  // A line found in the record that says it was undone, and that nobody laid, keeps the yes from being known.
  assert.equal(
    reads(vote(), { laid: [early], looks: [look({ items: { "2026-02-24": "24-118 adopted, then motion failed" } })] }),
    "named_unread",
  );
  // So does one that says no more than that, in the list's words or others, of no earlier day than the yes.
  const beside = (list: rq.RuleList, laid: rq.Laid, day: string, words: string) =>
    reads(list, { laid: [laid], looks: [look({ items: { [day]: `24-118 ${words}` } })] });
  for (const words of [": motion failed", ": not approved", "was rescinded"]) {
    assert.equal(beside(vote(), early, "2026-02-24", words), "named_unread", words);
    assert.equal(beside(last, early, "2026-02-24", words), "named_unread", words);
    assert.equal(beside(last, passed, "2026-01-13", words), "yes", words);
  }
  assert.equal(beside(vote(), passed, "2026-01-13", ": motion failed"), "named_unread", "each is tried");
  assert.equal(beside(vote(), passed, "2026-01-13", "was tabled"), "yes");
});

test("a vote by its counts", () => {
  const share = (of: unknown, stands: string, part: [number, number]) => vote({ share: { of, stands, part } });
  const counts = (inFavor: string, against: string, present: string | null = null) => ({
    laid: [
      {
        ...passed,
        votes: { inFavor: read(inFavor), against: read(against), present: present === null ? null : read(present) },
      },
    ],
    looks: [look()],
  });
  const twoThirds = share("voting", "at_least", [2, 3]);
  assert.equal(reads(twoThirds, counts("Ayes: 4", "Noes: two")), "yes");
  assert.equal(reads(twoThirds, counts("Ayes: 5", "Noes: 3")), "no");
  assert.equal(reads(share({ seats: 8 }, "more_than", [1, 2]), counts("Ayes: 4", "Noes: 0")), "no");
  assert.equal(reads(share("present", "more_than", [1, 2]), counts("Ayes: 4", "Noes: 2", "Present: 7")), "yes");
  assert.equal(reads(share("present", "more_than", [1, 2]), counts("Ayes: 4", "Noes: 2")), "says_nothing");
  assert.equal(reads(twoThirds, counts("Ayes: 4 of 8", "Noes: 2")), "says_several");
});

test("which name a document gives itself", () => {
  const list = asking(
    { kind: "named", yes: ["special meeting"], no: ["meeting", "regular meeting"] },
    { settledBy: [kind("agenda", "the agenda")] },
  );
  const by = (words: string) => reads(list, { laid: [laid("a", "agenda", words)] });
  assert.deepEqual(
    [
      by("Notice of SPECIAL  Meeting"),
      by("Regular meeting"),
      by("Special meeting, not a regular meeting"),
      by("Agenda"),
    ],
    ["yes", "no", "words_unknown", "says_nothing"],
  );
});

test("a record is silent only where it is whole and every item on the act is accounted for", () => {
  const by = (...looks: rq.RecordLooked[]) => reads(vote(), { looks });
  const { absence: absence_ } = of(1).takes as { absence: rq.AbsenceFrom };
  const whole = look();
  assert.equal(by(whole), "no");
  assert.equal(by(look({ items: { "2026-02-24": "24-118: continued to 10 March" } })), "no");
  assert.equal(by(look({ items: { "2026-02-24": "24-118: motion failed" } })), "no");
  const held = (over: object) => ({ ...whole, held: whole.held.map((h, i) => (i === 1 ? { ...h, ...over } : h)) });
  const term = (words: string, text: rq.WordsRead["text"] = "own") => ({
    ...whole,
    terms: [{ term: "number", read: read(words, text) }],
  });
  const cases: [rq.RecordLooked, string][] = [
    [look({ listed: { begins: "2026-01-13" } }), "record_incomplete"],
    [look({ listed: { reaches: "2026-03-02" } }), "record_incomplete"],
    // A calendar made in January can't tell of what was added in February.
    [look({ listed: { of: doc("calendar", { dated: "2026-01-10" }) } }), "record_incomplete"],
    [look({ listed: { through: "unchecked" } }), "text_unchecked,record_incomplete"],
    [held({ through: "part" }), "record_incomplete"],
    [held({ through: "unchecked" }), "text_unchecked,record_incomplete"],
    [held({ of: doc("minutes", { marks: [] }) }), "record_incomplete"],
    [term("the contract with Acme Paving of Port Ellery"), "term_missing"],
    [term("24-118", "machine"), "text_unchecked,term_missing"],
    [look({ items: { "2026-02-24": "24-118: approved, after it was continued to this day" } }), "named_unread"],
  ];
  for (const [l, why] of cases) assert.equal(by(l), why);
  {
    // A paper that wasn't read whole may name the act, though another of its day, or another look, says nothing of it.
    const beside = (through: rq.ReadThrough) => ({ ...whole.held[1], of: doc("minutes", { document: "b" }), through });
    const more = (through: rq.ReadThrough) => ({ ...whole, held: [...whole.held, beside(through)] }) as rq.RecordLooked;
    assert.equal(by(more("whole")), "no");
    assert.equal(by(more("part")), "record_incomplete");
    assert.equal(by(more("unchecked")), "text_unchecked,record_incomplete");
    assert.equal(by(whole, { ...more("part"), looked: "other" }), "record_incomplete");
    const yes = { laid: [passed], looks: [more("part")] };
    assert.equal(reads(vote(), yes), "record_incomplete", "it may tell that it was undone");
    assert.equal(reads(vote(), { ...yes, looks: [more("whole")] }), "yes");
    const calendar = { ...whole.listed[0], through: "part" as const, days: [] };
    const lists = { ...whole, listed: [...whole.listed, calendar] } as rq.RecordLooked;
    assert.equal(by(lists), "record_incomplete", "a list may hold a day that the other doesn't");
  }
  // An item can be a whole page: what is said of another matter on it accounts for nothing.
  const page = (words: string) => by(look({ items: { "2026-02-24": words } }));
  assert.equal(
    page("7. Contract 24-118 with Acme Paving.\n8. The parking plan was continued to 10 March."),
    "named_unread",
  );
  for (const other of [
    ". The parking plan was withdrawn",
    "; the parking plan withdrawn",
    "\n\nthe parking plan withdrawn",
    "\nParking plan withdrawn",
    ", and withdrawn was 24-119",
    ". Item 8: the motion failed",
  ])
    assert.equal(page(`Contract 24-118${other}`), "named_unread", other);
  assert.equal(page("Contract No. 24-118 with Acme Paving, Inc. was withdrawn.\n8. The parking plan was heard."), "no");
  assert.equal(page("7. Contract 24-118 was withdrawn.\n8. Item 7 came back before the council."), "named_unread");
  assert.equal(page("24-118 was withdrawn. The staff spoke of 24-118."), "named_unread");
  // A passage laid accounts for its own sentence, and not for what the page says of the act further on.
  const failed = minutes("no", "24 February 2026: 24-118, the motion to approve failed");
  const after = (more: string) =>
    reads(vote(), {
      laid: [failed],
      looks: [look({ items: { "2026-02-24": `24 February 2026: 24-118, the motion to approve failed.${more}` } })],
    });
  assert.equal(after("\n8. The parking plan was heard."), "no");
  // Beside it, a sentence that can't be read may be about the act.
  assert.equal(after(" It went through on a second reading."), "other_day,named_unread");
  assert.equal(after(" On a second vote it was adopted."), "other_day,named_unread");
  // A second look that finds what the first one's terms missed, or a meeting it didn't list, counts for both.
  assert.equal(by(whole, look({ id: "2", items: { "2026-02-24": "Acme Paving: item 5" } })), "named_unread");
  const more = { days: [{ day: "2026-02-17", read: read("17 February") }] };
  assert.equal(by(whole, { ...look({ id: "2", listed: more }) }), "record_incomplete");
  // A list without the words that show it to be one covers nothing, and its days count; one that isn't the body's is none.
  const shown = { ...absence_, listed: { ...absence_.listed, holds: ["Agreement"] } } as rq.AbsenceFrom;
  const beside = (over: Partial<rq.DocumentLaid>, own = false) =>
    reads(vote({ absence: { ...shown, listed: { ...shown.listed, fromBody: own } } }), {
      looks: [
        { ...whole, listed: whole.listed.map((one) => ({ ...one, of: { ...one.of, had: "from_body" as const } })) },
        look({ id: "2", listed: { ...more, of: doc("calendar", over) } }),
      ],
    });
  assert.equal(beside({ marks: [] }), "record_incomplete");
  assert.equal(beside({}, true), "no");
  // Two calendars, joined.
  const year_ = (begins: string, reaches: string) => ({
    ...(whole.listed[0] as rq.RecordLooked["listed"][number]),
    begins,
    reaches,
    year: null,
  });
  assert.equal(by({ ...whole, listed: [year_("2026-02-01", "2026-12-31"), year_("2025-01-01", "2026-01-31")] }), "no");
  assert.equal(
    by({ ...whole, listed: [year_("2026-02-02", "2026-12-31"), year_("2025-01-01", "2026-01-31")] }),
    "record_incomplete",
  );
  // By the years they name, where the list says that such a calendar is of a calendar year.
  const named = (year: string, dated: string | null = null) => ({
    ...year_("2026-01-13", "2026-02-24"),
    of: doc("calendar", { dated }),
    year: read(`Calendar of meetings, ${year}`),
  });
  const january = { act: { first: "2026-02-03", last: "2026-02-03" } };
  const two = (...listed: rq.RecordLooked["listed"]) => reads(vote(), { looks: [{ ...whole, listed }] }, january);
  assert.deepEqual(
    [
      two(named("2025"), named("2026")),
      two(named("2026")),
      two(named("2025-2026")),
      two(named("2025"), named("2026", "2026-01-20")),
    ],
    ["no", "record_incomplete", "record_incomplete", "record_incomplete"],
  );
  assert.equal(
    reads(vote({ absence: { ...absence_, yearly: false } }), { looks: [{ ...whole, listed: [named("2026")] }] }),
    "record_incomplete",
  );
  // An act whose day is not sure is looked for to its last.
  assert.equal(
    reads(
      vote(),
      { looks: [look({ listed: { reaches: "2026-03-05" } })] },
      { act: { first: "2026-03-03", last: "2026-03-06" } },
    ),
    "record_incomplete",
  );
});

test("a passage answers only where every word of it is known", () => {
  const on = (words: string, over: object = {}) =>
    reads(vote(over), { laid: [minutes("v", `24 February 2026: ${words}`)] });
  for (const words of [
    "the contract was not yet approved",
    "the motion to deny it was approved",
    "approved a motion to continue it",
    "staff asks that it be approved",
    "the contract was approved on introduction",
    "approved, pending review",
    "the contract got as far as being approved",
    // What another office approved is another act.
    "the contract was approved by the Planning Commission",
    "Contract With Acme Paving Put Off Was Approved",
  ])
    assert.equal(on(words), "words_unknown", words);
  const [q] = work(vote(), [answer("q", { laid: [minutes("v", "It was approved. The contract was heard.")] })]).reads;
  assert.deepEqual(q?.gave, [
    { by: "v", why: "words_unknown", sentences: ["It was approved.", "The contract was heard."] },
  ]);
  const moved = "a motion was made by Ana Ruiz, seconded by Lee Park, that this matter be";
  const cases: [string, string][] = [
    ["there being no objection, the item was approved", "yes"],
    ["This City Resolution was Adopted.", "yes"],
    ["the council approved the contract with Acme Paving, Inc. unanimously", "yes"],
    [`${moved}\nAdopted. The motion carried by the following vote:\nAye: 7- Ruiz, Park, and Ode\nNo: 1- Fife`, "yes"],
    ["Motion by Ana Ruiz, seconded by Lee Park, to approve the contract. Motion carried 5-0.", "yes"],
    // How a motion ended tells nothing without what it was for, nor what was moved without its end.
    ["the motion carried", "says_nothing"],
    [`${moved} approved.`, "says_nothing"],
    [`${moved} not approved. The motion carried.`, "other_day"],
    [`${moved} not approved. The motion failed.`, "says_both"],
    [`${moved} approved. The motion failed.`, "other_day"],
    // Taken off the consent calendar, it may have been decided by itself.
    ["the contract was not approved on the consent calendar", "words_unknown"],
  ];
  for (const [words, is] of cases) assert.equal(on(words), is, words);
  // Counts of a vote that the passage says was lost are of another one.
  const votes = { inFavor: read("5"), against: read("3"), present: null };
  const byCount = (words: string) =>
    reads(vote({ share: { of: "voting", stands: "more_than", part: [1, 2] } }), {
      laid: [{ ...minutes("v", `24 February 2026: ${words}`), votes }],
    });
  assert.equal(byCount("the motion to approve failed"), "says_both");
  assert.equal(byCount("the item was heard"), "says_nothing");

  const is = (words: string) => reads(amount(), { laid: [laid("a", "contract", words)] });
  for (const words of [
    "not to exceed $45,000 per year for three years",
    "Total price: $45,000. That is for each year.",
    "Total price: $48,000 plus $9,000 for risks",
    "Total price is increased by $5,000",
    "The total price is $30,000 and $42,000",
    "Deposit  Total price\n$5,000  $72,000",
    "Total price $30,000 $30,000 $60,000",
    "Total price: forty-eight thousand dollars ($72,000)",
    "Total price: $72,O00",
    "Total price: $4 8,000",
    "Total price: (Exhibit B)\nDeposit: $500",
    "a $72,000 total price",
    "not to exceed $72,000, payable monthly",
  ])
    assert.equal(is(words), "figure_unsettled", words);
  for (const words of [
    "The compensation to be paid by the City to Contractor under this Agreement is not to exceed $72,000.",
    "Total price:\n\n$72,000",
    "Total price: seventy-two thousand dollars ($72,000.00)",
  ])
    assert.equal(is(words), "yes", words);

  const log = (words: string, called = ["answered"]) =>
    reads(
      asking(
        { kind: "day", test: { stands: "on_or_before", than: { the: "act" } }, called },
        { settledBy: [kind("log", "the log")] },
      ),
      { laid: [laid("a", "log", words)] },
    );
  for (const words of [
    "Answered:\nNext review: 5 May 2026",
    "To be answered by 5 May 2026",
    "Not answered as of 5 May 2026",
  ])
    assert.equal(log(words), "day_unsettled", words);
  assert.deepEqual([log("Answered on Monday, March 2, 2026"), log("Answered on 5 May 2026")], ["yes", "no"]);
  // The few forms in which a longer sentence tells a day; and the day of the request itself, which is another.
  const got = (words: string) => log(words, ["received"]);
  assert.equal(
    got("We write on your request for the bridge plans, received by this office on 2 March 2026."),
    "day_unsettled",
  );
  assert.equal(
    got("This is in response to your request received by the Clerk on March 2, 2026, for bridge plans."),
    "yes",
  );
  assert.equal(got("On March 2, 2026, the Mayor's Office received your request for the bridge plans."), "yes");
  assert.equal(got("Complaint: noise\nReceived: 2 March 2026\nBy: Ode"), "yes");
  assert.equal(got("The City received your request dated March 2, 2026, for bridge plans."), "day_unsettled");
  assert.equal(got("Your request received on March 2, 2026 was incomplete and is held."), "day_unsettled");
  const named = asking(
    { kind: "named", yes: ["special meeting"], no: ["regular meeting"] },
    { settledBy: [kind("agenda", "the agenda")] },
  );
  assert.equal(reads(named, { laid: [laid("a", "agenda", "This is not a regular meeting")] }), "words_unknown");
});

test("a sentence accounts for an item only where it speaks of the act alone", () => {
  const item = (words: string) => reads(vote(), { looks: [look({ items: { "2026-02-24": words } })] });
  for (const words of [
    "24-118 was heard and Baker's contract continued to 10 March",
    "Contract 24-118 was heard, Baker's continued to 10 March",
    "24-118 was not withdrawn",
    "The request that 24-118 be withdrawn was denied",
    "24-118 was withdrawn from the consent calendar",
    "24-118 was continued to later in the meeting",
    "The parking plan was withdrawn after 24-118 was heard",
    "24-118 replaces the contract withdrawn in May",
    "The motion to amend 24-118: motion failed",
    "24-118: the motion failed. A second motion passed.",
  ])
    assert.equal(item(words), "named_unread", words);
  for (const words of [
    "5. Contract No. 24-118 with Acme Paving was withdrawn by staff",
    "Contract 24-118 was continued to Tuesday, March 10, 2026",
    "24-118: motion failed, Ayes 3, Noes 5",
    "Withdrawn: 24-118",
  ])
    assert.equal(item(words), "no", words);
  // An act named by the list's own words needs no passage, and is looked for whatever a look says.
  const { absence } = of(1).takes as Extract<rq.Takes, { kind: "vote" }>;
  const own = [{ term: "hearing", calls: "that a hearing was held", words: ["hearing", "heard"] }];
  const listed = (over: Parameters<typeof look>[0]) =>
    reads(vote({ absence: { ...absence, terms: own } }), { looks: [{ ...look(over), terms: [] }] });
  assert.equal(listed({}), "no");
  assert.equal(listed({ items: { "2026-02-24": "The hearing was withdrawn" } }), "no");
  assert.equal(listed({ items: { "2026-02-24": "The hearing on vacancies" } }), "named_unread");
  // Without such words, silence doesn't rest on one word that somebody chose, nor on one within the other.
  const by = (...words: string[]) =>
    reads(vote(), {
      looks: [{ ...look(), terms: words.map((w, i) => ({ term: i ? "contractor" : "number", read: read(w) })) }],
    });
  assert.deepEqual(
    [by("24-118"), by("Acme", "Acme Paving"), by("24-118", "Acme")],
    ["term_missing", "term_missing", "no"],
  );
  // Two meetings on one day, and the minutes of one.
  const twice = look({
    listed: { days: [...MEETINGS, "2026-02-24"].map((d) => ({ day: d, read: read(d) })) },
  });
  assert.equal(reads(vote(), { looks: [twice] }), "record_incomplete");
});

test("a record that is one file", () => {
  const list = asking(of(2).takes, { settledBy: of(2).settledBy });
  assert.equal(reads(list, { looks: [orders()] }), "no");
  assert.equal(reads(list, { looks: [orders(["the manager declares an emergency"])] }), "named_unread");
  assert.equal(reads(list, { looks: [orders([], { reaches: "2026-03-02" })] }), "record_incomplete");
  assert.equal(reads(list, { looks: [{ ...orders(), held: [] }] }), "record_incomplete");
});

test("what the keeper of the record wrote, and what outranks what", () => {
  const letter = (words: string, dated: string | null) => laid("k", "letter", words, { doc: { dated } });
  const none = letter("The council took no vote on contract 24-118.", "2026-04-02");
  assert.equal(reads(vote(), { keeper: [none] }), "no");
  assert.equal(
    reads(vote(), { keeper: [letter("The council took no vote on the contract.", "2026-03-02")] }),
    "other_day",
  );
  assert.equal(reads(vote(), { keeper: [letter("The council took no vote on the contract.", null)] }), "day_missing");
  assert.equal(reads(vote(), { keeper: [none], laid: [passed] }), "shown_both_ways");
  // Of one meeting, and not of the others.
  assert.equal(
    reads(vote(), { keeper: [letter("On 24 February 2026 the council took no vote on the contract.", "2026-04-02")] }),
    "other_day",
  );
  // The act was on the 3rd or the 5th: by the 3rd none was taken, and one on the 4th may have come in time.
  const by = (words: string, last: string) =>
    reads(
      vote(),
      { keeper: [letter(`The council took no vote on the contract ${words}.`, "2026-04-02")] },
      { act: { first: "2026-03-03", last } },
    );
  assert.equal(by("by 3 March 2026", "2026-03-05"), "other_day");
  assert.equal(by("by 5 March 2026", "2026-03-05"), "no");
  // Nor does a stretch that begins after the last day tell of what was done before it.
  assert.equal(by("between 10 March 2026 and 1 April 2026", "2026-03-03"), "other_day");
  // A day that no "by" leads to may be a meeting's, unless it is the letter's own, set apart from the rest.
  const day = (words: string, dated = "2026-04-02") =>
    reads(vote(), { keeper: [letter(`The council took no vote on the contract${words}.`, dated)] });
  for (const words of [", 10 March 2026", " (10 March 2026)", " - 10 March 2026", " for 10 March 2026"])
    assert.equal(day(words), "other_day", words);
  assert.deepEqual([day(", 2 April 2026"), day(" for 2 April 2026")], ["no", "other_day"]);
  assert.equal(
    reads(vote(), { keeper: [letter("By 10 March 2026, the council took no vote on the contract.", "2026-04-02")] }),
    "no",
  );
  assert.equal(
    reads(vote(), { keeper: [letter("It took no vote on 24-119, and approved 24-118.", "2026-04-02")] }),
    "says_both",
  );
  assert.equal(
    reads(vote(), { keeper: [none, { ...letter("We are looking.", "2026-04-02"), laid: "k2" }] }),
    "says_nothing",
  );
  // What the record holds may say otherwise than its keeper, or than a passage that shows the thing on another day.
  const approving = look({ items: { "2026-02-24": "24-118: approved" } });
  const part = { ...look(), held: look().held.map((h) => ({ ...h, through: "part" as const })) };
  const lateOnce = { laid: [minutes("late", "10 March 2026: approved", "2026-03-10")] };
  for (const [looked, why] of [
    [approving, "named_unread"],
    [part, "record_incomplete"],
    [look({ without: ["2026-02-24"] }), "no"],
  ] as const) {
    assert.equal(reads(vote(), { keeper: [none], looks: [looked] }), why);
    assert.equal(reads(vote({ once: true }), { ...lateOnce, looks: [looked] }), why);
  }
  const minutesKind = of(1).settledBy[0] as rq.SettlingInTurn;
  const order = (...kinds: rq.SettlingInTurn[]) => vote({}, { settledBy: kinds });
  const [before, later] = [kind("resolution", "the resolution"), kind("report", "the report", { alone: true })];
  const says = (as: string) => laid("s", as, "approved 24 February 2026");
  assert.equal(
    reads(order(before, minutesKind), { laid: [says("resolution")], looks: [look()], keeper: [none] }),
    "yes",
  );
  assert.equal(reads(order(minutesKind, later), { laid: [says("report")], looks: [look()] }), "no");
  assert.equal(reads(order(minutesKind, later), { laid: [says("report")] }), "yes");
  // Silence, but for a passage of the same rank that can't be read.
  assert.equal(reads(vote(), { looks: [look()], laid: [minutes("x", "item 5")] }), "says_nothing");
});

test("known words that together say something else give no reading", () => {
  const on = (words: string) => reads(vote(), { laid: [minutes("v", `24 February 2026: ${words}`)] });
  for (const words of [
    "the council approved the request for a special meeting on Contract 24-118",
    "the agenda with the contract was approved",
    "the contract was approved for the agenda",
    "the contract was approved by the county",
    "the contract with Acme Paving First Reading was approved",
    "the council approved contract not 24-118",
  ])
    assert.equal(on(words), "words_unknown", words);
  const moved = "motion to approve the contract was made by Ana Ruiz.";
  for (const end of ["The motion on item 6 carried.", "The item was passed to the meeting.", "Item 6 was passed."])
    assert.equal(on(`${moved} ${end}`), "says_both", end);
  assert.equal(on(`${moved} The motion carried. The motion failed.`), "says_both");
  // A count that denies the words, and one that a higher share could explain.
  for (const [words, is] of [
    ["the contract was approved by the following vote: Ayes 2, Noes 5", "says_both"],
    ["the contract was approved 3-3", "says_both"],
    ["the contract was approved by the following vote: Ayes 5, Noes 2", "yes"],
    ["Contract No 24-118 was approved, 5 votes to 0", "yes"],
    ["the motion to approve the contract failed, Ayes 7, Noes 0", "says_both"],
    ["the motion to approve the contract failed, Ayes 4, Noes 3", "other_day"],
  ] as const)
    assert.equal(on(words), is, words);

  // The day of a thing done is no other's.
  const test = { stands: "on_or_before", than: { the: "act" } } as const;
  const log = { settledBy: [kind("log", "the log")] };
  const list = asking({ kind: "done", words: ["posted"], undoneBy: [], once: true, test, absence: null }, log);
  const posted = (words: string) => reads(list, { laid: [laid("p", "log", words)] });
  for (const words of [
    "The agenda for the meeting of 10 March 2026 was posted.",
    "The 10 March 2026 agenda was posted.",
    "The notice dated 1 March 2026 was posted.",
    "The notice received on 1 March 2026 was posted.",
  ])
    assert.equal(posted(words), "day_unsettled", words);
  assert.equal(posted("On 2 March 2026 the notice was posted."), "yes");
  const told = (lead: string) =>
    reads(asking({ kind: "day", test, called: ["received"] }, log), {
      laid: [laid("d", "log", `${lead} your request was received by this office on 2 March 2026.`)],
    });
  assert.deepEqual(
    [told("This letter confirms that"), told("You state that"), told("We cannot confirm that")],
    ["yes", "day_unsettled", "day_unsettled"],
  );

  for (const words of [
    "For item 3, the total price shall be $45,000.",
    "The total price for goods is $45,000. The total price for services is $20,000.",
    "The total price is under $72,000.",
  ])
    assert.equal(reads(amount(), { laid: [laid("a", "contract", words)] }), "figure_unsettled", words);

  // What was put off to this very meeting may have been decided there.
  const item = (words: string) => reads(vote(), { looks: [look({ items: { "2026-02-24": `5. 24-118 ${words}` } })] });
  for (const words of [
    "continued to this meeting. Ayes: 7.",
    "continued to 24 February. Ayes: 7.",
    "withdrawn on 10 February 2026. Ayes: 7.",
    "motion failed. Motion by Ana Ruiz, seconded by Lee Park. Ayes: 7.",
    "withdrawn.\n8. Items 3 through 7. Vote 7-0.",
  ])
    assert.equal(item(words), "named_unread", words);
  const letter = (when: string) =>
    reads(vote(), {
      keeper: [
        laid("k", "letter", `${when} the council took no vote on the contract`, { doc: { dated: "2026-03-10" } }),
      ],
    });
  assert.deepEqual([letter("On 3 March 2026"), letter("On Tuesday")], ["other_day", "other_day"]);
  const calendar = (over: Partial<rq.RecordLooked["listed"][number]>) => {
    const l = look();
    return reads(vote(), { looks: [{ ...l, listed: l.listed.map((x) => ({ ...x, ...over })) }] });
  };
  assert.equal(calendar({ year: read("Meetings, fiscal year 2026") }), "record_incomplete");
  assert.equal(calendar({ of: doc("calendar"), reaches: "2026-01-20" }), "record_incomplete");
});

test("what can't be read is never told as what isn't there", () => {
  // Every place in a document of one act where the answer may stand, as a copy and a checker find them.
  const whole = (list: rq.RuleList, as: string, first: string, more: string, over: object = {}) => {
    const text = `${first} ${more}`;
    const elsewhere = standsIn(list, "q", text, place).map((s) => read(text.slice(s.start, s.end)));
    const got = [first, ...elsewhere.map((e) => e.words)].includes(more);
    return [got, reads(list, { laid: [laid("a", as, first, { elsewhere, ...over })] })];
  };
  const price = "Total price: $45,000.";
  assert.deepEqual(whole(amount(), "contract", price, "The parties agree."), [false, "no"]);
  for (const more of [
    "A sum not to exceed £48,000 if the auditor agrees.",
    "A sum not to exceed 72,000.",
    "A $72,000 not-to-exceed amount.",
    "The total price is set out in Schedule B.",
  ])
    assert.deepEqual(whole(amount(), "contract", price, more), [true, "figure_unsettled"], more);
  const one = { settledBy: [kind("log", "the log", { ofOneAct: true })] };
  const than = { stands: "on_or_before", than: { the: "act" } } as const;
  const day = asking({ kind: "day", test: than, called: ["received"] }, one);
  assert.deepEqual(whole(day, "log", "Received: 2 March 2026.", "It was received again on 5 March."), [
    true,
    "day_unsettled",
  ]);
  const minute = { settledBy: [kind("minutes", "the resolution", { ofOneAct: true })] };
  const approved = "24 February 2026: the contract was approved.";
  const rescinded = "The contract was rescinded.";
  assert.deepEqual(whole(vote({}, minute), "minutes", approved, rescinded), [true, "words_unknown"]);
  const votes = { inFavor: read("5"), against: read("2"), present: null };
  const share = vote({ share: { of: "voting", stands: "more_than", part: [1, 2] } }, minute);
  assert.deepEqual(whole(share, "minutes", approved, "Ayes 2, Noes 5.", { votes }), [true, "says_both"]);
  // A calendar in which no day was found.
  const l = look();
  const empty = { ...l, listed: l.listed.map((x) => ({ ...x, days: [] })) };
  assert.equal(reads(vote(), { looks: [empty] }), "record_incomplete");
  assert.deepEqual(
    daysIn("Meetings: 2 March, 16 March 2026", place).map((d) => d.day),
    [null, "2026-03-16"],
  );
  // A day that lacks its year or its date may be one of that month alone.
  const may = (day: string) => ["10 March", "March 2026", "10"].filter((one) => mayBeDay(one, day, place));
  assert.deepEqual(may("2026-03-10"), ["10 March", "March 2026", "10"]);
  assert.deepEqual(may("2026-02-10"), ["10"]);
  // One that takes its month from the next is a day that can't be told, and a room's or an item's number is none.
  for (const words of ["3, 10 and 24", "3-24", "The 3rd and the 24th of", "Meetings: 3, 24"])
    assert.deepEqual(
      daysIn(`${words} February 2026`, place).map((d) => d.day),
      [null, "2026-02-24"],
      words,
    );
  for (const words of ["Room 4,", "Item 4 \u2013", "Resolution 24-118,"])
    assert.deepEqual(
      daysIn(`${words} 24 February 2026`, place).map((d) => d.day),
      ["2026-02-24"],
      words,
    );
});
