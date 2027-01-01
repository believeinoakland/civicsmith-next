// The question for other words before anything was searched: no AI is asked.
import assert from "node:assert/strict";
import { test } from "node:test";
import { otherWords } from "../contract.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";

const QUESTION = "Who mended the roof?";
const FORM = `Answer with one JSON object and nothing else, with exactly this field:
- "words": a list of the words or short phrases, each in quotation marks`;
const said = (former: string | null) =>
  drive(otherWords(HANDED, { question: QUESTION, notAnswered: null, former }), inTurn({ words: [] })).sent[0]?.said;

test("before any search the whole question is meant, and nothing is said to have been searched", () => {
  assert.equal(
    said(null),
    `A member asks of a team's papers:
Who mended the roof?
A search will now be made for the member's question.
The search finds words only as they are written. Which other words might an office's papers use for the same thing? Give at most eight. Use no number, name or fact that the question doesn't have.
${FORM}`,
  );
  assert.equal(
    said("Who made it?"),
    `A member asks of a team's papers:
Who mended the roof?
Before this, the member asked: Who made it?
A search will now be made for the member's question.
The search finds words only as they are written. Which other words might an office's papers use for the same thing? Give at most eight. Use no number, name or fact that these questions don't have.
${FORM}`,
  );
});
