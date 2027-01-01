// Beside a sentence of a paper stand its page and the paper's day, each for what it is.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Id } from "@civicsmith/kernel-grammar";
import type { AnswerSearched } from "@civicsmith/slice-answer-check";
import { keysOf } from "./drawn.ts";
import { answered } from "./given.ts";

const [MINUTES, SLIDES] = ["INFO-1", "INFO-2"].map((id) => id as Id<string>) as [Id<string>, Id<string>];
const quote = (document: Id<string>, address: string) => ({
  ...{ words: "It was paid.", says: "quote" },
  rests: [{ on: "words", document, address, quote: "It was paid." }],
});
const SENTENCES = [quote(MINUTES, "page 3"), quote(SLIDES, "slide 4")];
const SEARCHED: AnswerSearched = {
  ...{ answers: "all", notAnswered: [], differ: [], notes: [], counted: null, mayBeMore: false, words: [] },
  days: [{ document: MINUTES, kind: "meeting", day: "2051-03-14" }],
  ...{ withoutDay: 1, also: [], read: { pages: 2, papers: 2 } },
  notRead: {
    ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: 0 },
    ...{ isBeside: false, isAllSearchable: true },
  },
};
const drawn = (searched: object) => keysOf(null, { why: "finished" }, answered({ sentences: SENTENCES, searched }));
const [PAGE, MEETING, DAYLESS] = [
  "screen.document.page",
  codeWord("time", "meeting"),
  "screen.assistant.papers-dayless",
] as const;
const found = (keys: readonly string[]) => keys.filter((key) => [PAGE, MEETING, DAYLESS].some((one) => one === key));

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
test("a sentence has its page, and its paper's day by the kind of date; whoever may see less has the page alone", () => {
  // A slide is told as its reader writes it, by no word of Civicsmith's.
  assert.deepEqual(found(drawn(SEARCHED)), [PAGE, MEETING, DAYLESS]);
  assert.deepEqual(found(drawn({ ...SEARCHED, withoutDay: 0 })), [PAGE, MEETING]);
  assert.deepEqual(found(drawn({ withheld: true, notes: [] })), [PAGE]);
});
