// How a question reads by itself: each kind, each way it may not be known, several documents, and a record's silence.
import assert from "node:assert/strict";
import { test } from "node:test";
import type * as rq from "../contract.ts";
import { answer, asking, contracts, doc, kind, laid, look, orders, read, reads, usd, work } from "./support.ts";

const of = (i: number) => contracts().questions[i] as rq.RuleQuestion;
const vote = (over: object = {}, more: Partial<rq.RuleQuestion> = {}) =>
  asking({ ...of(1).takes, ...over } as rq.Takes, { settledBy: of(1).settledBy, ...more });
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
    [with_({ doc: { marks: [] } }), "not_that_document", "not_that_document"],
    [with_({ doc: { as: "letter" } }), "not_that_document", "not_that_document"],
    [with_({ shows: read("the parties agree") }), "says_nothing", "says_nothing"],
  ];
  for (const [one, alone, beside] of cases) {
    assert.equal(reads(amount(), { laid: [one] }), alone);
    assert.equal(reads(amount(), { laid: [good, one] }), beside);
  }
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
  const lost = minutes("no", "10 February 2026: the motion failed", "2026-02-10");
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
  const undone = minutes("later", "24 February 2026: rescinded, not approved");
  const early = minutes("early", "13 January 2026: approved", "2026-01-13");
  const last = vote({}, { several: "last" });
  const after = {
    id: "l",
    items: { "2026-01-13": "24-118 approved", "2026-02-24": "24-118: rescinded, not approved" },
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
    ["yes", "no", "shown_both_ways", "says_nothing"],
  );
});

test("a record is silent only where it is whole and every item on the act is accounted for", () => {
  const by = (...looks: rq.RecordLooked[]) => reads(vote(), { looks });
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
    [look({ listed: { begins: "2026-01-04" } }), "record_incomplete"],
    [look({ listed: { reaches: "2026-03-02" } }), "record_incomplete"],
    // A calendar made in January can't tell of what was added in February.
    [look({ listed: { of: doc("calendar", { dated: "2026-01-10" }) } }), "record_incomplete"],
    [look({ listed: { through: "unchecked" } }), "text_unchecked,record_incomplete"],
    [held({ through: "part" }), "record_incomplete"],
    [held({ through: "unchecked" }), "text_unchecked,record_incomplete"],
    [held({ of: doc("minutes", { marks: [] }) }), "record_incomplete"],
    [term("the contract with Acme Paving of Port Ellery"), "term_missing"],
    [term("24-118", "machine"), "text_unchecked"],
    [look({ items: { "2026-02-24": "24-118: approved, after it was continued to this day" } }), "named_unread"],
  ];
  for (const [l, why] of cases) assert.equal(by(l), why);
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
  assert.equal(
    page("Contract No. 24-118, for paving Oak St. and Elm St., was withdrawn.\n8. The parking plan was heard."),
    "no",
  );
  assert.equal(page("24-118 was withdrawn. The staff spoke of 24-118."), "named_unread");
  // A passage laid accounts for its own sentence, and not for what the page says of the act further on.
  const failed = minutes("no", "24 February 2026: 24-118, the motion failed");
  const after = (more: string) =>
    reads(vote(), {
      laid: [failed],
      looks: [look({ items: { "2026-02-24": `24 February 2026: 24-118, the motion failed.${more}` } })],
    });
  assert.equal(after(" The parking plan was heard."), "no");
  assert.equal(after(" On a second vote it was adopted."), "other_day,named_unread");
  // A second look that finds what the first one's terms missed, or a meeting it didn't list, counts for both.
  assert.equal(by(whole, look({ id: "2", items: { "2026-02-24": "Acme Paving: item 5" } })), "named_unread");
  const more = { days: [{ day: "2026-02-17", read: read("17 February") }] };
  assert.equal(by(whole, { ...look({ id: "2", listed: more }) }), "record_incomplete");
  // Two calendars, joined.
  const year = (begins: string, reaches: string) => ({
    ...(whole.listed[0] as rq.RecordLooked["listed"][number]),
    begins,
    reaches,
  });
  assert.equal(by({ ...whole, listed: [year("2026-02-01", "2026-12-31"), year("2025-01-01", "2026-01-31")] }), "no");
  assert.equal(
    by({ ...whole, listed: [year("2026-02-02", "2026-12-31"), year("2025-01-01", "2026-01-31")] }),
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
  assert.equal(reads(vote(), { keeper: [letter("The council took no vote on it.", "2026-03-02")] }), "other_day");
  assert.equal(reads(vote(), { keeper: [letter("The council took no vote on it.", null)] }), "day_missing");
  assert.equal(reads(vote(), { keeper: [none], laid: [passed] }), "shown_both_ways");
  assert.equal(
    reads(vote(), { keeper: [letter("It took no vote on 24-119, and approved 24-118.", "2026-04-02")] }),
    "says_both",
  );
  assert.equal(
    reads(vote(), { keeper: [none, { ...letter("We are looking.", "2026-04-02"), laid: "k2" }] }),
    "says_nothing",
  );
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
