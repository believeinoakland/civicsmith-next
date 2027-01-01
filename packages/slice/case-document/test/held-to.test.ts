// What a case says beside the period of a calculation of how what was counted lies to it.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { InputFigures, RecipeCalculation } from "@civicsmith/slice-case-facts";
import { fixedWords } from "@civicsmith/slice-case-words";
import { CASE_FORMAT, writeCaseDocument } from "../contract.ts";
import { calculation, caseOf, workbook } from "./support.ts";

const words = fixedWords(CASE_FORMAT);
const KEYS = ["label.held_beyond", "label.held_unplaced", "label.held_unlooked", "label.held_only"] as const;
const figures = (over: Partial<InputFigures> = {}): InputFigures => ({
  ...{ input: "rents", count: 2, standings: { final: 2 }, span: { from: "2024-01-01", to: "2024-12-31" }, unplaced: 0 },
  ...{ listed: [], leftOut: { count: 0, listed: [] }, chosen: null },
  ...over,
});
/** Which of these a case says of a calculation, each by how its words begin. */
function said(one: RecipeCalculation | ReturnType<typeof workbook>): readonly string[] {
  const text = writeCaseDocument(caseOf({ calculations: [one] }));
  return KEYS.flatMap((key) =>
    text.includes(words[key].slice(0, `${words[key]}{`.indexOf("{"))) ? [key.slice("label.held_".length)] : [],
  );
}
const of = (each: readonly InputFigures[], over: Partial<RecipeCalculation> = {}) =>
  said(calculation({ figures: each, ...over }));
const over = (start: string, end: string) => ({
  ...{ resolution: { by: "asked", over: { unit: "named", start, end } }, combining: "sum", states: null, named: [] },
});

// canon:55y2x9 — Totals and rankings are calculations naming their quantity, scope and period
// canon:8ghvb1 — Undetermined is a first-class answer
test("a case says beside a calculation's period what was counted that doesn't lie within it, or isn't known to", () => {
  assert.deepEqual(of([figures()]), [], "all within");
  assert.deepEqual(of([figures({ span: { from: "2024-01-01", to: "2025-01-31" } })]), ["beyond"]);
  assert.deepEqual(of([figures({ unplaced: 1 })]), ["unplaced"]);
  assert.deepEqual(of([figures({ span: null })]), ["unlooked"], "a set's members have no days");
  assert.deepEqual(of([figures({ count: 0, span: null })]), [], "none of it counted");
  const when = { value: "2024~", precision: "edtf", zone: "America/Los_Angeles" } as const;
  assert.deepEqual(of([figures()], { period: when }), ["unlooked"], "a period that is only about then");
  assert.deepEqual([said(calculation()), said(workbook())], [["unlooked"], ["unlooked"]], "where no figures are told");
});

// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
test("the days that another calculation is named for are taken for no more than that, and a shorter period that was asked is said", () => {
  assert.deepEqual(of([figures({ workedOut: true })]), ["unlooked"]);
  const held = over("2024-04-01", "2024-06-30") as unknown as NonNullable<InputFigures["chosen"]>;
  assert.deepEqual(of([figures({ workedOut: true, chosen: held })]), [], "held to days within");
  const terms = { ...calculation().terms, figures: held };
  assert.deepEqual(of([figures()], { terms }), ["only"]);
  const whole = { ...terms, figures: over("2024-01-01", "2024-12-31") as unknown as typeof held };
  assert.deepEqual(of([figures()], { terms: whole }), []);
});
