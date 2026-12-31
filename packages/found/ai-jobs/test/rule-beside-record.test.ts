// A rule beside the record, on an invented matter, with replies written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import { begin, type Message, next, outcomeOf, take } from "@civicsmith/found-ai-exchange";
import { type DayKind, type Document, ruleBesideRecord } from "../contract.ts";
import { countsOtherwise, dayLimitIn } from "../src/day-limit.ts";
import { HANDED, pinOf } from "./pin.ts";

const RULES: Document = {
  id: "r-1",
  title: "Rules on\nappeals",
  text: `1. The board shall decide an appeal within ten days after it is filed.
2. The time in Rule 1 does not run while the building is closed.
3. Its decision shall be sent within 5 business days after it is made.`,
};
const MINUTES: Document = {
  id: "m-1",
  title: "Minutes",
  text: "The appeal was filed on 3 March 2042. The building was closed until 14 March 2042. The board decided the appeal on 20 March 2042.",
};
const DECIDED = { id: "pt-a", words: "How soon the appeal was decided." };
const SENT = { id: "pt-b", words: "How soon the decision was sent." };
const BUSINESS = new Map([
  ["2042-03-03 2042-03-14", 9],
  ["2042-03-03 2042-03-20", 12],
  ["2042-03-14 2042-03-20", 3],
]);
const countDays = (from: string, to: string, kind: DayKind): number | null =>
  kind === "business" ? (BUSINESS.get(`${from} ${to}`) ?? null) : (Date.parse(to) - Date.parse(from)) / 86_400_000;
type Input = Parameters<typeof ruleBesideRecord>[1];
const MATTER: Input = {
  ...{ rule: [RULES], record: [MINUTES], points: [DECIDED, SENT, { id: "pt-c", words: " " }] },
  ...{ countDays, holidays: ["2042-03-17"] },
};

function made(changed: Partial<Input> = {}) {
  const job = ruleBesideRecord(HANDED, { ...MATTER, ...changed });
  assert.ok(job.ok);
  return job;
}
/** Drives a job to its end, each message answered in turn, and the last answer given again as often as it is asked for. */
function driven(changed: Partial<Input>, ...replies: readonly unknown[]) {
  const { job, resultOf } = made(changed);
  let state = begin(job);
  const sent: Message[] = [];
  for (let message = next(job, state); message !== null; message = next(job, state)) {
    sent.push(message);
    state = take(job, state, message.id, JSON.stringify(replies[Math.min(sent.length, replies.length) - 1]));
  }
  const outcome = outcomeOf(job, state);
  assert.ok(outcome !== null);
  return { sent, outcome, ...resultOf(outcome) };
}
const quote = ({ id, text }: Document, words: string) => ({ document: id, from: text.indexOf(words), text: words });
const [LIMIT, EXCEPTION, SENDING] = [
  quote(RULES, "1. The board shall decide an appeal within ten days after it is filed."),
  quote(RULES, "2. The time in Rule 1 does not run while the building is closed."),
  quote(RULES, "3. Its decision shall be sent within 5 business days after it is made."),
];
const [FILED, CLOSED, DONE] = [
  quote(MINUTES, "The appeal was filed on 3 March 2042."),
  quote(MINUTES, "The building was closed until 14 March 2042."),
  quote(MINUTES, "The board decided the appeal on 20 March 2042."),
];
const AGAINST = { code: "held", ways: null, other: "count", quotes: [LIMIT, EXCEPTION] };
const OPEN = { label: "open", rule: [], record: [], count: "none" };

