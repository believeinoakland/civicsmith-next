// What a month of a year, and a name with an "&" in it, are searched by.

import assert from "node:assert/strict";
import { test } from "node:test";
import { soughtIn } from "../src/question-words.ts";

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a month is searched near its year, and a name with an ampersand by all its words, with an and for it too", () => {
  for (const [question, says, query] of [
    ["What was paid in June 2051?", "June 2051", '(NEAR("june" "2051", 1) OR NEAR("jun" "2051", 1))'],
    ["Who hired Smith & Sons?", "Smith & Sons", 'NEAR("Smith" "Sons", 3)'],
    ["Who hired Smith&Sons?", "Smith & Sons", 'NEAR("Smith" "Sons", 3)'],
    ["AT&T sent what?", "AT&T", '("AT&T" OR "AT and T")'],
    ["Was AT & T paid?", "AT&T", '("AT&T" OR "AT and T")'],
    ["was at&t paid?", "at&t", '("at&t" OR "at and t")'],
    ["Was AT&T Water paid?", "AT&T Water", '(NEAR("AT&T" "Water", 3) OR NEAR("AT and T" "Water", 3))'],
    ["Did Over & Under finish?", "Over & Under", 'NEAR("Over" "Under", 3)'],
  ] as const) {
    const [one] = soughtIn(question);
    assert.deepEqual([one?.says, one?.query], [says, query], question);
  }
});
