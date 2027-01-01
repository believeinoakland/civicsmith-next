// The words that a member carried with an act undone, held to all that the case gives of it: the day as the office's
// document writes it, in whatever form, and no other day, and no name that stands nowhere.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { WordsRead } from "@civicsmith/found-rule-questions";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { type CaseDocument, type CaseOutcome, caseEvidence } from "@civicsmith/slice-case-document";
import { checkAnswerWords, checkCaseDocument, checkStated } from "../contract.ts";
import { altered, partsOf, ruled, SHAS, STATED, textOf } from "./rules-support.ts";
import { digest, document, extent, inOrder, instant } from "./support.ts";

type Undone = Extract<CaseOutcome, { is: "undone" }>;
const NOTICE = digest("the notice that cancels");
const PAGES = ["Given this 7th day of April, 2026, by the Town Clerk.", "Contract 24-118 is canceled."];
const at = (page: number, words: string, text: WordsRead["text"] = "own"): WordsRead<Sha256Hex> => ({
  passage: { document: NOTICE, extent: extent({ kind: "pdf-page", ref: `page ${page + 1}`, page }) },
  words,
  text,
});
const SAYS = "The Town Clerk canceled contract 24-118 on 7 April 2026.";
const stating = (over: Partial<Undone> = {}): CaseDocument => {
  const doc = ruled([STATED]);
  const notice = document(NOTICE, "INFO-2026-0031-notice", { title: null, text: digest(textOf(PAGES)) });
  const undone: Undone = {
    is: "undone",
    on: "2026-04-07",
    says: SAYS,
    shownBy: [{ to: "material", material: NOTICE }],
    carriedBy: { level: "team" },
    carriedAt: instant("2026-04-20T10:00:00Z"),
    breach: { determination: 0, norm: 0 },
    shows: at(1, "Contract 24-118 is canceled."),
    dated: at(0, "this 7th day of April, 2026"),
    ...over,
  };
  return { ...doc, materials: inOrder([...doc.materials, notice]), outcomes: [undone] };
};
/** What is found of the one outcome, each by its name. */
const found = (over: Partial<Undone>): readonly string[] =>
  checkCaseDocument(stating(over)).flatMap(({ check, outcome }) => (outcome === 0 ? [check] : []));

// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
test("the words on an act undone may give its day, however its document writes that, and no other", () => {
  const doc = stating();
  assert.deepEqual(checkCaseDocument(doc), []);
  assert.deepEqual(checkStated(doc, partsOf(doc)), []);
  assert.deepEqual(checkAnswerWords(doc, partsOf(doc), NOTICE, textOf(PAGES)).faults, []);
  assert.deepEqual(found({ says: "The Town Clerk canceled contract 24-118 in April 2026." }), []);
  assert.deepEqual(found({ says: "The Town Clerk canceled contract 24-118 on 8 April 2026." }), [
    "sentence_fact_not_cited",
  ]);
});

// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
test("a name that the case gives nowhere is still refused, and so is a day that a machine alone read", () => {
  const named = "The Town Clerk canceled contract 24-118 on 7 April 2026, by a notice on the Harbour Office's page.";
  assert.deepEqual(found({ says: named }), ["sentence_fact_not_cited"]);
  const unchecked = found({ dated: at(0, "this 7th day of April, 2026", "machine") });
  assert.ok(unchecked.includes("outcome_unsupported") && unchecked.includes("sentence_fact_not_cited"));
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a document laid before a question holds the day that its own words give it, unless a machine alone read them", () => {
  assert.ok("by" in STATED);
  const { by } = STATED;
  const textsOf = (text: WordsRead["text"]): readonly string[] => {
    const dated = by.dated.map(({ document: of, read }) => ({ document: of, read: { ...read, text } }));
    const { of } = caseEvidence(ruled([altered({ by: { ...by, dated } })]));
    return of({ to: "material", material: SHAS.calendar })?.texts ?? assert.fail("no such document");
  };
  assert.equal(textsOf("own").includes("2026-04-01"), true);
  assert.equal(textsOf("machine").includes("2026-04-01"), false);
});