const QUESTION = `Each of R1 and R2 names one thing on which a rule lays something down. The rule stands in P1. What was done stands in P2. Set the one beside the other, for a member to go on from: this is a comparison and no finding. Give each row one label. aligns: the record shows that what was done agrees with what the rule asks on this, and so too where the rule makes an exception, or lets its limit go, for just such a case as the record shows. diverges: the record shows that what was done differs from what the rule asks on this, and nothing in the rule excepts it. open: the record doesn't tell what was done on this. For each row that isn't open give every sentence that its label rests on. In "rule" give each sentence of the rule that settles it, and the exception where it is that which settles it, with the time or the condition in it; of a sentence that runs over to the next page, the part that has the time or the condition is enough. In "record" give each sentence of the record that shows what was done, with its day where a day matters; where an exception settles it, give also each that shows that the case is one of the exception. Give nothing for a row that is open. Count no days yourself: the program has counted them. In "count" give, for each row whose label rests on how many days lie between two days, a count that shows it. Where the rule says days alone, they are calendar days. For business days, these are the holidays: 2042-03-17.`;

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("the first message, to the letter, and the version that its words have", () => {
  const { job } = made();
  assert.equal(
    next(job, begin(job))?.said,
    `${QUESTION}

[P1] Rules on appeals
P1.1 1. The board shall decide an appeal within ten days after it is filed.
P1.2 2. The time in Rule 1 does not run while the building is closed.
P1.3 3. Its decision shall be sent within 5 business days after it is made.

[P2] Minutes
P2.1 The appeal was filed on 3 March 2042.
P2.2 The building was closed until 14 March 2042.
P2.3 The board decided the appeal on 20 March 2042.

Days counted by the program between the days that P2 tells of. The first day isn't counted itself, and the last day is.
D1 from 2042-03-03 to 2042-03-14: 11 calendar days
D2 from 2042-03-03 to 2042-03-14: 9 business days
D3 from 2042-03-03 to 2042-03-20: 17 calendar days
D4 from 2042-03-03 to 2042-03-20: 12 business days
D5 from 2042-03-14 to 2042-03-20: 6 calendar days
D6 from 2042-03-14 to 2042-03-20: 3 business days

[R1] How soon the appeal was decided.
[R2] How soon the decision was sent.

${QUESTION}

Answer with one JSON object and nothing else, with exactly these fields:
- "R1", "R2": {"label": "aligns", "diverges" or "open", "rule": a list of the numbers of the rule's sentences, or an empty one, "record": the same of the record's, "count": the number of a count, or "none"}`,
  );
  assert.deepEqual(
    [job.version, pinOf(job, new Map([["R2", OPEN]]))],
    ["1", "3721a891b4f508edb5cc628c5a573d10fc7910d9cadaf962a83a47dcd2beb29d"],
  );
  // Where no business days are counted, the AI is told of none.
  const calendar = made({ holidays: null }).job.asks(null);
  assert.ok(calendar.includes("D3 from 2042-03-14 to 2042-03-20: 6 calendar days"));
  assert.ok(!calendar.includes("holidays") && !calendar.includes("D4"));
});

