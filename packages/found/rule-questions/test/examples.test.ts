// The design's own examples, whole: from the documents to what is stated and the sentences that say why.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as rq from "../contract.ts";
import { answer, asking, contracts, doc, kind, laid, look, orders, place, read, work } from "./support.ts";

const amount = answer("amount", { laid: [laid("a", "contract", "for a sum not to exceed $72,000")] });
const noEmergency = answer("emergency", { looks: [orders()] });
const minutesOf = (day: string) => ({ doc: { document: `minutes ${day}` } });

test("a contract for $72,000 that no minutes show a vote on was signed against the rule", () => {
  const worked = work(contracts(), [amount, answer("vote", { looks: [look()] }), noEmergency]);
  assert.deepEqual(worked.states, {
    is: "not_followed",
    restsOn: ["in_force", "binds", { question: "amount" }, { question: "vote" }, { question: "emergency" }],
    bothWays: [],
    compares: null,
  });
  const say = rq.sayings(contracts(), worked);
  assert.deepEqual(
    say.map((s) => [s.question, s.says]),
    contracts().questions.map((q, i) => [q.question, i === 0 ? q.says.yes : q.says.no]),
  );
  assert.equal(say[1]?.blanks.record, "the council's approved minutes");
  assert.equal(say[1]?.blanks.than, "2026-03-03");
});

test("the same contract, adopted with a whole consent calendar that says nothing of a vote, is undetermined", () => {
  const looks = [look({ items: { "2026-02-24": "Consent calendar: 5. Contract 24-118 with Acme Paving" } })];
  const { states, reads } = work(contracts(), [amount, answer("vote", { looks }), noEmergency]);
  assert.equal(states.is, "undetermined");
  assert.deepEqual(states.is === "undetermined" && states.missing, [
    {
      needs: { question: "vote" },
      why: ["named_unread"],
      days: [],
      calls: ["the council's approved minutes", "the council's calendar of meetings", "a letter of the clerk"],
    },
  ]);
  assert.equal(reads[1]?.reads, "not_known");
  // Whoever finds the line by which the whole calendar was adopted has the vote.
  const vote = laid("v", "minutes", "On 24 February 2026 the consent calendar was approved.", minutesOf("2026-02-24"));
  assert.equal(work(contracts(), [amount, answer("vote", { looks, laid: [vote] })]).states.is, "followed");
});

test("a missing meeting is named, and a ratification after the signing alone settles nothing", () => {
  const looks = [look({ without: ["2026-02-10"] })];
  const late = laid("v", "minutes", "On 10 March 2026 the contract was approved.", minutesOf("2026-03-10"));
  const { states } = work(contracts(), [amount, answer("vote", { looks, laid: [late] }), noEmergency]);
  assert.ok(states.is === "undetermined");
  assert.deepEqual(
    states.missing.map((m) => [m.why, m.days]),
    [[["record_incomplete"], ["2026-02-10"]]],
  );
  const alone = work(contracts(), [amount, answer("vote", { laid: [late] }), noEmergency]);
  assert.deepEqual(alone.reads[1]?.why, ["other_day"]);
});

test("an agenda due 72 hours before a meeting", () => {
  const agenda = (over: Partial<rq.SettlingInTurn> = {}, once = true) =>
    asking(
      {
        kind: "done",
        words: ["posted"],
        undoneBy: [],
        once,
        test: { stands: "before", than: { the: "before", count: 3, unit: "days", of: { the: "act" } } },
        absence: null,
      },
      { settledBy: [{ ...kind("note", "the clerk's note of posting"), ...over }] },
    );
  const on = (day: string, over = {}, once = true) => {
    const meeting = { first: "2026-03-04", last: "2026-03-04" };
    const w = work(agenda(over, once), [answer("q", { laid: [laid("n", "note", `Posted ${day}`)] })], {
      by: { act: meeting },
    });
    return [w.states.is, w.reads[0]?.why.join()];
  };
  assert.deepEqual(on("28 February 2026"), ["followed", ""]);
  assert.deepEqual(on("1 March 2026"), ["undetermined", "same_day"]);
  assert.deepEqual(on("2 March 2026"), ["not_followed", ""]);
  // Another posting may have come before it.
  assert.deepEqual(on("2 March 2026", {}, false), ["undetermined", "other_day"]);
  // A page captured the day before the meeting shows that the agenda was there, and not since when.
  assert.deepEqual(on("3 March 2026", { gives: "by_then" }), ["undetermined", "only_by_then"]);
  assert.deepEqual(on("27 February 2026", { gives: "by_then" }), ["followed", ""]);
});

