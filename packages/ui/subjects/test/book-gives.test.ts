// What a member's spreadsheet comes to, as its page tells it: the cells that the file gives a result in, and what of them
// isn't shown. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { Workbook } from "@civicsmith/substrate-analysis";
import { together } from "@civicsmith/ui-shell";
import { bookGives } from "../src/calculation-gives.ts";
import { shown } from "./shown.ts";

type Gives = NonNullable<Workbook["results"]>;
const NOTES = ["none", "says", "tied", "rest", "more", "untold", "unsure"] as const;

/** The notes said, by the end of their keys, and everything drawn as text. */
function told(results: Partial<Gives> | null, ties: readonly (string | null)[] = []) {
  const withdrawn = (at: string | null) => (at === null ? null : { at });
  const bindings = ties.map((at) => ({ withdrawn: withdrawn(at) })) as unknown as Workbook["bindings"];
  const whole = results === null ? null : { cells: [], more: 0, untold: 0, allRead: true, ...results };
  const { says, text } = shown({ memory: {}, draw: () => together(bookGives({ results: whole, bindings })) }, null, {});
  const notes = NOTES.filter((one) => says(`screen.calculation.book-gives-${one}`) > 0);
  return { notes, text, isThere: says("screen.calculation.book-gives") > 0 };
}
const cells = (count: number): Gives["cells"] =>
  Array.from({ length: count }, (_, nth) => ({ sheet: "Sums", cell: `B${nth + 1}`, value: `${nth + 1}00.5` }));

// canon:4zqt8h — A workbook's grade facts: bound inputs by capture, unbound inputs as testimony, formula results undetermined
test("the cells a spreadsheet's results stand in are listed with the file's values, and why others aren't while a tie stands", () => {
  const two = told({ cells: cells(2) }, [null]);
  assert.deepEqual(two.notes, ["says", "tied"]);
  for (const words of ["Sums!B1", "100.5", "Sums!B2", "200.5"]) assert.ok(two.text.includes(words), words);
  assert.deepEqual(told({ cells: cells(2) }, ["2026-12-29T10:00:00.000Z"]).notes, ["says"], "a tie taken back");
  assert.deepEqual(told({ cells: cells(21), more: 3 }).notes, ["says", "rest", "more"]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("that no cell gives a result is said only where every formula was read and none was left untold", () => {
  assert.deepEqual(told({}).notes, ["none"]);
  assert.deepEqual(told({ untold: 1 }).notes, ["untold"]);
  assert.deepEqual(told({ allRead: false }).notes, ["unsure"]);
  const kept = told(null);
  assert.deepEqual([kept.isThere, kept.notes], [false, []]);
});
