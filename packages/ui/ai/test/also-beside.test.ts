// Under an answer stands what else has its contract's number, each sentence with its page, and gone for whoever may see less.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Id } from "@civicsmith/kernel-grammar";
import type { AnswerSearched, AnswerSentence } from "@civicsmith/slice-answer-check";
import { keysOf } from "./drawn.ts";
import { answered } from "./given.ts";

const quote = (document: string, words: string): AnswerSentence => ({
  ...{ words, says: "quote" },
  rests: [{ on: "words", document: document as Id<string>, address: "page 2", quote: words }],
});
const SENTENCES = [quote("INFO-1", "The City pays $189,500.")];
const SEARCHED: AnswerSearched = {
  ...{ answers: "all", notAnswered: [], differ: [], notes: [], counted: null, mayBeMore: false, words: [] },
  ...{ days: [], withoutDay: null, read: { pages: 2, papers: 2 } },
  also: [
    {
      ...{ number: "C-7731", of: "amount", more: 2 },
      sentences: [quote("INFO-2", "Contract C-7731 was billed at $214,000.")],
    },
    { number: "C-7731", of: "day", more: 0, sentences: [quote("INFO-2", "Contract C-7731 ended on 3 May 2051.")] },
  ],
  notRead: {
    ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: 0 },
    ...{ isBeside: false, isAllSearchable: true },
  },
};
const of = (kind: "amount" | "day") => codeWord("answer-check.answer-searched.also.of", kind);
const [PAGE, ALL, MORE] = [
  "screen.document.page",
  codeWord("answer-check.answer-searched.answers", "all"),
  "screen.assistant.also-unshown",
] as const;
const drawn = (searched: object) => {
  const lines: readonly string[] = [PAGE, ALL, MORE, of("amount"), of("day")];
  return keysOf(null, { why: "finished" }, answered({ sentences: SENTENCES, searched })).filter((key) =>
    lines.includes(key),
  );
};

// canon:m3nb22 — A count is a disclosure
test("other amounts and days stand below the answer, with how many more there are, and go with what was searched", () => {
  assert.deepEqual(drawn(SEARCHED), [PAGE, ALL, of("amount"), PAGE, MORE, of("day"), PAGE]);
  assert.deepEqual(drawn({ withheld: true, notes: [] }), [PAGE]);
});
