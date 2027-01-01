// An act that the office undid, held to what the case itself gives: the breach, one document of its own words, a day after
// the act, and that these words stand there and give that day.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { WordsRead } from "@civicsmith/found-rule-questions";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CaseDocument, CaseOutcome } from "@civicsmith/slice-case-document";
import { checkAnswerWords, checkCaseDocument, checkStated } from "../contract.ts";
import { altered, partsOf, read, ruled, STATED, textOf } from "./rules-support.ts";
import { digest, document, extent, inOrder, instant } from "./support.ts";

type Undone = Extract<CaseOutcome, { is: "undone" }>;
const LETTER = digest("the letter that cancels");
const PAGES = ["Letter of the Town Clerk, 7 April 2026", "Contract 24-118 is canceled, and nothing is paid by it."];
const at = (page: number, words: string, over: Partial<WordsRead<Sha256Hex>> = {}): WordsRead<Sha256Hex> => ({
  passage: { document: LETTER, extent: extent({ kind: "pdf-page", ref: `page ${page + 1}`, page }) },
  words,
  text: "own",
  ...over,
});
const UNDONE: Undone = {
  is: "undone",
  on: "2026-04-07",
  says: "Contract 24-118 was canceled",
  shownBy: [{ to: "material", material: LETTER }],
  carriedBy: { level: "team" },
  carriedAt: instant("2026-04-20T10:00:00Z"),
  breach: { determination: 0, norm: 0 },
  shows: at(1, "Contract 24-118 is canceled"),
  dated: at(0, "7 April 2026"),
};
const stating = (over: Partial<Undone> = {}, rules = [STATED], paper: Parameters<typeof document>[2] = {}) => {
  const doc = ruled(rules);
  const letter = document(LETTER, "INFO-2026-0031-letter", {
    title: "Letter of the Town Clerk",
    text: digest(textOf(PAGES)),
    ...paper,
  });
  return {
    ...doc,
    materials: inOrder([...doc.materials, letter]),
    outcomes: [{ ...UNDONE, ...over } as CaseOutcome],
  } satisfies CaseDocument;
};
const found = (doc: CaseDocument): readonly string[] => [
  ...checkCaseDocument(doc).map(({ check }) => check),
  ...checkStated(doc, partsOf(doc)).map(({ check }) => check),
  ...checkAnswerWords(doc, partsOf(doc), LETTER, textOf(PAGES)).faults.map(({ check }) => check),
];

// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
test("an act undone passes with its document, which stands in the case for that alone", () => {
  assert.deepEqual(found(stating()), []);
  assert.ok(found({ ...stating(), outcomes: [] }).includes("evidence_unreached"));
});

// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:8ghvb1 — Undetermined is a first-class answer
test("one whose breach, document, words or day the case doesn't bear out is unsupported", () => {
  const minutes = read("minutes", 0, "Minutes of the sitting of 10 February 2026");
  const FOLLOWED = { ...("worked" in STATED ? STATED.worked.states : {}), is: "followed" };
  for (const [over, rules] of [
    [{ shows: minutes }, [STATED]],
    [{ dated: minutes }, [STATED]],
    [{ shows: at(1, " ") }, [STATED]],
    [{ shows: at(1, "Contract 24-118 is canceled", { text: "machine" }) }, [STATED]],
    [{ dated: at(0, "7 April 2026", { text: "machine" }) }, [STATED]],
    [{ shownBy: [{ to: "finding", finding: "lease" }] }, [STATED]],
    // The day of the act itself doesn't tell which came first.
    [{ on: "2026-03-03" }, [STATED]],
    [{ breach: { determination: 0, norm: 1 } }, [STATED]],
    [{}, [altered({ by: { ...("by" in STATED ? STATED.by : {}), act: null } })]],
    [{}, [altered({ worked: { ...("worked" in STATED ? STATED.worked : {}), states: FOLLOWED } })]],
  ] as const) {
    const checks = checkCaseDocument(stating(over as Partial<Undone>, [...rules]));
    assert.ok(
      checks.some(({ check, outcome }) => check === "outcome_unsupported" && outcome === 0),
      JSON.stringify(over),
    );
  }
  const twice = stating();
  const both = checkCaseDocument({ ...twice, outcomes: [...twice.outcomes, ...twice.outcomes] });
  assert.ok(both.some(({ check, outcome }) => check === "outcome_unsupported" && outcome === 1));
  const unlisted = stating();
  const materials = unlisted.materials.filter(({ sha256 }) => sha256 !== LETTER);
  const without = checkCaseDocument({ ...unlisted, materials }).map(({ check }) => check);
  assert.ok(without.includes("outcome_unsupported") && without.includes("material_unlisted"));
});

// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
test("with the case's files, words that aren't in the document and a day they don't give are found, naming the document alone", () => {
  const words = (over: Partial<Undone>) => {
    const doc = stating(over);
    return checkAnswerWords(doc, partsOf(doc), LETTER, textOf(PAGES)).faults;
  };
  for (const over of [{ shows: at(1, "Contract 24-119 is canceled") }, { dated: at(0, "8 April 2026") }]) {
    const [fault, ...more] = words(over);
    assert.deepEqual([fault?.check, fault?.material, fault?.determination], ["answer_words_differ", LETTER, null]);
    assert.deepEqual(more, []);
  }
  const days = (over: Partial<Undone>, paper = {}) => {
    const doc = stating(over, [STATED], paper);
    return checkStated(doc, partsOf(doc)).map(({ check, material, determination }) => [check, material, determination]);
  };
  const wrong = [["determination_overstated", LETTER, null]];
  assert.deepEqual(days({ on: "2026-04-08" }), wrong);
  assert.deepEqual(days({ dated: at(1, "Contract 24-118 is canceled") }), wrong);
  assert.deepEqual(days({ dated: at(0, "7 April 2026, as of 1 April 2026") }), wrong);
  assert.deepEqual(days({}, { captureGrade: null }), wrong);
});
