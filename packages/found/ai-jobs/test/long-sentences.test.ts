// The words that differ between two sentences too long for one number, of which an AI is shown the pieces.

import assert from "node:assert/strict";
import { test } from "node:test";
import { twoEditions } from "../contract.ts";
import { longApart, touching } from "../src/compare.ts";
import { drive } from "./driven.ts";
import { HANDED } from "./pin.ts";

/** Words that no two numbers have in common. */
const words = (letter: string, many: number): readonly string[] =>
  Array.from({ length: many }, (_, n) => `${letter}${n}`);

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a place is told beside every piece that it touches, and words that were put in are told once", () => {
  const FIRST = "one two three four five six";
  const [one, other] = [
    { from: 0, to: 13 },
    { from: 14, to: 27 },
  ];
  const told = (second: string, as: { readonly from: number; readonly to: number } | null) =>
    [0, 1].map((n) =>
      touching(
        longApart(FIRST, second),
        [
          { own: one, as },
          { own: other, as: null },
        ],
        n,
      ),
    );
  const over = [{ was: "three four", now: "nine ten" }];
  assert.deepEqual(told("one two nine ten five six", null), [over, over]);
  assert.deepEqual(told("one two three four nine six", null), [[], [{ was: "five", now: "nine" }]]);
  // Put in at the cut: beside the piece whose own sentence has it, else beside the next.
  const added = [{ was: "", now: "new" }];
  assert.deepEqual(told("one two three new four five six", { from: 0, to: 17 }), [added, []]);
  assert.deepEqual(told("one two three new four five six", { from: 0, to: 13 }), [[], added]);
  assert.deepEqual(told("one two three four five six new", null), [[], added]);
  assert.deepEqual(told("one two three  four five six", null), [[], []]);
});

test("where too much differs to find each place, all between the ends is one, cut to the pieces", () => {
  const [a, b] = [words("a", 2001), words("b", 2001)];
  const [first, second] = [`start ${a.join(" ")} end`, `start ${b.join(" ")} end`];
  const halves = (text: string, all: readonly string[]) => {
    const cut = text.indexOf(all[1000] ?? "");
    return [
      { from: 0, to: cut - 1 },
      { from: cut, to: text.length },
    ] as const;
  };
  const [ofFirst, ofSecond] = [halves(first, a), halves(second, b)];
  const pieces = [
    { own: ofFirst[0], as: ofSecond[0] },
    { own: ofFirst[1], as: null },
  ];
  const apart = longApart(first, second);
  assert.deepEqual(touching(apart, pieces, 0), [{ was: a.slice(0, 1000).join(" "), now: b.slice(0, 1000).join(" ") }]);
  assert.deepEqual(touching(apart, pieces, 1), [{ was: a.slice(1000).join(" "), now: "" }]);
});

test("a word put in where a long sentence is cut is among the words that differ, once", () => {
  // Cut before "zzz", which sorts the highest: 130 words of five to seven signs stand on either side of it.
  const [before, after] = [words("fees", 130).join(" "), words("lamp", 130).join(" ")];
  const [first, second] = [`${before} zzz ${after}.`, `${before} new zzz ${after}.`].map((text, n) => ({
    ...{ id: n === 0 ? "old" : "new", title: "", text },
  }));
  assert.ok(first !== undefined && second !== undefined);
  const { sent, result } = drive(twoEditions(HANDED, { first, second }), () => ({
    E1: { label: "changed", as: "F1", was: null, now: null },
    E2: { label: "same", as: "F2", was: null, now: null },
    F1: "E1",
  }));
  assert.equal(sent.length, 1);
  assert.deepEqual(
    result.first.map(({ label, differ, faults }) => [label, differ, faults]),
    [
      ["changed", [{ was: "", now: "new" }], []],
      ["same", null, []],
    ],
  );
});
