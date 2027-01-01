// The ways in which a number stands before a month's name in official papers, each with the whole of what is read in it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine } from "@civicsmith/found-jurisdictions";
import { matchersOf } from "../contract.ts";

const combined = combine([
  { id: "n", name: "N", covers: ["N"], test: true, language: { value: "en", basis: "TEST" } } as never,
]);
assert.ok(combined.ok);
const made = matchersOf(combined.view);
assert.ok(made.ok);
const { dates } = made.matchers;
const read = (text: string) => dates(text).map(({ words, date }) => [words, date]);

// canon:8ghvb1 — Undetermined is a first-class answer
test("a number that is a thing's, or may be, gives no day, and its month stands", () => {
  for (const before of [
    "No. ",
    "Resolution No ",
    "Section ",
    "Measure ",
    "Pier ",
    "Local Law ",
    "AB ",
    "Vol. 3 Issue ",
    "Form ",
    "File 2026-",
    "CMS 2026-",
    "R-",
    "PLN-2026-",
    "PLN22-",
    "Items 2, ",
    "pp. 2, ",
    "§§ 2, ",
    "Document ",
    "Reso ",
    "Page 2 of ",
  ])
    assert.deepEqual(read(`${before}3 May 2026`), [["May 2026", null]], before);
  assert.deepEqual(read("Item 3, May 2026"), []);
});

// canon:r36beb — "Find in this", and browse
test("a day stays one where the paper is clear, whatever number stands before it", () => {
  for (const before of ["page 2 ", "Page 2 of ", "No. 5 ", "Resolution No. 12 of ", "Page 1 of 3 "])
    assert.deepEqual(read(`${before}May 3, 2026`), [["May 3, 2026", "2026-05-03"]], before);
  for (const before of [
    "Ordinance No. 13 of ",
    "Ordinance No. 13, adopted ",
    "Date of issue ",
    "Date of order ",
    "Date of the application ",
    "Court of Appeals ",
    "Page 3 of 14 ",
    "Item 3 – ",
  ])
    assert.deepEqual(read(`${before}3 May 2026`), [["3 May 2026", "2026-05-03"]], before);
  assert.deepEqual(read("on the 14th December 2026"), [["14th December 2026", "2026-12-14"]]);
  for (const from of ["1 April 2026", "April 1, 2026", "the 1st of April 2026"])
    assert.deepEqual(read(`${from}-3 May 2026`), [
      [from.replace("the ", ""), "2026-04-01"],
      ["3 May 2026", "2026-05-03"],
    ]);
});
