// Beneath a sentence of a paper that another one gives differently stands which one that is.
import assert from "node:assert/strict";
import test from "node:test";
import type { AnswerSentence } from "@civicsmith/slice-answer-check";
import { called } from "@civicsmith/ui-shell";
import { papersShown } from "../src/searched.ts";

const [NINE, SAME, FIVE, SEVEN] = ["It cost $9.", "It  cost\n$9.", "It cost $5.", "It cost $7."] as const;
/** Beneath each sentence, by its key, whether one is told and which. */
const beneath = (texts: readonly string[], differ: readonly (readonly number[])[]) =>
  papersShown(
    texts.map(() => called("")),
    texts.map((words): AnswerSentence => ({ words, says: "quote", rests: [] })),
    { differ, notes: [] },
  ).map((view) => {
    const drawn = JSON.stringify(view);
    const [, one] = /"screen\.assistant\.papers-differ","values":\{"number":(\d+)\}/.exec(drawn) ?? [];
    const [, many] = /"screen\.assistant\.some-differ"(.*)$/.exec(drawn) ?? [];
    const places = [...(many ?? "").matchAll(/"text":"(\d+)"/g)].map(([, number]) => Number(number));
    return {
      number: /"screen\.assistant\.sentence-place","values":\{"number":(\d+)\}/.exec(drawn)?.[1] ?? null,
      differs: one === undefined ? places : Number(one),
      isTwofold: drawn.includes('"screen.assistant.paper-differs"'),
    };
  });
const shown = (number: string | null, differs: number | readonly number[], isTwofold = false) => ({
  ...{ number, differs, isTwofold },
});

// canon:ej0xnp — The assistant answers only from what the team holds
test("one of two is named by its place, and of three only that one of the others gives it differently", () => {
  assert.deepEqual(beneath([NINE, "It was paid.", FIVE], [[0, 2]]), [shown("1", 3), shown(null, []), shown("3", 1)]);
  assert.deepEqual(beneath([NINE, FIVE, SEVEN], [[0, 1, 2]]), [
    shown("1", [2, 3]),
    shown("2", [1, 3]),
    shown("3", [1, 2]),
  ]);
  // Two pairs are on two things.
  assert.deepEqual(
    beneath(
      [NINE, FIVE, "A day.", "A week."],
      [
        [0, 1],
        [2, 3],
      ],
    ),
    [shown("1", 2), shown("2", 1), shown("3", 4), shown("4", 3)],
  );
});

test("the same words in another paper don't differ from a sentence, and one alone gives a thing in two ways", () => {
  assert.deepEqual(beneath([NINE, SAME, FIVE], [[0, 1, 2]]), [shown("1", 3), shown("2", 3), shown("3", [1, 2])]);
  assert.deepEqual(beneath([NINE, SAME], [[0, 1]]), [shown(null, [], true), shown(null, [], true)]);
});
