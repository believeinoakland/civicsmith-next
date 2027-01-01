// What a copy of a draft leaves out of what shows an act undone: the words of a paper that nobody looked through yet.
import assert from "node:assert/strict";
import { test } from "node:test";
import { outcomeCut } from "../src/cut-rules.ts";
import { itsWords, mayNotName } from "../src/persons.ts";

const [LETTER, OTHER] = ["a".repeat(64), "b".repeat(64)] as const;
const cutting = (unlooked: string) => ({
  isUnlooked: (one: string) => one === unlooked,
  names: () => false,
  shows: (by: object) => "material" in by && by.material === unlooked,
  none: () => "[left out]",
  cut: (text: string) => text.replaceAll("510-555-0142", "[number]"),
});
const read = (words: string) => ({ passage: { document: LETTER, extent: {} }, words, text: "own" });
const UNDONE = {
  is: "undone",
  on: "2026-04-07",
  says: "Ask at 510-555-0142",
  shownBy: [{ to: "material", material: LETTER }],
  shows: read("The contract is canceled. Ask at 510-555-0142."),
  dated: read("7 April 2026"),
};

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
test("the words by which an act is shown undone are left out where nobody looked through their paper, and nowhere else", () => {
  const made = (unlooked: string) => outcomeCut(cutting(unlooked) as never, UNDONE as never);
  assert.deepEqual(made(OTHER), UNDONE);
  assert.deepEqual(made(LETTER), {
    ...UNDONE,
    says: "Ask at [number]",
    shows: { ...UNDONE.shows, words: "[left out]" },
    dated: { ...UNDONE.dated, words: "[left out]" },
  });
});

// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
test("the words of a document that shows an act undone are its own, and what a member said of it is the case's", () => {
  const read = (path: readonly string[]) => [itsWords(path), mayNotName(path)];
  assert.deepEqual(
    [["shows", "words"], ["dated", "words"], ["says"]].map((path) => read(["outcomes", ...path])),
    [
      [false, false],
      [false, false],
      [true, true],
    ],
  );
});
