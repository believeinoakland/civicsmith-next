// A side of a contradiction that is an amount which the words cited for it were found not to have: each form of the page
// says whose word it is, and a sentence of fact can't rest on it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fixedWords } from "@civicsmith/slice-case-words";
import {
  CASE_FORMAT,
  type CarriedSide,
  type CaseDocument,
  caseEvidence,
  type DisclosedContradiction,
  readCaseDocument,
  writeCaseDocument,
  writeCompleteEdition,
} from "../contract.ts";
import { digest, everyForm, KEY } from "./support.ts";

const SAID = fixedWords(CASE_FORMAT)["contradiction.not_in_text"];
const at = { to: "leg", finding: "lease", leg: 0 } as const;
const entered: CarriedSide = { at, says: "$90,000", notInText: true };
const printed: CarriedSide = { at, says: "$9,000" };
/** A case whose one contradiction has these two sides. */
const stating = (...sides: readonly [CarriedSide, CarriedSide]): CaseDocument => {
  const [one] = everyForm().contradictions;
  const contradiction = { ...one, standing: "in_tension", sides } as DisclosedContradiction;
  return { ...everyForm(), contradictions: [contradiction] };
};
const times = (page: string): number => page.replace(/&#39;/g, "'").split(SAID).length - 1;

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("an amount not found in the words cited for it is told as what a member entered, on whichever side it stands", () => {
  for (const [doc, count] of [
    [stating(entered, printed), 1],
    [stating(printed, entered), 1],
    [stating(printed, printed), 0],
  ] as const) {
    const text = writeCaseDocument(doc);
    assert.equal(times(text), count);
    assert.equal(times(writeCompleteEdition(doc, digest("the signed text"), [KEY], null)), count);
    const read = readCaseDocument(text);
    assert.deepEqual(read.ok && read.value, doc);
  }
});

test("a mark that says no more than that it isn't so is no form of a side", () => {
  const unmarked = { ...entered, notInText: false } as unknown as CarriedSide;
  const read = readCaseDocument(writeCaseDocument(stating(unmarked, printed)));
  assert.deepEqual(!read.ok && [read.code, read.at], ["case_malformed", "contradictions[0].sides[0].notInText"]);
});

// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
test("such an amount is held as a member's words, and the other side's as what the record shows", () => {
  const held = caseEvidence(stating(entered, printed)).of({ to: "contradiction", item: 0 }) ?? assert.fail("none");
  assert.ok(held.membersWords?.includes("$90,000") && !held.texts.includes("$90,000"));
  assert.ok(held.texts.includes("$9,000") && !held.membersWords?.includes("$9,000"));
});