// canon:0cznyk — `found/ai-jobs`: the jobs asked of an AI through the exchange, each with its layout, form and checks
test("where an exception decides, every sentence that shows it is in the result; what is open is asked about once more", () => {
  const first = {
    R1: { label: "aligns", rule: ["P1.1", "P1.2"], record: ["P2.3", "P2.1", "P2.2"], count: "D3" },
    R2: { label: "open", rule: ["P1.3"], record: [], count: "none" },
  };
  const taken = { R2: { label: "diverges", rule: ["P1.3"], record: ["P2.3"], count: "none" } };
  const { sent, outcome, points } = driven({}, first, taken);
  assert.deepEqual([outcome.ended, sent.map(({ purpose }) => purpose)], ["met", ["first", "open_again"]]);
  const again = sent[1]?.said ?? "";
  assert.ok(again.startsWith("R2 names one thing on which a rule lays something down."));
  assert.ok(
    again.includes(
      "and no finding. Of the rule and of what was done, the program shows the sentences that are nearest to these rows by their words. Give each row one label.",
    ),
  );
  assert.ok(again.includes("[R2]") && !again.includes("[R1]"));
  const nothing = { count: null, faults: [], open: null };
  assert.deepEqual(points, [
    {
      ...{ point: "pt-a", label: "aligns", rule: [LIMIT, EXCEPTION], record: [FILED, CLOSED, DONE] },
      count: { from: "2042-03-03", to: "2042-03-20", days: 17, kind: "calendar" },
      // The member is told that the days go against the label, though another sentence of the rule may let them.
      ...{ faults: [AGAINST], open: null },
    },
    { ...{ point: "pt-b", label: "diverges", rule: [SENDING], record: [DONE] }, ...nothing },
    // Nobody was asked about a point without a word.
    { ...{ point: "pt-c", label: null, rule: [], record: [] }, ...nothing },
  ]);
  // An answer without a sentence of both doesn't take the place of "open".
  const refused = driven({}, first, { R2: { ...taken.R2, record: [] } });
  assert.deepEqual(refused.points[1], { ...{ point: "pt-b", label: "open", rule: [], record: [] }, ...nothing });
});
test("no point left open is as usual as several, which are asked about once more together", () => {
  const appeal = { label: "aligns", rule: ["P1.1", "P1.2"], record: ["P2.1", "P2.2", "P2.3"], count: "D3" };
  const sending = { label: "diverges", rule: ["P1.3"], record: ["P2.3"], count: "none" };
  const none = driven({}, { R1: appeal, R2: sending });
  assert.deepEqual([none.sent.length, none.outcome.ended], [1, "met"]);
  const several = driven({}, { R1: OPEN, R2: OPEN }, { R1: appeal, R2: OPEN });
  assert.deepEqual(
    several.sent.map(({ purpose }) => purpose),
    ["first", "open_again"],
  );
  const again = several.sent[1]?.said ?? "";
  assert.ok(again.startsWith("Each of R1, R2 names one thing on which a rule lays something down."));
  assert.ok(again.includes("[R1]") && again.includes("[R2]"));
  assert.deepEqual(
    several.points.map(({ label }) => label),
    ["aligns", "open", null],
  );
});
test("a label that its count is against goes back, and the exception may then be named with what shows it", () => {
  const { sent, points } = driven(
    { points: [DECIDED] },
    { R1: { label: "aligns", rule: ["P1.1"], record: ["P2.1", "P2.3"], count: "D3" } },
    { R1: { label: "aligns", rule: ["P1.1", "P1.2"], record: ["P2.1", "P2.2", "P2.3"], count: "D3" } },
  );
  assert.equal(sent.length, 2);
  assert.ok(
    sent[1]?.said.includes(
      `You gave "aligns", with the count D3. P1.1 reads: '1. The board shall decide an appeal within ten days after it is filed.' D3 reads: 'from 2042-03-03 to 2042-03-20: 17 calendar days'`,
    ),
  );
  assert.deepEqual(
    [points[0]?.label, points[0]?.rule, points[0]?.record, points[0]?.faults],
    ["aligns", [LIMIT, EXCEPTION], [FILED, CLOSED, DONE], [AGAINST]],
  );
});
test("a sentence in the wrong list, a count of the wrong kind of days, and a day without its sentence, are put right", () => {
  const { sent, outcome, points } = driven(
    { points: [SENT] },
    { R1: { label: "aligns", rule: ["P2.3", "P1.3"], record: ["P1.3"], count: "D5" } },
  );
  assert.equal(sent.length, 1);
  assert.deepEqual(outcome.putRight, {
    form: { put_in_its_place: 1 },
    source: { count_of_its_days: 1, filled_from_source: 1 },
  });
  assert.deepEqual(
    [points[0]?.rule, points[0]?.record, points[0]?.count],
    [[SENDING], [CLOSED, DONE], { from: "2042-03-14", to: "2042-03-20", days: 3, kind: "business" }],
  );
});
test("where the rule itself says which days it means, no count is changed or held against the label", () => {
  const rule = { ...RULES, text: `${LIMIT.text}\n2. In these rules, "days" means business days.` };
  const { sent, points } = driven(
    { points: [DECIDED], rule: [rule] },
    { R1: { label: "aligns", rule: ["P1.1"], record: ["P2.1", "P2.2"], count: "D2" } },
  );
  assert.equal(sent.length, 1);
  assert.deepEqual(
    [points[0]?.label, points[0]?.count, points[0]?.faults],
    ["aligns", { from: "2042-03-03", to: "2042-03-14", days: 9, kind: "business" }, []],
  );
  const business = '"Business day" means a day other than a Saturday, a Sunday or a holiday.';
  assert.deepEqual([countsOtherwise(business), countsOtherwise("Holidays are excluded in the count.")], [false, true]);
});
test("what the program proves of an answer, and what it leaves alone", () => {
  const { job } = made();
  const found = (label: string, rule: readonly string[], record: readonly string[], count: string | null) =>
    (job.check(new Map([["R1", { label, rule, record, count }]])).get("R1") ?? []).map(({ code, at, parts }) => [
      code,
      at ?? parts,
    ]);
  assert.deepEqual(found("aligns", [], ["P2.3"], "none"), [["left_out", ["label", "rule"]]]);
  assert.deepEqual(found("aligns", ["P1.1"], ["P2.1"], null), [["left_out", ["P1.1"]]]);
  assert.deepEqual(found("aligns", ["P1.1"], ["P2.1", "P2.3"], "D3"), [["contradicts_itself", ["P1.1", "D3"]]]);
  assert.deepEqual(found("diverges", ["P1.3"], ["P2.1", "P2.3"], "D3"), [["contradicts_itself", ["P1.3", "D3"]]]);
  assert.deepEqual(found("diverges", ["P1.1"], ["P2.1", "P2.3"], "D3"), []);
  // Another sentence of the rule may be the exception that lets the time go.
  assert.deepEqual(found("aligns", ["P1.1", "P1.2"], ["P2.1", "P2.3"], "D3"), []);
  assert.deepEqual(found("open", [], [], "none"), []);
});
test("the time in days that a sentence of a rule sets, where it can be told", () => {
  const usual = { kind: "calendar", isMost: true, isDuty: true, isExcepted: false };
  const cases = [
    ["They must be sent within three days of issuance.", { ...usual, days: 3 }],
    ["It must decide within twenty-one days.", { ...usual, days: 21 }],
    [
      "Notice is given at least thirty (30) business days before.",
      { ...usual, days: 30, kind: "business", isMost: false, isDuty: false },
    ],
    [
      "It is sent no later than six (6) business days prior to the hearing.",
      { ...usual, days: 6, kind: "business", isMost: false, isDuty: false },
    ],
    ["A rider who asks within seven days after the ride shall be given a pass.", { ...usual, days: 7, isDuty: false }],
    ["The fee shall be waived where it is paid within seven days.", { ...usual, days: 7, isDuty: false }],
    ["It shall decide within ten days unless the applicant agrees to more.", { ...usual, days: 10, isExcepted: true }],
    ["No hearing shall be held within ten days after notice.", { ...usual, days: 10, isDuty: false }],
    ["The closure may not exceed ten days.", { ...usual, days: 10 }],
    ["Unless asked to wait, it shall decide within ten days.", { ...usual, days: 10, isExcepted: true }],
    ["It shall decide within ten business days, excluding holidays.", { ...usual, days: 10, kind: "business" }],
    ["It shall decide within ten days, excluding Saturdays, Sundays and holidays.", null],
    ["Within 5 days, or 10 days where asked.", null],
    ["It shall decide within one hundred twenty days.", null],
    ["It shall be kept for at least 1,000 days.", null],
  ] as const;
  for (const [sentence, limit] of cases) assert.deepEqual(dayLimitIn(sentence), limit, sentence);
});
test("no word of a reply is in the result but as the AI's own", () => {
  const whole = { label: "aligns", rule: ["P1.1", "P1.2"], record: ["P2.1", "P2.2", "P2.3"], count: "D3" };
  const { sent, points } = driven(
    { points: [DECIDED] },
    { R1: { ...whole, rule: [...whole.rule, "zebra 1"], "zebra 2": "zebra 3" }, "zebra 4": { x: "zebra 5" } },
    { R1: { ...whole, note: "zebra 6" }, left_open: { R1: "zebra open" }, kept: { R1: "zebra 7" } },
  );
  assert.equal(sent.length, 2);
  const own: unknown[] = [];
  const rest = JSON.stringify(points, (name, value) => {
    if (name === "byAi") own.push(value);
    return name === "byAi" ? undefined : value;
  });
  assert.ok(!rest.includes("zebra"), rest);
  assert.deepEqual(own, ["zebra open"]);
  assert.deepEqual([points[0]?.label, points[0]?.faults.map(({ code }) => code)], ["aligns", ["not_settled", "held"]]);
});
test("a sentence that isn't there is told, and days are shown only beside a sentence that has them", () => {
  // Two sentences have the day of the filing, so that the program can't say which was meant.
  const text =
    "The appeal was filed on 3 March 2042. The fee was paid on 3 March 2042. The board decided it on 20 March 2042.";
  const { sent, points, unread } = driven(
    {
      points: [DECIDED],
      record: [
        { ...MINUTES, text },
        { id: "scan", title: "Scan", text: " " },
      ],
    },
    { R1: { label: "diverges", rule: ["P1.1", "P1.9"], record: ["P2.3"], count: "D1" } },
  );
  assert.ok(
    sent[1]?.said.includes(
      "You gave the count D1, and no sentence of the record that you named has the day 2042-03-03. D1 reads:",
    ),
  );
  assert.deepEqual([points[0]?.label, points[0]?.rule, points[0]?.count], ["diverges", [LIMIT], null]);
  assert.deepEqual(
    points[0]?.faults.map(({ code, other }) => [code, other]),
    [
      ["source_unknown", null],
      ["contradicts_itself", "record"],
    ],
  );
  assert.deepEqual(unread, ["scan"]);
});
test("a label with no sentence of the record isn't told", () => {
  const { points } = driven(
    { points: [DECIDED] },
    { R1: { label: "diverges", rule: ["P1.1"], record: ["P2.9"], count: "none" } },
  );
  assert.deepEqual([points[0]?.label, points[0]?.rule, points[0]?.record], [null, [LIMIT], []]);
  assert.ok(points[0]?.faults.some(({ code }) => code === "left_out"));
});
test("nobody is asked where there is nothing to compare, and too much is refused before a day is counted", () => {
  for (const changed of [{ record: [{ ...MINUTES, text: "\u200b" }] }, { rule: [] }, { points: [] }]) {
    const { sent, outcome, points } = driven(changed);
    assert.deepEqual([sent, outcome.ended], [[], "met"]);
    assert.ok(points.every(({ label }) => label === null));
  }
  const days = Array.from({ length: 26 }, (_, n) => `It met on ${n + 1} March 2042.`).join(" ");
  const never = (): never => assert.fail("a day was counted");
  const tooMany = ruleBesideRecord(HANDED, { ...MATTER, record: [{ ...MINUTES, text: days }], countDays: never });
  assert.deepEqual(tooMany, { ok: false, code: "job_too_large", what: "counts", most: 300 });
  const points = Array.from({ length: 21 }, (_, n) => ({ ...SENT, id: String(n) }));
  const tooLong = ruleBesideRecord(HANDED, { ...MATTER, points });
  assert.deepEqual(tooLong, { ok: false, code: "job_too_large", what: "points", most: 20 });
  assert.throws(() => made({ points: [SENT, SENT] }), /one id/);
  assert.throws(() => made({ record: [RULES] }), /one id/);
});
