// What goes along of a conversation as the reader asks again: the papers' words with the newest turn alone.
import assert from "node:assert/strict";
import test from "node:test";
import type { Id } from "@civicsmith/kernel-grammar";
import type { RunId } from "@civicsmith/kernel-ops";
import type { AnswerSentence, RunResult } from "@civicsmith/slice-answer-check";
import type { OverAsked } from "../src/beside.ts";
import { saidBefore, turnsOf } from "../src/conversation.ts";
import { HELD_NOTHING, type Kept, type Shown } from "../src/keeper.ts";
import { AT, run } from "./given.ts";

const ENDED = { state: "ended", at: AT, end: { why: "finished" } } as const;
const OVER = { kind: "question", item: "INQ-1" } as const;
const COST = "What does it cost?";
const SIGNED = "Who signed it?";
const quote = (document: string, words: string, more = ""): AnswerSentence => ({
  ...{ words: `${words}${more}`, says: "quote" },
  rests: [{ on: "words", document: document as Id<string>, address: "page 2", quote: words }],
});
const shownAs = (nth: number): Shown => ({
  ...run(OVER.item, ENDED),
  ...{ run: `RUN-${nth}` as RunId, opened: `2026-10-0${nth}T00:00:00.000Z` as Shown["opened"] },
});
const kept = (nth: number, words: string, sentences: readonly AnswerSentence[]): Kept => {
  const result: RunResult = {
    ...{ is: "answer", sentences, asksBack: null, offers: [], legal: false },
    ...{ determinations: [], withheld: [], suggests: [] },
  };
  return {
    ...{ form: 1, mark: `m${nth}`, shown: shownAs(nth), at: Date.parse(AT) },
    asked: { is: "ask", words, before: [] },
    came: { understood: null, result, searches: [], news: null },
  };
};
const HELD = {
  ...HELD_NOTHING,
  kept: [
    kept(1, COST, [quote("INFO-1", "Bly gets $189,500.")]),
    // Two sentences rest on the same words, and count once.
    kept(2, SIGNED, [
      quote("INFO-2", "Ana signed."),
      quote("INFO-2", "Ana signed.", " So did Bo."),
      quote("INFO-3", "Cy."),
    ]),
  ],
  readAt: Date.parse(AT),
  isUnreadable: false,
  followed: {},
};
const said = (nth: number, by: "member" | "assistant", words: string) => ({ by, words, run: `RUN-${nth}` });
const FIRST = [said(1, "member", COST), said(1, "assistant", "Bly gets $189,500.")];
const SECOND = [said(2, "member", SIGNED), said(2, "assistant", "Ana signed. Ana signed. So did Bo. Cy.")];
const QUOTES = [
  { document: "INFO-2", quote: "Ana signed." },
  { document: "INFO-3", quote: "Cy." },
];

// canon:7z23py — Transcripts are internal notes, never in the record
test("the quotes of the newest answer go along, each once, and where nothing is left of that one no earlier one's do", () => {
  const over: OverAsked = OVER;
  const turns = turnsOf(HELD, []);
  const [asked, came] = SECOND;
  assert.deepEqual(saidBefore(turns, over), { before: [...FIRST, asked, { ...came, quotes: QUOTES }], cut: 0 });

  // Neither this device nor the team's copy has the words of a third.
  const third = shownAs(3);
  const gone: Shown = { ...third, own: third.own === null ? null : { ...third.own, asked: null } };
  assert.deepEqual(saidBefore(turnsOf(HELD, [gone]), over), { before: [...FIRST, ...SECOND], cut: 0 });

  // They count to what may be given back.
  const room = SECOND.reduce((sum, { words }) => sum + words.length, 0);
  assert.deepEqual(saidBefore(turns, over, room), { before: [], cut: 4 });
  const quoted = QUOTES.reduce((sum, { document, quote: words }) => sum + document.length + words.length, 0);
  assert.deepEqual(saidBefore(turns, over, room + quoted), { before: [asked, { ...came, quotes: QUOTES }], cut: 2 });
});
