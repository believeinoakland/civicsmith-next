// A sentence of a paper that the check holds back: what comes next in its paper stands beneath it and apart from it, or a word on why.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { AnswerSearched, AnswerSentence } from "@civicsmith/slice-answer-check";
import { namedAlone } from "../src/searched.ts";
import { keysOf } from "./drawn.ts";
import { answered } from "./given.ts";

const quote = (words: string): AnswerSentence => ({ words, says: "quote", rests: [] });
const SENTENCES = ["It was paid.\nIt was refunded.", "Bly was paid."].map(quote);
const NOTES: AnswerSearched["notes"] = [
  { at: 0, why: "with_next", ends: 12 },
  { at: 1, why: "around" },
];
const word = (why: "with_next" | "around") => codeWord("answer-check.answer-searched.notes.why", why);

// canon:ej0xnp — The assistant answers only from what the team holds
test("a held-back sentence has its word beneath it, also for whoever may no longer see all that was read", () => {
  assert.deepEqual(
    namedAlone(SENTENCES, NOTES).map(({ words }) => words),
    ["It was paid.", "Bly was paid."],
  );
  const searched = { withheld: true, notes: NOTES };
  const keys = keysOf(null, { why: "finished" }, answered({ sentences: SENTENCES, searched }));
  const lines = [word("with_next"), word("around")];
  assert.deepEqual(
    keys.filter((key) => lines.some((one) => one === key)),
    lines,
  );
});
