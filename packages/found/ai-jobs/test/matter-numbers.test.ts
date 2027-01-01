// The numbers of contracts and cases in a text, on invented sentences.

import assert from "node:assert/strict";
import { test } from "node:test";
import { numbersOfMatters } from "../contract.ts";

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a number of a contract or a case is read where a word beside it says so", () => {
  const cases: readonly (readonly [text: string, numbers: readonly string[]])[] = [
    ["The Board approved the bridge painting agreement, number C-7731, with Marrow & Finch.", ["C-7731"]],
    ["Contract J-20, City Hall", ["J-20"]],
    ["It amends the T-118 contract and Resolution No. 28949; contract T-118 stands.", ["T-118", "28949"]],
    ["Case No.\n41-CV-2050 was heard.", ["41-CV-2050"]],
    ["Case No.: 3:22-cv-01234-JST was moved.", ["3:22-cv-01234"]],
    ["Contract #: 2051-045 and contract 1234-A", ["2051-045", "1234-A"]],
    ["COVID-19 cases and the FY2051 contract; call number 555-010-1234.", []],
    ["There is no 300 foot limit.", []],
    // By their letters alone these may be a road, a form or a part.
    ["Work on the I-880 ramp used form AB-1204 and part GX-5500.", []],
    // A day, a short count and a bare amount are none.
    ["The order 2051-03-14 covers 12 permits, and contract 7 costs $412,300.", []],
    ["Claim 5/12/2051 is for nothing.", []],
  ];
  for (const [text, numbers] of cases) assert.deepEqual(numbersOfMatters(text), numbers, text);
});

test("a text of one run of signs is gone through once", () => {
  assert.deepEqual(numbersOfMatters(`${"a1.".repeat(40_000)} x`), []);
});
