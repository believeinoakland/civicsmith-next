// A figure behind a calculation whose amount, or whose year or day, wasn't found in the words cited for it: the signed text
// says beneath it that it is what a member entered, and nothing of any other.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Id } from "@civicsmith/kernel-grammar";
import type { FigureTold, InputFigures } from "@civicsmith/slice-case-facts";
import { fixedWords } from "@civicsmith/slice-case-words";
import { CASE_FORMAT, readCaseDocument, writeCaseDocument } from "../contract.ts";
import { calculation, caseOf } from "./support.ts";

const words = fixedWords(CASE_FORMAT);
const [AMOUNT, PERIOD] = [words["label.figure_amount_entered"], words["label.figure_period_entered"]];
const figure = (over: Partial<FigureTold> = {}): FigureTold => ({
  of: { fact: "MNY-2026-0001-fair" as Id<"MNY"> },
  period: { start: "2031-07-01", end: "2032-06-30" },
  standing: "undetermined",
  ...over,
});
const stating = (one: FigureTold, left: FigureTold = figure()) => {
  const figures: InputFigures = {
    ...{ input: "rents", count: 1, standings: { undetermined: 1 }, span: null, unplaced: 1, chosen: null },
    ...{ listed: [one], leftOut: { count: 1, listed: [{ ...left, why: "counted_once" }] } },
  };
  return caseOf({ calculations: [calculation({ figures: [figures] })] });
};
const said = (...of: Parameters<typeof stating>): readonly number[] => {
  const text = writeCaseDocument(stating(...of));
  return [AMOUNT, PERIOD].map((one) => text.split(one).length - 1);
};

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("beneath a figure not found in the words cited for it stands that a member entered it, counted or left out", () => {
  const plain = said(figure());
  const more = (...of: Parameters<typeof stating>) => said(...of).map((n, at) => n - (plain[at] ?? 0));
  const once = said(figure({ amountEntered: true }))[0] as number;
  assert.deepEqual(plain, [0, 0]);
  assert.ok(once > 0);
  assert.deepEqual(more(figure({ amountEntered: true })), [once, 0]);
  assert.deepEqual(more(figure({ periodEntered: true })), [0, once]);
  assert.deepEqual(more(figure(), figure({ amountEntered: true, periodEntered: true })), [once, once]);
});

// canon:pmnrez — An older case document is read in the form it was signed in
test("a case reads back with the marks and without them, and refuses one that is no money fact's", () => {
  for (const doc of [stating(figure()), stating(figure({ amountEntered: true }), figure({ periodEntered: true }))])
    assert.deepEqual(readCaseDocument(writeCaseDocument(doc)), { ok: true, value: doc });
  const read = readCaseDocument(writeCaseDocument(stating(figure({ of: { row: 3 }, periodEntered: true }))));
  assert.ok(!read.ok);
  assert.equal(read.code === "case_malformed" && read.at, "calculations[0].figures[0].listed[0].periodEntered");
});
