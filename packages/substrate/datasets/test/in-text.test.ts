// Which of the statements of one office tell what it said, by whether their document's text has the words entered.
import assert from "node:assert/strict";
import { test } from "node:test";
import { tellingOf } from "../src/acts-table.ts";

type Statement = Parameters<typeof tellingOf>[0][number];
const one = (said: string, inText: boolean | null, words = `${said} ${inText}`) =>
  ({ said, inText, words, cites: {} }) as unknown as Statement;
const own = (inText: boolean | null) => one("by_office", inText);
const other = (inText: boolean | null) => one("reported", inText);

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:0qkhff — That an office stated no reason is a member's word on a document they read
test("words that no document's text was found to have are no stated reason, and what can't be told is told so", () => {
  const told = (...all: readonly Statement[]) => {
    const { said, told, isTold } = tellingOf(all);
    return [said, told.map(({ words }) => words), isTold];
  };
  assert.deepEqual(told(own(true), own(false), other(true)), ["stated", ["by_office true"], true]);
  assert.deepEqual(told(own(false)), ["not_found", ["by_office false"], false]);
  assert.deepEqual(told(own(false), other(true)), ["reported", ["reported true"], true]);
  assert.deepEqual(told(own(null), other(true)), ["not_checked", ["by_office null"], false]);
  assert.deepEqual(told(own(false), other(null)), ["not_checked", ["reported null"], false]);
  assert.deepEqual(told(other(false)), ["not_found", ["reported false"], false]);
});
