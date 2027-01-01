// A sentence that several papers have is shown with the name, the page and the day of each.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Id } from "@civicsmith/kernel-grammar";
import type { AnswerSearched, AnswerSentence } from "@civicsmith/slice-answer-check";
import { keysOf } from "./drawn.ts";
import { answered } from "./given.ts";

const HEADING = "PERMIT FEES";
const [OLDER, NEWER, UNDATED] = ["INFO-1", "INFO-2", "INFO-3"].map((id) => id as Id<string>) as [
  Id<string>,
  Id<string>,
  Id<string>,
];
const SENTENCE: AnswerSentence = {
  ...{ words: HEADING, says: "quote" },
  rests: [OLDER, UNDATED, NEWER].map((document) => ({ on: "words", document, address: "page 2", quote: HEADING })),
};
const SEARCHED: AnswerSearched = {
  ...{ answers: "all", notAnswered: [], differ: [], notes: [], counted: null, mayBeMore: false, words: [] },
  days: [
    { document: NEWER, kind: "meeting", day: "2052-06-06" },
    { document: OLDER, kind: "adopted", day: "2051-05-03" },
  ],
  ...{ withoutDay: null, also: [], read: { pages: 3, papers: 3 } },
  notRead: {
    ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: 0 },
    ...{ isBeside: false, isAllSearchable: true },
  },
};
const [PAGE, ADOPTED, MEETING] = [
  "screen.document.page",
  codeWord("time", "adopted"),
  codeWord("time", "meeting"),
] as const;

// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
test("each paper that has a sentence stands beneath it with its page, and with its own day beside it", () => {
  const keys = keysOf(null, { why: "finished" }, answered({ sentences: [SENTENCE], searched: SEARCHED }));
  // The second has no one day, and behind its page stands the next one's.
  assert.deepEqual(
    keys.filter((key) => [PAGE, ADOPTED, MEETING].some((one) => one === key)),
    [PAGE, ADOPTED, PAGE, PAGE, MEETING],
  );
});
