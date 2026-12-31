// Evidence for and against a claim, on an invented matter, with replies written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import { begin, type Message, next, outcomeOf, take } from "@civicsmith/found-ai-exchange";
import { type Document, forAndAgainst } from "../contract.ts";
import { sentencesOf } from "../src/sentences.ts";
import { sumLine, sumsIn, togetherIn } from "../src/sums.ts";
import { HANDED, pinOf } from "./pin.ts";

const NOTICE: Document = {
  id: "doc-7",
  title: "Notice\non the door",
  text: "The library is shut on Sundays.\n\nCome in.",
};
const COUNT: Document = {
  id: "doc-3",
  title: "Count of visits",
  text: "There were 96 children in the reading room and 1,104 in the hall. The rest weren't counted.",
};
const BLANK: Document = { id: "doc-9", title: "Blank page", text: " \n\u200b" };
const RULES: Document = {
  id: "doc-1",
  title: "Two rules",
  text: "(a) On weekdays the library is open.\n(b) On holidays it is shut.",
};
const MATTER = { claim: "The library is open every day.", meaning: "A day is a day of the week." };
const PAPERS = [NOTICE, COUNT, BLANK, RULES];

function made(papers: readonly Document[] = PAPERS) {
  const job = forAndAgainst(HANDED, { ...MATTER, papers });
  assert.ok(job.ok);
  return job;
}
/** Drives a job to its end, each message answered in turn, and the last answer given again as often as it is asked for. */
function driven(papers: readonly Document[], ...replies: readonly unknown[]) {
  const { job, resultOf } = made(papers);
  let state = begin(job);
  const sent: Message[] = [];
  for (let message = next(job, state); message !== null; message = next(job, state)) {
    sent.push(message);
    const reply = replies[Math.min(sent.length, replies.length) - 1];
    state = take(job, state, message.id, reply === "" ? "" : JSON.stringify(reply));
  }
  const outcome = outcomeOf(job, state);
  assert.ok(outcome !== null);
  return { sent, outcome, papers: resultOf(outcome).papers };
}
const quote = ({ id, text }: Document, words: string) => ({ document: id, from: text.indexOf(words), text: words });
const [WEEKDAYS, HOLIDAYS] = [
  quote(RULES, "(a) On weekdays the library is open."),
  quote(RULES, "(b) On holidays it is shut."),
];

const QUESTION = `Here is a claim: 'The library is open every day'. A day is a day of the week. For each passage, say which of its sentences speak for the claim, and which speak against it. Go by what the passage itself shows.
For: the sentence bears the claim out. Against: the sentence goes against it. One passage may have both. A passage that speaks of the same subject and shows neither has none: give it with both lists empty. Where the claim speaks of many, one case that fits it speaks for it, and one case that doesn't fit speaks against it. A sentence counts for or against only by what it says itself of what the claim speaks of. What it merely lets one suppose is no evidence, and a passage that does no more than that has neither.
Read each passage whole before you sort it. What decides may stand in its last sentence, or in one item of several.`;
const SUM =
  "Added up by the program, from P2.1: 96 + 1,104 = 1,200 children. Whether some are counted twice, the program can't tell.";

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("the first message, to the letter, and the version that its words have", () => {
  const { job } = made();
  const first = next(job, begin(job));
  assert.equal(
    first?.told,
    "The rules.\n\nEach sentence of a source has a number. To quote one, give its number. The program sets its words beside your answer, so don't copy them.",
  );
  assert.equal(
    first?.said,
    `${QUESTION}

[P1] Notice on the door
P1.1 The library is shut on Sundays.
P1.2 Come in.

[P2] Count of visits
P2.1 There were 96 children in the reading room and 1,104 in the hall.
P2.2 The rest weren't counted.
${SUM}

[P4] Two rules
P4.1 (a) On weekdays the library is open.
P4.2 (b) On holidays it is shut.

${QUESTION}

Answer with one JSON object and nothing else, with exactly these fields:
- "P1", "P2", "P4": {"for": a list of the numbers of its sentences that speak for the claim, or an empty one, "against": the same of those that speak against it}`,
  );
  const standing = new Map([["P4", { for: ["P4.1"], against: ["P4.2"] }]]);
  assert.deepEqual(
    [job.version, pinOf(job, standing)],
    ["1", "532c3fd6adf78d8b018995f5c63fac86d9c5da3e2c582b0ae7901418b7b3e5e7"],
  );
});

