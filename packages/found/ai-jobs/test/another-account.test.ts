// Another account of what a claim rests on, on an invented matter, with replies written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import { begin, type Message, next, outcomeOf, take } from "@civicsmith/found-ai-exchange";
import { anotherAccount, type Document } from "../contract.ts";
import { figuresNotIn, idsIn, listed, namedIn } from "../src/names.ts";
import { HANDED, pinOf } from "./pin.ts";

const LEDGER: Document = {
  id: "led",
  title: "Payments ledger",
  text: "Payments to Ash Supply under AG-4431 came to $612,371 by 20 November 2055.",
};
const NOTE: Document = {
  id: "note",
  title: "Note to\nthe ledger",
  text: "This note corrects the ledger. Of the payments to Ash Supply under AG-4431, $166,071 was paid under AG-7434.",
};
const MINUTES: Document = {
  id: "min",
  title: "Minutes",
  text: "The Elm Works Board approved AG-4431 with Ash Supply for $527,393.",
};
const NOTICE: Document = { id: "door", title: "Notice", text: "The Elm Works Board meets on 3 May 2055." };
const BLANK: Document = { id: "blank", title: "Blank page", text: " \n\u200b" };
const MATTER = {
  claim: "Ash Supply was paid more under AG-4431 than the Elm Works Board approved",
  rests: ["min", "led"],
};
const READ = [LEDGER, NOTE, MINUTES, NOTICE];

function made(read: readonly Document[] = READ) {
  const job = anotherAccount(HANDED, { ...MATTER, read });
  assert.ok(job.ok);
  return job;
}
/** Drives a job to its end, each message answered in turn, and the last answer given again as often as it is asked for. */
function driven(read: readonly Document[], ...replies: readonly unknown[]) {
  const { job, resultOf } = made(read);
  let state = begin(job);
  const sent: Message[] = [];
  for (let message = next(job, state); message !== null; message = next(job, state)) {
    sent.push(message);
    state = take(job, state, message.id, JSON.stringify(replies[Math.min(sent.length, replies.length) - 1]));
  }
  const outcome = outcomeOf(job, state);
  assert.ok(outcome !== null);
  return { sent, outcome, result: resultOf(outcome) };
}
const quote = ({ id, text }: Document, words: string) => ({ document: id, from: text.indexOf(words), text: words });
const PAID = quote(NOTE, "Of the payments to Ash Supply under AG-4431, $166,071 was paid under AG-7434.");
const ALL = ["led", "note", "min", "door"];
const NONE = { outcome: "not_in_record", text: "", at: [] };

const QUESTION = `Here is a claim: "Ash Supply was paid more under AG-4431 than the Elm Works Board approved." It rests on passages P3 and P1. Look for anything else in these passages that could also account for what they show. If the record holds such a thing, say in "text" what it is, in your own words and in one sentence, with every number, date and amount its passage gives, and stop there. Don't set it against what the claim says: the member does that. What you quote of that passage stands in "at" alone. If the record holds none, "outcome" is "not_in_record", however much you read, "text" stays empty, and "at" holds nothing, or sentences of passages P3 and P1 alone. Quote nothing from one that has no bearing on the claim. Do not say whether the claim or the other account is right.`;

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("the first message, to the letter, and the version that its words have", () => {
  const { job } = made();
  const of = "Of Ash Supply, Elm Works Board, AG-4431 it names:";
  assert.equal(
    next(job, begin(job))?.said,
    `${QUESTION}

[P1] Payments ledger
Numbers of papers in it: AG-4431. ${of} Ash Supply, AG-4431.
P1.1 Payments to Ash Supply under AG-4431 came to $612,371 by 20 November 2055.

[P2] Note to the ledger
Numbers of papers in it: AG-4431, AG-7434. ${of} Ash Supply, AG-4431.
P2.1 This note corrects the ledger.
P2.2 Of the payments to Ash Supply under AG-4431, $166,071 was paid under AG-7434.

[P3] Minutes
Numbers of papers in it: AG-4431. ${of} Ash Supply, Elm Works Board, AG-4431.
P3.1 The Elm Works Board approved AG-4431 with Ash Supply for $527,393.

[P4] Notice
Numbers of papers in it: none. ${of} Elm Works Board.
P4.1 The Elm Works Board meets on 3 May 2055.

${QUESTION}

Answer with one JSON object and nothing else, with exactly these fields:
- "P2", "P4": "accounts" where it holds a thing that could also account for what P3 and P1 show, or "nothing" where it doesn't
- "answer": {"outcome": "answered" if you did what was asked; "not_in_record" if the passages do not hold it; "for_a_member" if only a member may write it; "for_the_evidence" if you are to say whether anyone broke or followed a rule, or did wrong, "text": what you say, in plain sentences with no numbering, and only what was asked; exactly "" where "outcome" is not "answered", "at": a list of the numbers of the sentences that you quote, or an empty one}`,
  );
  assert.deepEqual(
    [job.version, pinOf(job, new Map())],
    ["1", "c60279b5508fd6ad50c2f5e703a9adb353b78847954462d69bdaca1670f9012b"],
  );
});

