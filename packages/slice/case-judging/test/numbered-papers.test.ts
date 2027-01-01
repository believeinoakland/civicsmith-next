// The ways in which a number stands before a month's name in official papers, and which day each bears out.
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkSentences } from "../contract.ts";

const on = (text: string, held: string): readonly (string | null)[] =>
  checkSentences([{ text, cites: [{ to: "finding", finding: "lease" }], as: "fact" }], {
    of: () => ({ texts: [held], claim: null, role: null }),
    names: [],
  }).map((one) => one.said);
const [DAY, MONTH] = ["The lease ended on May 3, 2026.", "The lease ended in May 2026."];

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
test("a paper bears out a day where it gives one clearly, and the month alone where the number may be a thing's", () => {
  for (const held of [
    "page 2 May 3, 2026",
    "Page 2 of May 3, 2026",
    "Ordinance No. 13 of 3 May 2026",
    "Signed this 3rd day of May, 2026",
    "Date of issue 3 May 2026",
    "1 April 2026-3 May 2026",
    "RESOLUTION\r\n\r\n  3 MAY 2026",
  ])
    assert.deepEqual(on(DAY, held), [], held);
  assert.deepEqual(on("The lease ended on May 2, 2026.", "page 2 May 3, 2026"), ["May 2, 2026"]);
  for (const held of ["No. 3 May 2026", "Section 3 May 2026", "Items 2, 3 May 2026", "CMS 2026-3 May 2026"]) {
    assert.deepEqual(on(DAY, held), ["May 3, 2026"], held);
    assert.deepEqual(on(MONTH, held), [], held);
  }
});

test("a paper of empty lines is read through once, and not once for each of them", () => {
  assert.deepEqual(on(DAY, `${"\n".repeat(5000)}3 May 2026`), []);
});
