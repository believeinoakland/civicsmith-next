// Under an answer that no page gives stands how to ask for something written, and under no other.
import assert from "node:assert/strict";
import test from "node:test";
import type { AnswerSearched } from "@civicsmith/slice-answer-check";
import { keysIn } from "@civicsmith/ui-shell";
import { searchedShown } from "../src/searched.ts";

const SEARCHED: AnswerSearched = {
  ...{ answers: "none", notAnswered: [], differ: [], notes: [], counted: null, mayBeMore: false, words: [] },
  ...{ days: [], withoutDay: null, also: [], read: { pages: 2, papers: 1 } },
  notRead: {
    ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: 0 },
    ...{ isBeside: false, isAllSearchable: true },
  },
};

test("only where no page answers is a member told how to begin when they want something written", () => {
  const isTold = ({ answers }: Pick<AnswerSearched, "answers">): boolean =>
    keysIn(searchedShown({ ...SEARCHED, answers }, () => [])).some((key) => key === "screen.assistant.ask-to-write");
  assert.deepEqual(
    ([null, "all", "some", "none"] as const).map((answers) => isTold({ answers })),
    [false, false, false, true],
  );
});
