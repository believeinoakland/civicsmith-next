// Beneath a sentence of a paper that another one gives differently stands which one that is.
import assert from "node:assert/strict";
import test from "node:test";
import { say } from "@civicsmith/edge-words";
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
    const [, many] = /"screen\.assistant\.some-differ","values":\{"numbers":"([\d, ]+)"\}/.exec(drawn) ?? [];
    const places = many === undefined ? [] : many.split(", ").map(Number);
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

test("only what the program proves is said as a fact, and of all else that the AI says so", () => {
  const told = (count: number, by: "amount" | "day" | null | undefined) => {
    const lines = Array.from({ length: count }, (_, n) => `Line ${n}.`);
    const differ = [lines.map((_, n) => n)];
    const notes = { differ, notes: [], ...(by === undefined ? {} : { differBy: [by] }) };
    const [first] = papersShown(
      lines.map((one) => called(one)),
      lines.map((words): AnswerSentence => ({ words, says: "quote", rests: [] })),
      notes,
    );
    const key = /"((?:screen\.assistant\.[a-z]+-differ|answer-check\.)[^"]*)"/.exec(JSON.stringify(first))?.[1];
    assert.ok(key !== undefined);
    return say({ key, values: { number: 2, numbers: "2, 3" } } as Parameters<typeof say>[0]);
  };
  // An answer that an older release kept says nothing of proof.
  for (const by of [null, undefined])
    assert.deepEqual(
      [1, 2, 3].map((count) => told(count, by)),
      [
        "The AI says that this gives one thing in two ways. Look at it.",
        "The AI says that sentence 2 gives this differently.",
        "The AI says that at least one of these sentences gives this differently: 2, 3.",
      ],
    );
  assert.deepEqual(
    [1, 2, 3].map((count) => told(count, "amount")),
    [
      "This gives two different amounts.",
      "Sentence 2 gives another amount.",
      "At least one of these sentences gives another amount: 2, 3.",
    ],
  );
  assert.deepEqual(
    [1, 2, 3].map((count) => told(count, "day")),
    [
      "This gives two different days.",
      "Sentence 2 gives another day.",
      "At least one of these sentences gives another day: 2, 3.",
    ],
  );
});
