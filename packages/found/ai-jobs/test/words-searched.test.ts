// What the question for other words tells of the words that were searched already: no AI is asked.
import assert from "node:assert/strict";
import { test } from "node:test";
import { otherWords } from "../contract.ts";
import { drive, inTurn, onlyJob } from "./driven.ts";
import { HANDED, pinOf } from "./pin.ts";

const QUESTION = "Who mended the roof?";
const made = (searched: readonly string[], former: string | null = null, notAnswered: readonly string[] = []) =>
  otherWords(HANDED, { question: QUESTION, notAnswered, former, searched });
const said = (...given: Parameters<typeof made>) =>
  drive(made(...given), inTurn({ words: [] }))
    .sent[0]?.said.split("\n")
    .slice(1, 5);
const FINDS =
  "The search finds words only as they are written. Which other words might an office's papers use for the same thing? Give at most eight. Use no number, name or fact that";

test("behind the part left open stand the words searched already, on one line", () => {
  assert.deepEqual(said(["reroofing", "roof\nrepair"], null, ["the roof"]), [
    QUESTION,
    "A search found nothing for this part of it: the roof",
    "Searched already, so give others: reroofing, roof repair.",
    `${FINDS} the question doesn't have.`,
  ]);
  assert.deepEqual(said(["reroofing"], "Who made it?"), [
    QUESTION,
    "Before this, the member asked: Who made it?",
    "A search found nothing for this part of the member's question: the whole question",
    "Searched already, so give others: reroofing.",
  ]);
});

test("25 at most are told, none that is long, and without any the message is as it was", () => {
  const many = Array.from({ length: 30 }, (_, n) => `word ${n + 1}`);
  const line = `Searched already, so give others: ${many.slice(0, 25).join(", ")}.`;
  assert.equal(said(["x".repeat(101), " ", ...many])?.[2], line);
  const without = otherWords(HANDED, { question: QUESTION, notAnswered: [] });
  assert.equal(pinOf(onlyJob(made([" "])), new Map()), pinOf(onlyJob(without), new Map()));
});
