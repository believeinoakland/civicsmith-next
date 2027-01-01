// By which questions the days between two days are counted: those that ask for a length of time, or whether something was in time.

import assert from "node:assert/strict";
import { test } from "node:test";
import { answerFromRecord, type RecordPaper } from "../contract.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";

const paper = (id: string, title: string, text: string): RecordPaper => ({
  ...{ id, title, day: null },
  pages: [{ address: `${id}/1`, page: null, text }],
});
const BOTH = [
  paper("a", "Agreement C-7731", "The inspection is to be completed no later than 30 June 2051."),
  paper("b", "Completion record", "The inspection was completed on 9 October 2051."),
];
const daysFor = (question: string): number | null =>
  drive(
    answerFromRecord(HANDED, { question, papers: BOTH, before: null }),
    inTurn({ answers: "all", sentences: ["P1.1", "P2.1"], differ: [], replaced_or_same: [], not_answered: "" }),
  ).result.counted?.days ?? null;

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("days are counted where a question asks for a length of time or whether something was in time, and not for a day", () => {
  // 30 June to 9 October: 31 days of July, 31 of August, 30 of September and 9.
  for (const question of [
    "How much time passed between the order and the inspection?",
    "How soon was the inspection completed?",
    "How quickly did the contractor complete the inspection?",
    "When was the inspection completed, and how many days late was it?",
    "Why was the inspection late, and how long did it take?",
    "Was the inspection late?",
    "Was the inspection completed within the time that the agreement allows?",
    "Was the inspection completed within 30 days of the order?",
    "Did the inspection take more than 90 days?",
    "Did the contractor meet the deadline?",
    "Was the inspection due by then?",
  ])
    assert.equal(daysFor(question), 101, question);
  for (const question of [
    "When was the inspection completed?",
    "On what date was the inspection completed?",
    "By when must the contractor complete the inspection?",
    "What was due under the agreement?",
    "Was the agreement signed before the inspection?",
    "Why was the inspection delayed?",
    "Who paid the late fee?",
    "What was decided in late June?",
    "At what point in time was it inspected?",
    "What was paid within the last two years?",
    "How long ago was the inspection completed?",
  ])
    assert.equal(daysFor(question), null, question);
});
