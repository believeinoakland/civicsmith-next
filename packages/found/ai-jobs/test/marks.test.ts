// What the program marks where two sentences differ.

import assert from "node:assert/strict";
import { test } from "node:test";
import { marksOf } from "../src/marks.ts";

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("each kind of word is marked where it isn't the same, and not where it is only written another way", () => {
  for (const [was, now, ...marks] of [
    ["$5", "$7", "number"],
    ["5", "five"],
    ["21", "twenty-one"],
    ["5%", "5 percent"],
    ["$1 million", "$1", "number"],
    ["million", "thousand", "number"],
    ["5 May 2041", "May 5, 2041"],
    ["5 May 2041", "6 May 2041", "day"],
    ["June", "May", "day"],
    ["June 5", "June 5, 2041", "number", "day"],
    ["Mondays", "Fridays", "day"],
    ["five hundred", "five", "number"],
    ["", "not", "not"],
    ["can't", "cannot"],
    ["No. 12", "number 12"],
    ["shall", "may", "may_or_must"],
    ["and", "or", "and_or"],
    ["never pays $5", "always pays $6", "number", "not"],
    ["hall", "room"],
  ] as const)
    assert.deepEqual(marksOf(was, now), marks, `${was} / ${now}`);
});