// canon:0cznyk — `found/ai-jobs`: the jobs asked of an AI through the exchange, each with its layout, form and checks
test("the label is made from the sentences named, and a paper given as both goes by the plainest meaning of a word", () => {
  const { sent, outcome, papers } = driven(
    PAPERS,
    {
      P1: { for: [], against: ["P1.1"] },
      P2: { for: [], against: [] },
      P4: { for: ["P4.1"], against: [2] },
    },
    {
      P4: {
        ...{ shows: "two_meanings", for: ["P4.1"], against: [] },
        ...{ word: '"Open"', plainest: "open on the day", other: "open at some hour" },
      },
    },
  );
  assert.deepEqual([outcome.ended, sent.map(({ purpose }) => purpose)], ["met", ["first", "both_again"]]);
  // Only that paper is shown again.
  assert.ok(sent[1]?.said.includes("[P4] Two rules") && !sent[1].said.includes("[P1]"));
  const nothing = { word: null, sums: [], faults: [], open: null };
  assert.deepEqual(papers, [
    {
      ...{ document: "doc-7", label: "against", for: [], ...nothing },
      against: [quote(NOTICE, "The library is shut on Sundays.")],
    },
    {
      ...{ document: "doc-3", label: "neither", for: [], against: [], ...nothing },
      sums: [
        {
          from: quote(COUNT, "There were 96 children in the reading room and 1,104 in the hall."),
          ...{ parts: ["96", "1,104"], sum: "1,200", unit: "children" },
        },
      ],
    },
    // Nobody was asked about a paper without a word.
    { ...{ document: "doc-9", label: null, for: [], against: [] }, ...nothing },
    {
      ...{ document: "doc-1", label: "for", for: [WEEKDAYS], against: [], ...nothing },
      word: { word: "open", plainest: { byAi: "open on the day" }, other: { byAi: "open at some hour" } },
    },
  ]);
});
test("both stays where the second answer isn't one side by a word of the claim with two meanings", () => {
  const whole = {
    ...{ shows: "two_meanings", for: ["P1.1"], against: [] as string[] },
    ...{ word: "open", plainest: "one thing", other: "another" },
  };
  const others = [
    { ...whole, shows: "two_things" },
    { ...whole, against: ["P1.2"] },
    { ...whole, for: [] },
    { ...whole, word: "holidays" },
    { ...whole, word: "pen" },
    { ...whole, word: ".*" },
    { ...whole, word: "open ".repeat(50_000) },
    { ...whole, other: "one \n thing" },
    { ...whole, plainest: "" },
  ].map((one) => ({ P1: one }));
  for (const second of [...others, ""]) {
    const { sent, papers } = driven([RULES], { P1: { for: ["P1.1"], against: ["P1.2"] } }, second);
    const [paper] = papers;
    assert.deepEqual(
      [sent.length, paper?.label, paper?.for, paper?.against, paper?.word],
      [2, "both", [WEEKDAYS], [HOLIDAYS], null],
      JSON.stringify(second).slice(0, 200),
    );
  }
});
test("a side for which a sentence was named that there isn't, and none stands, gives no label", () => {
  const { sent, outcome, papers } = driven([NOTICE, COUNT, RULES], {
    P1: { for: ["P1.9"], against: [] },
    P2: { for: ["P1.1"], against: ["P2.2"] },
    P3: { for: ["P3.1", "P3.9"], against: [] },
  });
  assert.deepEqual([outcome.ended, sent.length, outcome.lacking], ["nothing_new_to_ask", 3, ["P1", "P2", "P3"]]);
  assert.deepEqual(
    papers.map(({ label }) => label),
    [null, null, "for"],
  );
  assert.deepEqual(papers[1]?.against, [quote(COUNT, "The rest weren't counted.")]);
  for (const { faults } of papers)
    assert.deepEqual(faults, [{ code: "source_unknown", ways: null, other: null, quotes: [] }]);
});
test("no word of a reply is in the result but as the AI's own", () => {
  const { sent, papers } = driven(
    [RULES],
    {
      P1: { for: ["P1.1", "zebra 1"], against: ["P1.2"], "zebra 2": "zebra 3" },
      "zebra 4": { x: "zebra 5" },
    },
    {
      P1: { for: ["P1.1"], against: ["P1.2"], note: "zebra 6" },
      left_open: { P1: "zebra open" },
      kept: { P1: "zebra 7" },
    },
    {
      P1: {
        ...{ shows: "two_meanings", for: ["P1.1"], against: [], word: "open" },
        ...{ plainest: "zebra plain", other: "zebra other", "zebra 8": 1 },
      },
    },
  );
  assert.deepEqual(
    sent.map(({ purpose }) => purpose),
    ["first", "again", "both_again"],
  );
  const own: unknown[] = [];
  const rest = JSON.stringify(papers, (name, value) => {
    if (name === "byAi") own.push(value);
    return name === "byAi" ? undefined : value;
  });
  assert.ok(!rest.includes("zebra"), rest);
  assert.deepEqual(own, ["zebra plain", "zebra other", "zebra open"]);
  assert.deepEqual([papers[0]?.label, papers[0]?.faults.map(({ code }) => code)], ["for", ["not_settled"]]);
});
test("nobody is asked where there is no paper with a word, and too much is refused", () => {
  for (const papers of [[], [BLANK]]) {
    const { sent, outcome, papers: found } = driven(papers);
    assert.deepEqual([sent, outcome.ended, found.map(({ label }) => label)], [[], "met", papers.map(() => null)]);
  }
  const many = Array.from({ length: 41 }, (_, n) => ({ ...NOTICE, id: String(n) }));
  const refused = forAndAgainst(HANDED, { ...MATTER, papers: many });
  assert.deepEqual(refused, { ok: false, code: "job_too_large", what: "documents", most: 40 });
  // 90,000 characters, whose sums would be shown in three times as many.
  const text = "It had 2 cats in hall, 3 in shed, 4 in barn. ".repeat(2_000);
  assert.deepEqual(forAndAgainst(HANDED, { ...MATTER, papers: [{ ...NOTICE, text }] }), {
    ...{ ok: false, code: "job_too_large", what: "text", most: 120_000 },
  });
  assert.throws(() => forAndAgainst(HANDED, { claim: " .", meaning: null, papers: [] }), /no claim/);
});

