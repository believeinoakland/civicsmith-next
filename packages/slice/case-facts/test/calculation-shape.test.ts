// The form of a calculation's facts, judged where they enter: what is none is told by the path of its first bad field.
import assert from "node:assert/strict";
import { test } from "node:test";
import { calculationMalformedAt, isFigure } from "../contract.ts";
import { everyCalculation } from "./support.ts";

/** A calculation's facts, to be changed into what their type forbids. */
type Facts = any;
/** Where one of the calculations is malformed once it is changed. */
function malformedAt(place: number, change: (facts: Facts) => void): string | null {
  const facts = JSON.parse(JSON.stringify(everyCalculation()[place])) as Facts;
  change(facts);
  return calculationMalformedAt(facts, "calculations[7]");
}

test("a calculation of every form is one, and what is none, or states more, is told by its path from the one given", () => {
  for (const one of everyCalculation()) assert.equal(calculationMalformedAt(one, ""), null, one.calculation);
  assert.equal(calculationMalformedAt(null, "calculations[7]"), "calculations[7]");
  assert.equal(calculationMalformedAt({ ...everyCalculation()[0], note: 1 }, ""), "note");
});

// canon:jqkcph — A calculation is one record object, with recipes and workbooks as its two engines
test("a field that is missing, of another type or of the wrong form is refused at its path", () => {
  const changes: [number, string, (facts: Facts) => void][] = [
    [0, "settings.calendar.years", ({ settings }) => delete settings.calendar.years],
    [1, "results.steps[1].apart[0].side", ({ results }) => delete results.steps[1].apart[0].side],
    [2, "workbook.bindings[0].agreed", ({ workbook }) => delete workbook.bindings[0].agreed],
    [2, "workbook.recompute.engine", ({ workbook }) => delete workbook.recompute.engine],
    [3, "methodNote.steps", ({ methodNote }) => delete methodNote.steps],
    [3, "workbook.checks[0].outcome", ({ workbook }) => delete workbook.checks[0].outcome],
    [0, "period", (facts) => Object.assign(facts, { period: null })],
    [0, "terms.measuresOn.value", ({ terms }) => Object.assign(terms.measuresOn, { value: "2024-02-30" })],
    [0, "moneyFacts.withdrawn", ({ moneyFacts }) => Object.assign(moneyFacts, { withdrawn: -1 })],
    // No money fact is tied to a workbook's cells.
    [2, "moneyFacts", (facts) => Object.assign(facts, { moneyFacts: null })],
    [0, "recipe", ({ recipe }) => Object.assign(recipe, { output: "none" })],
    // A recipe and a workbook are two engines, and one calculation has one.
    [0, "workbook", (facts) => Object.assign(facts, { recipe: null })],
    [
      0,
      "settings.calendar.years[0].closed[1]",
      ({ settings }) => Object.assign(settings.calendar.years[0], { closed: ["2024-01-01", "2023-01-02"] }),
    ],
    [
      0,
      "settings.calendar.weekend[1]",
      ({ settings }) => Object.assign(settings.calendar, { weekend: ["sat", "Sunday"] }),
    ],
    [0, "results.output.value", ({ results }) => Object.assign(results.output, { value: { value: "1", sign: "+" } })],
    [1, "results.output.rows[1]", ({ results }) => Object.assign(results.output, { rows: [["a", null], ["b"]] })],
    // A cell, a range and a sheet are named as a spreadsheet program names them.
    [2, "workbook.bindings[0].range", ({ workbook }) => Object.assign(workbook.bindings[0], { range: "nonsense" })],
    [2, "workbook.bindings[0].range", ({ workbook }) => Object.assign(workbook.bindings[0], { range: "B2:" })],
    [2, "workbook.bindings[0].inputRange", ({ workbook }) => Object.assign(workbook.bindings[0], { inputRange: "" })],
    [2, "workbook.bindings[0].sheet", ({ workbook }) => Object.assign(workbook.bindings[0], { sheet: "" })],
    [2, "workbook.results[0].cell", ({ workbook }) => Object.assign(workbook.results[0], { cell: "B2:B3" })],
    // What is not carried is given no digest, and a figure that is carried is stated.
    [1, "inputs[0].sha256", ({ inputs }) => Object.assign(inputs[0], { sha256: "a".repeat(64) })],
    [2, "inputs[1].figure", ({ inputs }) => Object.assign(inputs[1], { figure: null })],
  ];
  for (const [place, path, change] of changes) assert.equal(malformedAt(place, change), `calculations[7].${path}`);
});

test("a figure is one the engine reads that states nothing else", () => {
  const figure = { value: "93.5", sign: "+", precision: "exact" };
  assert.ok(isFigure(figure));
  for (const other of [null, "93.5", [], { ...figure, value: "1,000" }, { ...figure, note: "x" }])
    assert.equal(isFigure(other), false);
});
