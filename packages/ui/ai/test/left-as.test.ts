// What goes along of an answer that its member changed, as they ask again: what they left out goes along nowhere.
import assert from "node:assert/strict";
import test from "node:test";
import { say } from "@civicsmith/edge-words";
import type { Id } from "@civicsmith/kernel-grammar";
import type { AnswerSearched, AnswerSentence, RunResult } from "@civicsmith/slice-answer-check";
import type { MemberPick } from "../src/adjusted.ts";
import { saidBefore, turnsOf } from "../src/conversation.ts";
import { HELD_NOTHING, type Kept } from "../src/keeper.ts";
import { leftAs } from "../src/left-as.ts";
import { AT, run } from "./given.ts";

const OVER = { kind: "question", item: "INQ-1" } as const;
const quote = (document: string, words: string): AnswerSentence => ({
  ...{ words, says: "quote" },
  rests: [{ on: "words", document: document as Id<string>, address: "page 1", quote: words }],
});
/** The second may change the first, and the fourth is to be read with the third. */
const SENTENCES = [
  quote("INFO-1", "The price is $90,000."),
  quote("INFO-1", "It may change by order."),
  quote("INFO-2", "Bo signed."),
  quote("INFO-3", "Only if inspected."),
];
const SEARCHED: AnswerSearched = {
  ...{ answers: "all", notAnswered: [], differ: [[0, 2], [0]], counted: null, mayBeMore: false, words: [] },
  ...{ days: [], withoutDay: null, also: [], read: { pages: 2, papers: 3 }, with: [{ at: 2, needs: [3] }] },
  notes: [{ at: 0, why: "next_shown", next: 1 }],
  parts: [
    { asked: "the price", lines: [0, 1], isWhole: true },
    { asked: "who signed", lines: [2], isWhole: true },
  ],
  notRead: {
    ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: 0 },
    ...{ isBeside: false, isAllSearchable: true },
  },
};
type Answered = Extract<RunResult, { readonly is: "answer" }>;
const answer = (sentences: readonly AnswerSentence[], searched?: AnswerSearched): Answered => ({
  ...{ is: "answer", sentences, asksBack: null, offers: [], legal: false },
  ...{ determinations: [], withheld: [], suggests: [] },
  ...(searched === undefined ? {} : { searched }),
});
const leftOut = (...these: readonly number[]): readonly MemberPick[] =>
  these.map((at) => {
    const { words = "", rests = [] } = SENTENCES[at] ?? {};
    const places = rests.flatMap((one) =>
      one.on === "words" ? [{ paper: String(one.document), address: one.address }] : [],
    );
    return { does: "leave_out", line: { text: words, places } };
  });
/** What is sent of the assistant's turn, `undefined` where it isn't. */
const sent = (result: Answered, picks: readonly MemberPick[]) => {
  const shown = run(OVER.item, { state: "ended", at: AT, end: { why: "finished" } });
  const kept: Kept = {
    ...{ form: 1, mark: "m1", shown, at: Date.parse(AT), picks },
    asked: { is: "ask", words: "What is the price, and who signed?", before: [] },
    came: { understood: null, result, searches: [], news: null },
  };
  const turns = turnsOf({ ...HELD_NOTHING, kept: [kept], readAt: Date.parse(AT) }, []);
  const said = saidBefore(turns, OVER).before.find(({ by }) => by === "assistant");
  return said?.by === "assistant" ? { words: said.words, quotes: said.quotes } : undefined;
};
const quotesOf = (...these: readonly number[]) =>
  SENTENCES.filter((_, at) => these.includes(at)).map(({ words, rests }) => ({
    document: rests[0]?.on === "words" ? String(rests[0].document) : "",
    quote: words,
  }));

// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
test("what was left out doesn't go along, nor what was only to be read with it, and what may change a line never leaves it", () => {
  const whole = answer(SENTENCES, SEARCHED);
  assert.deepEqual(sent(whole, leftOut(2)), {
    words: "The price is $90,000. It may change by order.",
    quotes: quotesOf(0, 1),
  });
  assert.deepEqual(sent(whole, leftOut(1)), {
    words: "The price is $90,000. It may change by order. Bo signed. Only if inspected.",
    quotes: quotesOf(0, 2, 3),
  });
  // Of two that differ one is left, and nothing says any more that it does; what gives a thing in two ways itself still does.
  const { searched } = leftAs(whole, leftOut(2));
  assert.ok(searched !== undefined && !("withheld" in searched));
  assert.deepEqual([searched.differ, searched.with], [[[0]], []]);
});

// canon:7z23py — Transcripts are internal notes, never in the record
test("where no sentence of the papers stands that is told, with an empty list of quotes", () => {
  const none = { words: say("screen.assistant.said-none"), quotes: [] };
  assert.deepEqual(sent(answer(SENTENCES, SEARCHED), leftOut(0, 1, 2)), none);
  const nothing: AnswerSearched = { ...SEARCHED, answers: "none", differ: [], notes: [], with: [], parts: [] };
  assert.deepEqual(sent(answer([], nothing), []), none);
  // One that an AI wrote, of which nothing was let through.
  assert.equal(sent(answer([]), []), undefined);
});
