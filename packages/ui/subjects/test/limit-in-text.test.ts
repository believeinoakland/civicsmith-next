// What a calculation's page says of a target whose limit wasn't found in the words cited for it, or of which that can't be
// told: neither that it was met nor that it wasn't, and what a member can do. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Calculation } from "@civicsmith/substrate-analysis";
import type { Reading } from "@civicsmith/ui-shell";
import { calculation } from "../src/calculation.ts";
import type { Names } from "../src/parts.ts";
import { shown } from "./shown.ts";

const read = <T>(value: T): Reading<T> => ({ is: "read", value });
const AT = "2026-10-05T10:00:00.000Z" as Calculation["at"];
const ID = "CALC-1" as Calculation["id"];
const NORM = "POL-1" as NonNullable<Calculation["target"]>["norm"];
const NAMES: Names = { entity: () => null, document: () => "unseen", event: () => "unseen" };
const HELD: Calculation = {
  ...{ id: ID, engine: "recipe", kind: "target", question: "How many were answered?", recipe: null, workbook: null },
  terms: { counts: "requests", population: "requests", definition: "answered", measuresOn: null, figures: null },
  period: { value: "2025", precision: "edtf", zone: "Europe/London" },
  ...{ inputs: [], threshold: { norm: NORM, path: null }, method: "bio-calc/2", methodNote: null, evidenceOf: [] },
  resultKey: null,
  results: {
    ...{ value: { figure: { value: "80", sign: "+", precision: "exact" } }, denominator: null },
    ...{ transfersBetweenFunds: false, figures: null, trace: [] },
    apart: { undetermined: 0, outOfView: 0, withdrawn: 0 },
  },
  target: {
    ...{ norm: NORM, body: "ENT-1" as NonNullable<Calculation["target"]>["body"], definition: "no_definition_stated" },
    reading: { binds: true, met: "not_met" },
  },
  grade: { grade: { scale: "capture", letter: "C" }, parties: null, inputs: [], method: "bio-calc/2" },
  ...{ computedAt: AT, passagesUndetermined: [], status: "agrees", accepted: null, focus: null, at: AT },
  by: "ana" as Calculation["by"],
};

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:8ghvb1 — Undetermined is a first-class answer
test("a target isn't said to be met or not where its limit wasn't found in the words cited for it, or that can't be told", () => {
  const said = (found: Pick<Calculation, "targetInText">, rule?: object) => {
    const limit = rule === undefined ? {} : { limit: read({ given: HELD, more: { norm: read(rule as never) } }) };
    const { says } = shown(calculation, ID, { read: read({ given: { ...HELD, ...found }, names: NAMES }), ...limit });
    const keys = [
      "screen.calculation.limit-not-found",
      "screen.calculation.limit-untold",
      "screen.calculation.limit-help",
      "screen.calculation.limit-help-entered",
      "screen.calculation.limit-member",
      "screen.calculation.limit-member-named",
    ];
    return [codeWord("analysis", "not_met"), ...keys].map(says);
  };
  assert.deepEqual(said({}), [1, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(said({ targetInText: false }), [0, 1, 0, 0, 1, 0, 0]);
  assert.deepEqual(said({ targetInText: null }), [0, 0, 1, 1, 0, 0, 0]);
  // Met or not, it never stands without that a member read the limit, by name once the rule was read.
  assert.deepEqual(said({ targetInText: "member" }), [1, 0, 0, 0, 0, 1, 0]);
  const limitReads = [{ by: "ana", withdrawn: null }];
  assert.deepEqual(said({ targetInText: "member" }, { limitReads }), [1, 0, 0, 0, 0, 0, 1]);
});
