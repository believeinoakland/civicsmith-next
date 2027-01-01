// What a calculation's page says of a figure typed into it that the words cited for it weren't found to give, at an input
// and at a spreadsheet's tie, and of the result that rests on one. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { Calculation, TypedInText, Workbook } from "@civicsmith/substrate-analysis";
import type { Reading } from "@civicsmith/ui-shell";
import { calculation } from "../src/calculation.ts";
import type { Names } from "../src/parts.ts";
import { shown } from "./shown.ts";

const read = <T>(value: T): Reading<T> => ({ is: "read", value });
const AT = "2026-10-05T10:00:00.000Z" as Calculation["at"];
const BY = "ana" as Calculation["by"];
const ID = "CALC-1" as Calculation["id"];
const NAMES: Names = { entity: () => null, document: () => "unseen", event: () => "unseen" };
const FIGURE = { value: "90000", sign: "+", precision: "exact" } as const;
const CITES = { document: "INFO-1", extent: { kind: "document", ref: "document" } } as Extract<
  Workbook["bindings"][number]["source"],
  { readonly figure: unknown }
>["cites"];
const NATURAL: Calculation["terms"]["figures"] = {
  ...{ resolution: { by: "natural" }, combining: null, states: null, named: [] },
};
const GRADE: Calculation["grade"] = {
  ...{ grade: { scale: "capture", letter: "C" }, parties: null, inputs: [], method: "bio-calc/2" },
};
const given = (more: Partial<Calculation>): Calculation => ({
  ...{ id: ID, engine: "recipe", kind: "total", question: "How many permits?", recipe: null, workbook: null },
  terms: { counts: "permits", population: null, definition: null, measuresOn: null, figures: NATURAL },
  period: { value: "2025", precision: "edtf", zone: "Europe/London" },
  inputs: [{ name: "n", ref: { figure: FIGURE, cites: CITES }, fingerprint: null }],
  ...{ threshold: null, method: "bio-calc/2", methodNote: null, evidenceOf: [], resultKey: null },
  results: {
    ...{ value: { figure: FIGURE }, denominator: null, transfersBetweenFunds: false, figures: null, trace: [] },
    apart: { undetermined: 0, outOfView: 0, withdrawn: 0 },
  },
  ...{ computedAt: AT, target: null, grade: GRADE, passagesUndetermined: [], status: "agrees", accepted: null },
  ...{ focus: null, by: BY, at: AT },
  ...more,
});
const TIED: Workbook["bindings"][number] = {
  ...{ id: "CALC-1-B1", sheet: "Model", range: "A1", source: { figure: FIGURE, cites: CITES } },
  ...{ passagesUndetermined: [], by: BY, at: AT, withdrawn: null },
};
const book = (tie: Partial<Workbook["bindings"][number]>): Workbook => ({
  ...{ calculation: ID, capture: "b".repeat(64) as Workbook["capture"], bindings: [{ ...TIED, ...tie }] },
  comparisons: [{ binding: TIED.id, agree: 1, differ: 0, differing: [] }],
  ...{ recomputes: [], atAcceptance: null, lint: [], methodNotes: [], checks: [], results: null, grade: GRADE },
});

const SAID = [
  "screen.calculation.figure-not-found",
  "screen.money.year-not-found",
  "screen.calculation.not-found-help",
  "screen.calculation.figure-untold",
  "screen.money.year-untold",
  "screen.calculation.counts-unfound",
] as const;
const page = (is: Calculation, workbook?: Workbook) => {
  const readings = {
    read: read({ given: is, names: NAMES }),
    ...(workbook !== undefined && { workbook: read({ given: workbook, names: NAMES }) }),
  };
  const { says } = shown(calculation, ID, readings);
  return SAID.map(says);
};

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:8ghvb1 — Undetermined is a first-class answer
test("a figure typed in that wasn't found, or can't be told, is said to be so where it went in, with how to go on, and a result that rests on one once", () => {
  const at = (inText?: TypedInText, countsUnfound?: true) =>
    page(
      given({
        ...(inText !== undefined && { inText: { n: inText } }),
        ...(countsUnfound !== undefined && { countsUnfound }),
      }),
    );
  // In the order of `SAID`, by `typedDoubts` beneath the input's row, and the note under the result.
  assert.deepEqual(at({ amount: false, period: false }, true), [1, 1, 1, 0, 0, 1]);
  assert.deepEqual(at({ amount: true, period: false }, true), [0, 1, 1, 0, 0, 1]);
  assert.deepEqual(at({ amount: false }, true), [1, 0, 1, 0, 0, 1]);
  assert.deepEqual(at({ amount: null, period: null }), [0, 0, 0, 1, 1, 0]);
  assert.deepEqual(at({ amount: true }), [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(at(), [0, 0, 0, 0, 0, 0]);
});

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("the same is said at a spreadsheet's tie while it stands, and under the result", () => {
  const sheet = (tie: Partial<Workbook["bindings"][number]>, countsUnfound?: true) =>
    page(
      given({
        ...{ engine: "workbook", kind: null, inputs: [], workbook: "b".repeat(64) as Calculation["workbook"] },
        ...(countsUnfound !== undefined && { countsUnfound }),
      }),
      book(tie),
    );
  assert.deepEqual(sheet({ inText: { amount: false } }, true), [1, 0, 1, 0, 0, 1]);
  assert.deepEqual(sheet({ inText: { amount: null } }), [0, 0, 0, 1, 0, 0]);
  assert.deepEqual(sheet({ inText: { amount: true } }), [0, 0, 0, 0, 0, 0]);
  // One undone rests under nothing, whatever was found of it.
  const withdrawn = { by: BY, at: AT, reason: "The wrong passage." };
  assert.deepEqual(sheet({ inText: { amount: false }, withdrawn }), [0, 0, 0, 0, 0, 0]);
});
