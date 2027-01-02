// The whole numbers by which a sentence may count something, and what in it is no count.
import assert from "node:assert/strict";
import { test } from "node:test";
import { countsSaid } from "../contract.ts";

// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
test("a sentence's counts are told in figures and in words, and no date, span of time, amount, section or quotation", () => {
  const rows: readonly (readonly [string, readonly (readonly [string, number])[]])[] = [
    ["Four Black applicants were refused.", [["Four", 4]]],
    [
      "4 of the 12 Black applicants were refused on May 4, 2026.",
      [
        ["4", 4],
        ["12", 12],
      ],
    ],
    ["One Black applicant was refused.", [["One", 1]]],
    ["Twenty-one applicants were refused, and no one was told.", [["Twenty-one", 21]]],
    ["Fewer than ten Black applicants were refused.", [["ten", 10]]],
    ["Under section 4 the clerk had 5 days, and by 8:30 asked for $6 and 7% of it.", []],
    ["Under section 4, 6 applicants were refused.", [["6", 6]]],
    ["Of children aged 5 to 7 in wards 2, 4 and 6, 3 were refused under sections 8 and 9.", [["3", 3]]],
    ["In ward 2 and 3 Black applicants were refused.", [["3", 3]]],
    ["Women aged 40 and 3 aged 65 to 70 were refused.", [["3", 3]]],
    ["The Black applicants refused number 4.", [["4", 4]]],
    ["The clerk wrote “4 Black applicants”.", []],
  ];
  assert.deepEqual(
    rows.map(([sentence]) => countsSaid(sentence).map(({ said, count }) => [said, count])),
    rows.map(([, counts]) => counts),
  );
});
