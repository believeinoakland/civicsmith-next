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

// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
// canon:pmnrez — An older case document is read in the form it was signed in
test("a calculation carries what was chosen of its figures and those behind its result, and one signed before says nothing of them", () => {
  const election = { unit: "named", start: "2024-01-01", end: "2024-11-05" };
  const chosen = {
    resolution: { by: "accepted", over: election },
    combining: "sum",
    states: { by: "standing", standing: "final" },
    named: ["MNY-2026-0004"],
  };
  const [one] = JSON.parse(JSON.stringify(everyCalculation())) as Facts[];
  const [{ name }] = one.inputs;
  const figures = [
    {
      input: name,
      count: 3,
      standings: { final: 2, undetermined: 1 },
      span: { from: "2024-01-01", to: "2024-09-30" },
      unplaced: 1,
      listed: [
        { of: { fact: "MNY-2026-0004" }, period: one.period, standing: "final" },
        { of: { row: 7 }, period: { written: "Q3 2024" }, standing: "undetermined" },
      ],
      leftOut: {
        count: 1,
        listed: [
          {
            of: { row: 9 },
            period: { start: "2024-10-01", end: "2024-12-31" },
            standing: "final",
            why: "period_crosses_edge",
          },
        ],
      },
      chosen: null,
    },
    {
      input: "early count",
      count: 0,
      standings: {},
      span: null,
      unplaced: 0,
      listed: [],
      leftOut: { count: 1, listed: [{ of: null, period: null, standing: "preliminary", why: "other_standing" }] },
      chosen,
      workedOut: true,
    },
  ];
  const carried = { ...one, terms: { ...one.terms, figures: chosen }, figures };
  const at = (facts: Facts) => calculationMalformedAt(facts, "");
  assert.deepEqual([at(carried), at(one)], [null, null]);
  // What isn't carried isn't told of by its rows, an input is told of once, and nobody was asked of a workbook.
  const hidden = { ...one.inputs[0], figure: null, sha256: null, carried: { notCarried: "a".repeat(64) } };
  assert.equal(at({ ...carried, inputs: [hidden, ...one.inputs.slice(1)] }), "figures[0].listed");
  assert.equal(at({ ...carried, figures: [figures[1], figures[1]] }), "figures[1].input");
  assert.equal(at({ ...carried, figures: [{ ...figures[1], workedOut: false }] }), "figures[0].workedOut");
  const book = everyCalculation().find(({ workbook }) => workbook !== null);
  assert.equal(at({ ...book, terms: { ...book?.terms, figures: chosen } }), "terms.figures");
});

test("a figure is one the engine reads that states nothing else", () => {
  const figure = { value: "93.5", sign: "+", precision: "exact" };
  assert.ok(isFigure(figure));
  for (const other of [null, "93.5", [], { ...figure, value: "1,000" }, { ...figure, note: "x" }])
    assert.equal(isFigure(other), false);
});
