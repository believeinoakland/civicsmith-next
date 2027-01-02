// An amount that a page breaks between two lines, and a number that only stands before a heading or a row. All of it is invented.
import assert from "node:assert/strict";
import { test } from "node:test";
import { sentencesIn } from "../src/sentences.ts";

const cutOf = (text: string): readonly string[] => sentencesIn(text).map(({ from, to }) => text.slice(from, to));

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a figure that ends its line stays with its scale or its unit in the next, and with nothing else", () => {
  for (const whole of [
    "The City shall pay a sum of $4.5\nMillion for the roof.",
    "A bond of Two Hundred\nThousand Dollars is due.",
    "The work ends after thirty (30)\nDays from the notice.",
    "Bly shall begin within 30\nDays of the notice.",
  ])
    assert.deepEqual(cutOf(whole), [whole]);
  for (const lines of [
    ["Item 12", "Hours of the town clerk"],
    ["Bridge $4,100.00", "Million Air $3,950.00"],
  ])
    assert.deepEqual(cutOf(lines.join("\n")), lines);
});