test("numbers of one kind that stand side by side in a sentence, and those that make no sum", () => {
  assert.deepEqual(togetherIn("It had 1,012 books in the hall, 90 in the cellar and 8 in the shed."), {
    ...{ parts: ["1,012", "90", "8"], unit: "books" },
  });
  for (const other of [
    "It had 40 members in 2045 and 45 in 2046.",
    "It had 40 members in the spring and 45 in the autumn.",
    "It rose from 30 books in the hall to 40 in the shed.",
    "It has room for 30 books in the hall or 40 in the shed.",
    "A ticket is $30 for adults and $20 for children.",
    "It is open 12 hours at the depot and 8 at the mill.",
    "It has 20 desks in the hall, of which 5 in the corner and 3 in the back.",
    "It has 20 desks in the hall and 3 lamps in the shed.",
    "It has at least 20 desks in the hall and 30 in the shed.",
  ])
    assert.equal(togetherIn(other), null, other);
  const linesOf = (text: string) =>
    sumsIn(
      { id: "a", title: "", text },
      sentencesOf(text, (number) => `P1.${number}`),
    ).map(sumLine);
  assert.deepEqual(linesOf("It took $1,200.50 from the club and $800 from a neighbor."), [
    "Added up by the program, from P1.1: $1,200.50 + $800 = $2,000.50. Whether some are counted twice, the program can't tell.",
  ]);
  for (const none of [
    "There are 200 pupils. It has 96 pupils in the east hall and 104 in the west.",
    "It has 96 pupils in the east hall and 104 in the west hall, 200 in all.",
    // A member may read two numbers where an AI is shown one: a sign that is left out can look like a space.
    "It has 9\u31646 pupils in the east hall and 104 in the west.",
    "It hasn't 96 pupils in the east hall and 104 in the west.",
    "It has 90–96 pupils in the east hall and 104 in the west.",
    `It has 96 pupils in the east hall and 104 in the west, ${"x ".repeat(800)}and 5 in the north.`,
  ])
    assert.deepEqual(linesOf(none), [], none);
});
