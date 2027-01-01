// A figure that a member typed into a calculation, held against the words cited for it: what the signed text says beside
// it, and that a result which counts one that wasn't found bears out no sentence of fact and no claim.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { CalculationInput } from "@civicsmith/slice-case-facts";
import { fixedWords } from "@civicsmith/slice-case-words";
import {
  CASE_FORMAT,
  type CaseDocument,
  caseEvidence,
  readCaseDocument,
  textsHeld,
  writeCaseDocument,
} from "../contract.ts";
import { calculation, caseOf, everyForm, input, workbook } from "./support.ts";

type Typed = Extract<CalculationInput, { readonly is: "figure"; readonly carried: true }>;
const words = fixedWords(CASE_FORMAT);
const RATE = input({ name: "rate", is: "figure" }) as Typed;
const given = (inText?: Typed["inText"], over: Partial<Typed> = {}): readonly CalculationInput[] => [
  input(),
  { ...RATE, ...over, ...(inText === undefined ? {} : { inText }) },
];
/** A case over a workbook, one of whose cells is tied to such a figure. */
const tied = (...of: Parameters<typeof given>) => caseOf({ calculations: [workbook({ inputs: given(...of) })] });
const BESIDE = [
  words["label.figure_amount_entered"],
  words["label.figure_amount_untold"],
  words["label.figure_period_entered"],
  words["label.figure_period_untold"],
];
const RESTS = words["label.calculation_counts_unfound"];

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:8ghvb1 — Undetermined is a first-class answer
test("a figure typed in is told as what a member entered, and beside it what wasn't found or can't be told", () => {
  // `RATE` of support.ts was read as "$93.50 a yard".
  const entered = words["label.input_as_read"].replace("{text}", () => "$93.50 a yard");
  for (const [inText, said] of [
    [undefined, [false, false, false, false]],
    [{ amount: true }, [false, false, false, false]],
    [{ amount: true, period: true }, [false, false, false, false]],
    [{ amount: false }, [true, false, false, false]],
    [{ amount: null }, [false, true, false, false]],
    [{ amount: true, period: false }, [false, false, true, false]],
    [{ amount: null, period: null }, [false, true, false, true]],
  ] as const) {
    const text = writeCaseDocument(tied(inText));
    assert.ok(text.includes(entered), JSON.stringify(inText));
    assert.deepEqual(
      BESIDE.map((one) => text.includes(one)),
      said,
      JSON.stringify(inText),
    );
  }
  // One whose printed words nobody gave is doubted all the same.
  const { asRead: _, ...figure } = RATE.figure;
  const text = writeCaseDocument(tied({ amount: false }, { figure }));
  assert.ok(!text.includes(entered) && text.includes(words["label.figure_amount_entered"]));
});

test("a calculation by a recipe or a workbook that counts one not found says that its result rests on it", () => {
  for (const one of [calculation(), workbook()]) {
    assert.ok(!writeCaseDocument(caseOf({ calculations: [one] })).includes(RESTS));
    const marked = caseOf({ calculations: [{ ...one, countsUnfound: true }] });
    assert.ok(writeCaseDocument(marked).includes(RESTS));
    assert.deepEqual(readCaseDocument(writeCaseDocument(marked)), { ok: true, value: marked });
  }
});

// canon:pmnrez — An older case document is read in the form it was signed in
test("a case reads back with what is said of a typed figure, and refuses a mark of another form", () => {
  const doc = tied({ amount: false, period: null });
  const text = writeCaseDocument(doc);
  assert.deepEqual(readCaseDocument(text), { ok: true, value: doc });
  const marked = writeCaseDocument(caseOf({ calculations: [workbook({ countsUnfound: true })] }));
  for (const [was, written, at] of [
    [text, text.replace('"amount":false', '"amount":"no"'), "calculations[0].inputs[1].inText.amount"],
    [marked, marked.replace('"countsUnfound":true', '"countsUnfound":false'), "calculations[0].countsUnfound"],
  ] as const) {
    assert.notEqual(written, was);
    const read = readCaseDocument(written);
    assert.ok(!read.ok);
    assert.equal(read.code === "case_malformed" && read.at, at);
  }
});

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
test("what such a calculation states stands among members' words, by itself, at a leg and beneath a finding, and shows no claim", () => {
  const { calculation: book, question } = workbook();
  const AMOUNT = "$9,300,000";
  const plain = everyForm();
  const marked: CaseDocument = {
    ...plain,
    calculations: plain.calculations.map((one) => (one.calculation === book ? { ...one, countsUnfound: true } : one)),
  };
  const resting = plain.chain.find(({ key }) => key === "lease") ?? assert.fail("no such finding");
  const leg = resting.legs.findIndex(({ target }) => target.kind === "calculation" && target.calculation === book);
  assert.ok(leg >= 0);
  const among = (doc: CaseDocument) => {
    const { of } = caseEvidence(doc);
    return (
      [
        { to: "calculation", calculation: book },
        { to: "leg", finding: "lease", leg },
        { to: "finding", finding: "lease" },
      ] as const
    ).map((cite) => {
      const { texts = [], membersWords = [] } = of(cite) ?? {};
      return [texts.includes(AMOUNT), membersWords.includes(AMOUNT)];
    });
  };
  assert.deepEqual(among(plain), [
    [true, false],
    [true, false],
    [true, false],
  ]);
  assert.deepEqual(among(marked), [
    [false, true],
    [false, true],
    [false, true],
  ]);
  assert.deepEqual(caseEvidence(marked).of({ to: "calculation", calculation: book })?.texts, []);

  // Nor does its question, in which the number could be written, leave a claim to be only told of.
  const claim = (doc: CaseDocument) => {
    const { texts, mayShow } =
      textsHeld(doc).find(({ is }) => typeof is === "object" && "claim" in is && is.claim === "lease") ??
      assert.fail("no such claim");
    return [texts.includes(AMOUNT), mayShow.includes(question)];
  };
  assert.deepEqual(
    [claim(plain), claim(marked)],
    [
      [true, true],
      [false, false],
    ],
  );
});
