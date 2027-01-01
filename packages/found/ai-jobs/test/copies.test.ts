// How equal sentences of two editions are paired, and which of the others is the likest, by the program alone.

import assert from "node:assert/strict";
import { test } from "node:test";
import { halfSharedIn, pairedBy } from "../src/compare.ts";

const marked = (letter: string, lines: readonly string[]) =>
  lines.map((line, n) => ({ at: `${letter}${n + 1}`, line }));

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("equal sentences are paired one to one by their place, and a copy too many has no partner", () => {
  // Each letter is a sentence, and R stands more than once. Of each of the first: its partner's number, or none; same or moved.
  for (const [first, second, expected] of [
    ["R a R b R", "R a b R", "1 same, 2 same, none, 3 same, 4 same"],
    // Of two in one stretch, the one whose place the copy has.
    ["a R x y z R c", "a n p q r R c", "1 same, none, none, none, none, 6 same, 7 same"],
    // Another copy took the place of x; the last of the first edition is paired with what is left, and changed places with c.
    ["a R b x c R", "a R b R c", "1 same, 2 same, 3 same, none, 5 moved, 4 moved"],
    ["a b c d", "a c b d", "1 same, 3 moved, 2 moved, 4 same"],
    ["x y", "p q", "none, none"],
  ] as const) {
    const all = marked("E", first.split(" "));
    const { pairs, labels } = pairedBy(all, marked("F", second.split(" ")));
    const told = all.map(({ at }) => (pairs.has(at) ? `${pairs.get(at)?.slice(1)} ${labels.get(at)}` : "none"));
    assert.equal(told.join(", "), expected, `${first} / ${second}`);
  }
});

test("the likest sentence shares half of the words or more, and the most of them", () => {
  for (const [second, as, share] of [
    [["red blue one two"], "F1", 1 / 2],
    [["red one two three"], null, null],
    [["red blue one two", "Red, blue: green!"], "F2", 3 / 4],
  ] as const) {
    const [one, two] = [marked("E", ["red blue green black"]), marked("F", second)];
    const found = halfSharedIn(one, two, pairedBy(one, two).spots)("E1", () => true);
    assert.deepEqual([found?.as ?? null, found?.share ?? null], [as, share]);
  }
});
