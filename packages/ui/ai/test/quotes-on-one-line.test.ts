// A paper's words break their lines as its pages do. Given back with the next question they stand on one line, or the program would
// take none of it.
import assert from "node:assert/strict";
import test from "node:test";
import { frontMatterCarries, type Id } from "@civicsmith/kernel-grammar";
import type { RunId } from "@civicsmith/kernel-ops";
import type { RunResult } from "@civicsmith/slice-answer-check";
import { saidBefore, turnsOf } from "../src/conversation.ts";
import type { Kept } from "../src/keeper.ts";
import { AT, run } from "./given.ts";

const ENDED = { state: "ended", at: AT, end: { why: "finished" } } as const;
const OVER = { kind: "question", item: "INQ-1" } as const;
const PAYS = "The City pays\n  Bly $189,500.\u2028It ends in May.";

// canon:7z23py — Transcripts are internal notes, never in the record
test("what a paper says over several lines is given back on one, as the answer and as its quote", () => {
  const result: RunResult = {
    is: "answer",
    sentences: [
      {
        ...{ words: PAYS, says: "quote" },
        rests: [{ on: "words", document: "INFO-1" as Id<string>, address: "page 1", quote: PAYS }],
      },
    ],
    ...{ asksBack: null, offers: [], legal: false, determinations: [], withheld: [], suggests: [] },
  };
  const kept: Kept = {
    ...{ form: 1, mark: "m1", at: Date.parse(AT) },
    shown: { ...run(OVER.item, ENDED), run: "RUN-1" as RunId },
    asked: { is: "ask", words: "What does it cost?", before: [] },
    came: { understood: null, result, searches: [], news: null },
  };
  const { before } = saidBefore(turnsOf({ kept: [kept], readAt: Date.parse(AT), followed: {} }, []), OVER);
  const line = "The City pays Bly $189,500. It ends in May.";
  assert.deepEqual(before, [
    { by: "member", words: "What does it cost?", run: "RUN-1" },
    { by: "assistant", words: line, run: "RUN-1", quotes: [{ document: "INFO-1", quote: line }] },
  ]);
  assert.deepEqual([PAYS, line].map(frontMatterCarries), [false, true]);
});
