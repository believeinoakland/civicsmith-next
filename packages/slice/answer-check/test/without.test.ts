// What is left of a run's words for a member who may no longer see all that it read.

import assert from "node:assert/strict";
import test from "node:test";
import type { Id } from "@civicsmith/kernel-grammar";
import type { ItemRef } from "@civicsmith/kernel-notice";
import type { OpName } from "@civicsmith/kernel-ops";
import type { DraftId } from "@civicsmith/kernel-work";
import { type AnswerSentence, type RunResult, resultWithout, wordsWithout } from "../contract.ts";
import { answered, DRAY, document, held, looked, NO_DRAY, says, words } from "./support.ts";

const OPEN = document("DOC-open", "The Council approved the paving contract on March 3, 2019.");
const FACT = answered({
  id: "FACT-1",
  figure: { value: "4200000", sign: "+", currency: "USD" },
  label: "Paving payment",
});
const READABLE = [OPEN, FACT, DRAY, NO_DRAY];
const approved = words("DOC-open", "The Council approved the paving contract on March 3, 2019");
const hidden = words("DOC-hidden", "The memo names a second bidder");
const act = "request_capture" as OpName;

const answer = (sentences: AnswerSentence[], more: object = {}): RunResult => ({
  is: "answer",
  withheld: [],
  suggests: [],
  sentences,
  asksBack: null,
  offers: [],
  legal: false,
  determinations: [],
  ...more,
});
const left = (result: RunResult, asked: string[] = []) => resultWithout(result, READABLE, asked, "left_project");

// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
test("a sentence stays only where all it rests on, and each of its words, is still theirs to read", () => {
  const stays: AnswerSentence[] = [
    says("quote", "The Council approved the paving contract on March 3, 2019", approved),
    says("quote", "On March 3, 2019 the Council approved this contract.", approved),
    says("figure", "The paving payment was $4,200,000.", held("FACT-1")),
    says("not_held", "Nothing was found on Dray and Sons.", looked("content", false)),
    // Whatever else it is said to rest on, the look bears it out.
    says("not_held", "No contract with Dray and Sons was found.", approved, looked("content", false)),
  ];
  const goes: AnswerSentence[] = [
    says("quote", "The memo names a second bidder.", hidden),
    says("quote", "The Council approved the contract, and a memo names a bidder.", approved, hidden),
    // It rests on what is open, and says more than that does.
    says("quote", "The Council approved the disputed contract.", approved),
    says("joins", "The report names another bidder."),
    says("figure", "The payment was $4,300,000.", held("FACT-1")),
    says("not_held", "No bidder was found.", looked("content", false)),
  ];
  const result = left(answer([...stays, ...goes]));
  assert.ok(result.is === "answer");
  assert.deepEqual(result.sentences, stays);
  assert.deepEqual(result.withheld, ["left_project"]);
  assert.deepEqual(left(answer(stays)), answer(stays));
  // What a sentence leaves open was looked through before, and is no verdict now.
  const open = answer([says("joins", "You ask whether the Council violated the contract.")]);
  assert.deepEqual(left(open, ["I ask you: the Council violated the contract?"]), open);
});

// canon:m3nb22 — A count is a disclosure
test("why is said once and alone, whatever was left out and whenever", () => {
  const result = answer([says("joins", "The memo is hidden.")], { withheld: ["figure_not_read", "verdict_given"] });
  assert.deepEqual(left(result).withheld, ["left_project"]);
  assert.deepEqual(left(answer([], { withheld: ["figure_not_read", "verdict_given"] })).withheld, ["left_project"]);
  assert.deepEqual(left({ is: "proposed", heldBack: 3, withheld: [], suggests: [] }), {
    is: "proposed",
    heldBack: null,
    withheld: [],
    suggests: [],
  });
});

test("what else an answer holds stays by the same measure", () => {
  const on = (id: string): ItemRef => ({ kind: "document", id });
  const whole = answer([says("rule", "The bidder must sign.", hidden)], {
    asksBack: "Which bidder do you mean?",
    legal: true,
    determinations: ["DETR-open", "DETR-hidden"],
    offers: [
      { act, on: on("DOC-open") },
      { act, on: on("DOC-hidden") },
      { act, on: null },
    ],
    suggests: [
      { address: "https://a.gov/asked", why: "composed" },
      { address: "https://a.gov/hidden", why: "in_confidence" },
    ],
  });
  const read = [...READABLE, answered({ determination: "DETR-open", act: "an award" })];
  const result = resultWithout(whole, read, ["What of https://a.gov/asked?"], "left_project");
  assert.deepEqual(result, {
    is: "answer",
    withheld: ["left_project"],
    suggests: [{ address: "https://a.gov/asked", why: "composed" }],
    sentences: [],
    asksBack: null,
    offers: [{ act, on: on("DOC-open") }],
    legal: false,
    determinations: ["DETR-open"],
  });
});

test("a framing, a note and an interview are held to it too", () => {
  const draft = (n: number) => `DRAFT-${n}` as DraftId;
  const both = { withheld: [], suggests: [] };
  const framing = { draft: draft(1), words: "The Council approved the contract.", rests: [approved] };
  const drafted = left({ is: "draft", ...both, framings: [framing, { ...framing, draft: draft(2), rests: [hidden] }] });
  assert.ok(drafted.is === "draft");
  assert.deepEqual(drafted.framings, [framing]);

  const noted = left({
    is: "note",
    ...both,
    document: "DOC-hidden" as Id<string>,
    sentences: [says("quote", "It names a bidder.", hidden)],
  });
  assert.ok(noted.is === "note");
  assert.deepEqual(noted.sentences, []);

  const asked = left(
    {
      is: "interview",
      ...both,
      next: { to: "since_when", words: "Since when has the bidder had it?" },
      answers: [
        { to: "what_happened", words: "The library closed.", draft: draft(1) },
        { to: "what_you_have", words: "A memo.", draft: draft(2) },
      ],
    },
    ["The library closed"],
  );
  assert.ok(asked.is === "interview");
  assert.deepEqual(asked.next, { to: "since_when", words: null });
  assert.deepEqual(
    asked.answers.map(({ words }) => words),
    ["The library closed."],
  );
});

test("words that rest on nothing named stay where one text read, or the member, has them all", () => {
  const stands = (text: string) => wordsWithout(text, READABLE, ["How long did the bidding take?"]);
  assert.equal(stands("How long the bidding took"), false);
  assert.equal(stands("How long did the bidding take, and which contract was approved?"), true);
  assert.equal(stands("Whether the second bidder was named"), false);
  // Its words stand here and there, and nothing says that it came from there.
  assert.equal(stands("The Council approved the payment"), false);
});
