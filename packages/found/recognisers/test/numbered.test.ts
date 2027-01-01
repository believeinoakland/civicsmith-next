// The number of a thing before a month's name, which is no day; and the ways in which signed papers write one, which are.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, languageWords, type View } from "@civicsmith/found-jurisdictions";
import { matchersOf, numberNamer } from "../contract.ts";

const combined = combine([
  { id: "n", name: "N", covers: ["N"], test: true, language: { value: "en", basis: "TEST" } } as never,
]);
assert.ok(combined.ok);
const view: View = combined.view;
const made = matchersOf(view);
assert.ok(made.ok);
const { dates } = made.matchers;
const DAY = "2026-12-14";

// canon:8ghvb1 — Undetermined is a first-class answer
test("the number of a resolution, a section, an item, a page or the like is no day: the month stands, and its day isn't told", () => {
  for (const before of [
    "Resolution ",
    "under RESOLUTION No. ",
    "Ordinance number ",
    "Section ",
    "§ ",
    "Item #",
    "Resolution\n",
    "Resolutions 12 and ",
    "Items 12, 13, or ",
    "pages 12 to ",
    "pages 12–",
    "Resolution 2026-",
    "Page 2 of ",
    "Exhibit A-",
    // No list has these, and nothing says that a day is meant.
    "Bus ",
    "they received all ",
  ])
    assert.deepEqual(
      dates(`${before}14 of December 2026, as read`).map(({ words, date }) => [words, date]),
      [["December 2026", null]],
      before,
    );
  for (const before of ["Item ", "see page ", "Section 3.", "Resolutions 12 and ", "Res. No. ", "Page 2 of "])
    assert.deepEqual(
      dates(`${before}14 December 2026`).map(({ words, date }) => [words, date]),
      [["December 2026", null]],
      before,
    );
});

// canon:r36beb — "Find in this", and browse
test("a day stays one in each way that signed papers write it", () => {
  for (const text of [
    "14 of December 2026",
    "the 14 of December 2026",
    "Signed this 14 day of December, 2026",
    "Resolution 14 day of December 2026",
    "on Monday, 14 of December 2026",
    "Monday 14 of December 2026",
    "Dated: 14 of December 2026",
    "signed 14 of December, 2026",
    "City of Port Ellery\n14 of December 2026",
    "the 12 and 14 of December 2026",
    "Resolution 12 of the 14th of December 2026",
    "Resolution 14th December 2026",
    "RESOLUTION\n14 December 2026",
    "Resolution 22-004, 14 December 2026",
    "Resolution 22-004 – 14 December 2026",
    "Resolution No. 12 of 14 December 2026",
    "Room 4, 14 December 2026",
    "between 12 and 14 December 2026",
    "Minutes 14 December 2026",
    "Resolution of 14 December 2026",
    "Resolution December 14, 2026",
  ])
    assert.deepEqual(
      dates(text).map(({ date }) => date),
      [DAY],
      text,
    );
});

test("what stands before the number is looked at near it alone, and a text of one name over and over ends", () => {
  const found = languageWords(view);
  assert.ok(found.ok);
  const isOfThing = numberNamer(found.words);
  assert.equal(isOfThing("a".repeat(500), true), true, "no word leads to a day");
  assert.equal(isOfThing(`Resolution ${"1-".repeat(5000)}`, false), false, "the name stands too far off");
  assert.equal(isOfThing("Resolution 1, 2, ".repeat(2000), true), true);
  assert.equal(isOfThing("", true), false);
});