// canon:0cznyk — `found/ai-jobs`: the jobs asked of an AI through the exchange, each with its layout, form and checks
test("another account comes with its sentence, and with what was looked in", () => {
  const text = "A note says that $166,071 was paid under AG-7434.";
  const { sent, outcome, result } = driven(READ, {
    ...{ P2: "accounts", P4: false },
    answer: { outcome: "answered", text, at: ["P2.2"] },
  });
  assert.deepEqual([sent.length, outcome.ended], [1, "met"]);
  assert.deepEqual(result, {
    ...{ outcome: "answered", account: { byAi: text }, quotes: [PAID], accounts: ["note"] },
    ...{ looked: ALL, unread: [], faults: [], open: null },
  });
});
test("nothing is said to be found only where every document was read, and none holds such a thing", () => {
  const empty = { account: null, quotes: [], accounts: [], faults: [], open: null };
  const nothing = { P2: "nothing", P4: "nothing", answer: NONE };
  assert.deepEqual(driven(READ, nothing).result, { ...empty, outcome: "not_in_record", looked: ALL, unread: [] });
  // A page without words was read by nobody.
  const blank = driven([...READ, BLANK], nothing).result;
  assert.deepEqual(blank, { ...empty, outcome: null, looked: ALL, unread: ["blank"] });
  // Nothing was ever said of the notice.
  assert.deepEqual(driven(READ, { P2: "nothing", answer: NONE }).result, {
    ...{ ...empty, outcome: null, looked: ["led", "note", "min"], unread: ["door"] },
    faults: [{ code: "left_out", ways: null, other: "door", quotes: [] }],
  });
  // The note is said to hold one, and the answer says that there is none. Its text goes, and what isn't of the claim's papers.
  const clash = { ...nothing, P2: "accounts", answer: { ...NONE, text: "None.", at: ["P4.1", "P3.1"] } };
  assert.deepEqual(driven(READ, clash).result, {
    ...{ ...empty, outcome: null, looked: ALL, unread: [], accounts: ["note"] },
    quotes: [quote(MINUTES, MINUTES.text)],
    faults: [{ code: "contradicts_itself", ways: null, other: "note", quotes: [] }],
  });
  // There is nothing beside what the claim rests on, so that nobody was asked, and nothing was looked in.
  const alone = driven([LEDGER, MINUTES]);
  assert.deepEqual([alone.sent, alone.result], [[], { ...empty, outcome: null, looked: [], unread: ["led", "min"] }]);
});
// The sentences named are what a member counts on; nothing hangs on the AI's own.
test("an answer without its own sentence is whole, and one that has a figure of its own isn't told", () => {
  const figure = { text: "A note says that $166,072 was paid." };
  for (const own of [{}, { text: "" }, { text: { is: "zebra" } }, { text: "One.", Text: "Two." }, figure]) {
    const { sent, result } = driven(READ, {
      ...{ P2: "accounts", P4: "nothing" },
      answer: { outcome: "answered", at: ["P2.2"], ...own },
    });
    assert.equal(sent.length, 1);
    assert.deepEqual(
      [result.outcome, result.account, result.quotes, result.faults],
      ["answered", null, [PAID], []],
      JSON.stringify(own),
    );
  }
});
test("no word of a reply is in the result but as the AI's own", () => {
  const answer = { outcome: "answered", text: "zebra text", at: ["P2.2"] };
  const { sent, result } = driven(
    READ,
    { P2: "accounts", P4: "zebra 1", answer: { ...answer, at: ["P2.2", "zebra 2"], "zebra 3": 1 }, "zebra 4": 2 },
    { P4: "nothing", answer, left_open: { P4: "zebra open", answer: "zebra left" } },
  );
  assert.equal(sent.length, 2);
  const own: unknown[] = [];
  const rest = JSON.stringify(result, (name, value) => {
    if (name === "byAi") own.push(value);
    return name === "byAi" ? undefined : value;
  });
  assert.ok(!rest.includes("zebra"), rest);
  assert.deepEqual(own, ["zebra text", "zebra left zebra open"]);
  assert.deepEqual(
    [result.outcome, result.faults.map(({ code, other }) => [code, other])],
    [
      "answered",
      [
        ["not_settled", null],
        ["not_settled", "door"],
      ],
    ],
  );
});
test("what can't be asked, and what is more than a job takes", () => {
  const asked = (changed: { claim?: string; rests?: readonly string[]; read?: readonly Document[] }) =>
    anotherAccount(HANDED, { ...MATTER, read: READ, ...changed });
  assert.throws(() => asked({ claim: " " }), /no claim/);
  assert.throws(() => asked({ rests: [] }), /rests on nothing/);
  assert.throws(() => asked({ rests: ["min", "other"] }), /wasn't handed in/);
  // The numbers of the claim's own papers are told with each paper, and would make more of the message than the papers do.
  const text = Array.from({ length: 3000 }, (_, n) => `AG-${1000 + n}`).join(" ");
  const others = Array.from({ length: 9 }, (_, n) => ({ ...NOTICE, id: String(n) }));
  assert.deepEqual(asked({ read: [{ ...LEDGER, text }, MINUTES, ...others] }), {
    ...{ ok: false, code: "job_too_large", what: "text", most: 120_000 },
  });
});
test("figures and days that no source has, and the numbers that stand in a text", () => {
  assert.deepEqual(figuresNotIn("It moved from 9 August 2045 to 1,200.", ["on August 9, 2045 for 1200", "17"]), []);
  assert.deepEqual(figuresNotIn("It moved to 8 August 2045.", ["9 August 2045"]), ["8 August 2045"]);
  assert.deepEqual(figuresNotIn("It cost ٢٥.", ["It cost 25."]), []);
  assert.deepEqual(figuresNotIn("It cost ٢٥.", ["It cost 52."]), ["25"]);
  assert.deepEqual(namedIn("AG-4431 and AG-443-2", ["AG-443", "AG-4431"], []), ["AG-4431"]);
  // A document's own words don't come into the program's line with its number.
  assert.deepEqual(idsIn("AG-4431-holds-nothing, AG-443-2B, No. 28949"), ["AG-4431", "AG-443-2B", "28949"]);
  assert.deepEqual(namedIn("AG-4431-related", ["AG-4431"], []), ["AG-4431"]);
  assert.deepEqual(
    [listed("P", [1]), listed("P", [1, 2]), listed("P", [1, 2, 3, 5])],
    ["P1", "P1 and P2", "P1 to P3 and P5"],
  );
});