test("'promptly' has no measure, and the days between stand beside it", () => {
  const day = (question: string): rq.RuleQuestion => ({
    ...(contracts().questions[0] as rq.RuleQuestion),
    question,
    takes: { kind: "day", test: null, called: [] },
    settledBy: [kind(question, `the ${question}`)],
    says: { yes: `The ${question} is of {{day}}.`, no: "-", notKnown: `When the ${question} came is not known.` },
    samples: [],
  });
  const promptly: rq.Takes = {
    kind: "judgment",
    beside: ["request", "reply"],
    span: { from: "request", to: "reply" },
  };
  const list = asking(promptly, { settledBy: [] }, [day("request"), day("reply")]);
  const given = [
    answer("request", { laid: [laid("a", "request", "Received 1 June 2025")] }),
    answer("reply", { laid: [laid("b", "reply", "30 December 2025")] }),
  ];
  const { states, ...worked } = work(list, given);
  assert.deepEqual(states.is === "no_measure" && states.judgments, [{ question: "q", days: 212 }]);
  assert.deepEqual(
    rq.sayings(list, { ...worked, states }).map((s) => [s.question, s.blanks.day]),
    [
      ["q", null],
      ["request", "2025-06-01"],
      ["reply", "2025-12-30"],
    ],
  );
  // Where the list leaves a reading of the law open, the rule isn't said to have no measure.
  const open: rq.Takes = { kind: "open", because: "readings", ways: ["from the request", "from its last page"] };
  const { states: left } = work(asking(open, { settledBy: [] }), []);
  assert.deepEqual(left.is === "undetermined" && left.missing.map((m) => m.why), [["left_open"]]);
  // Nor where something else that matters is missing too.
  const amountOf = { ...(contracts().questions[0] as rq.RuleQuestion) };
  const both = {
    ...asking(promptly, { settledBy: [] }, [amountOf]),
    kept: { all: [{ question: "q" }, { question: "amount" }] },
  };
  assert.equal(work(both, []).states.is, "undetermined");
});

test("what a member is shown before laying a passage, and what the program finds elsewhere in its document", () => {
  const text =
    "AGREEMENT\n\nTotal price: $48,000 for the work.\nThe sum paid is not to\nexceed $72,000. A fee of $90,000 is no part.";
  const found = rq.standsIn(contracts(), "amount", text, place);
  assert.deepEqual(
    found.map((f) => text.slice(f.start, f.end)),
    ["Total price: $48,000 for the work.", "The sum paid is not to\nexceed $72,000."],
  );
  // Whatever a member marks is widened to the whole sentence.
  const marked = { start: text.indexOf("$72,000"), end: text.indexOf("$72,000") + 7 };
  assert.deepEqual(rq.wholeSentences(contracts(), "amount", text, marked, place), found[1]);
  const one = laid("a", "contract", "Total price: $48,000");
  const by = { place, corrected: [], level: "city", act: null } as const;
  const shown = rq.readLaid(contracts(), "amount", one, by);
  assert.ok(
    shown.ok && "figure" in shown.value && "value" in shown.value.figure && shown.value.figure.value === "48000",
  );
  const elsewhere = [read("not to exceed $72,000")];
  assert.deepEqual(rq.readLaid(contracts(), "amount", { ...one, elsewhere }, by), { ok: false, why: "says_several" });
  assert.deepEqual(rq.readLaid(contracts(), "amount", { ...one, of: doc("contract", { copy: null }) }, by), {
    ok: false,
    why: "no_copy",
  });
  assert.deepEqual(
    rq.daysIn("Signed 3 March 2026; filed March 5", place).map((d) => d.day),
    ["2026-03-03", null],
  );
});
