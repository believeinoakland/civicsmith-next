// A money fact behind a calculation of which it can't be told whether the words cited for it have its amount, or its year
// or day, as where a machine read them: the signed text says so beneath it, and not that it wasn't found.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Id } from "@civicsmith/kernel-grammar";
import type { FigureTold } from "@civicsmith/slice-case-facts";
import { fixedWords } from "@civicsmith/slice-case-words";
import { CASE_FORMAT, readCaseDocument, writeCaseDocument } from "../contract.ts";
import { calculation, caseOf } from "./support.ts";

const words = fixedWords(CASE_FORMAT);
const stating = (marks: Partial<FigureTold>) => {
  const figure: FigureTold = {
    ...{ of: { fact: "MNY-2026-0001-fair" as Id<"MNY"> }, period: null, standing: "undetermined" },
    ...marks,
  };
  const figures = {
    ...{ input: "rents", count: 1, standings: { undetermined: 1 }, span: null, unplaced: 1, chosen: null },
    ...{ listed: [figure], leftOut: { count: 0, listed: [] } },
  };
  return caseOf({ calculations: [calculation({ figures: [figures] })] });
};
const said = (marks: Partial<FigureTold>): readonly boolean[] => {
  const text = writeCaseDocument(stating(marks));
  return [
    words["label.figure_amount_entered"],
    words["label.figure_amount_untold"],
    words["label.figure_period_entered"],
    words["label.figure_period_untold"],
  ].map((one) => text.includes(one));
};

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:8ghvb1 — Undetermined is a first-class answer
test("beneath a money fact stands what wasn't found and what can't be told, each of its own", () => {
  assert.deepEqual(said({}), [false, false, false, false]);
  assert.deepEqual(said({ amountEntered: null }), [false, true, false, false]);
  assert.deepEqual(said({ amountEntered: true, periodEntered: null }), [true, false, false, true]);
  assert.deepEqual(said({ amountEntered: null, periodEntered: true }), [false, true, true, false]);
});

// canon:pmnrez — An older case document is read in the form it was signed in
test("a case reads back with such a mark, and refuses one of a row that is no money fact", () => {
  const doc = stating({ amountEntered: null, periodEntered: null });
  assert.deepEqual(readCaseDocument(writeCaseDocument(doc)), { ok: true, value: doc });
  const read = readCaseDocument(writeCaseDocument(stating({ of: { row: 3 }, amountEntered: null })));
  assert.ok(!read.ok);
  assert.equal(read.code === "case_malformed" && read.at, "calculations[0].figures[0].listed[0].amountEntered");
});
