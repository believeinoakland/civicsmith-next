// The days between two days beside an answer in part: an AI may say "some" for another part, or for this count.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type AnswerFromRecord, answerFromRecord, type RecordPaper } from "../contract.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";
import { reply } from "./replies.ts";

const QUESTION = "How many days late was the final inspection?";
const LEFT = "How many days late";
const paper = (id: string, title: string, text: string | null): RecordPaper => ({
  ...{ id, title, day: null },
  pages: text === null ? [] : [{ address: `${id}/1`, page: null, text }],
});
const BOTH = [
  paper("a", "Agreement C-7731", "The final inspection is to be completed no later than 30 June 2051."),
  paper("b", "Completion record", "The final inspection was completed on 9 October 2051."),
];
const some = (
  papers: readonly RecordPaper[],
  sentences: readonly string[],
  {
    differ = [],
    before = null,
  }: { readonly differ?: readonly string[]; readonly before?: AnswerFromRecord | null } = {},
) =>
  drive(
    answerFromRecord(HANDED, { question: QUESTION, papers, before }),
    inTurn(reply("some", sentences, differ, LEFT)),
  ).result;
const COUNTED = { from: "2051-06-30", to: "2051-10-09", days: 101, at: [[0], [1]] };

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("with a part left open the days are counted all the same, and what is left open stays told", () => {
  const { answers, notAnswered, counted } = some(BOTH, ["P1.1", "P2.1"]);
  assert.deepEqual([answers, notAnswered, counted], ["some", [LEFT], COUNTED]);
  assert.equal(some(BOTH, ["P1.1", "P2.1"], { differ: ["P1.1", "P2.1"] }).counted, null);
});

test("a second message counts by the sentences of both, so that a third day takes the count away", () => {
  const before = some(BOTH, ["P1.1", "P2.1"]);
  const more = (text: string) =>
    some(
      [paper("a", "Agreement C-7731", null), paper("b", "Completion record", null), paper("c", "Letter", text)],
      ["P1.1", "P2.1", "P3.1"],
      {
        before,
      },
    ).counted;
  assert.deepEqual(more("The inspection was late."), COUNTED);
  assert.equal(more("More time was given until 31 August 2051."), null);
});
