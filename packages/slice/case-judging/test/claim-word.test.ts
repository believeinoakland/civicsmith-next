// Which words a claim, the title, or what is said of a contradiction or a calculation is refused for: the first that
// nothing shows, and never one of which the owner is only told.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { checkCaseDocument, wordsToCheck } from "../contract.ts";
import { ANA, calculation, caseOf, finding, instant } from "./support.ts";

const refusedFor = (over: Partial<CaseDocument>): readonly unknown[] =>
  checkCaseDocument(caseOf(over)).flatMap(({ check, finding: key, contradiction, calculation: of, said }) =>
    check === "claim_not_shown" || check === "words_not_shown" ? [[check, key ?? contradiction ?? of, said]] : [],
  );
const claiming = (claim: string): Partial<CaseDocument> => ({ chain: [finding({ claim })] });

// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
test("a claim refused names the words that none of its evidence has", () => {
  assert.deepEqual(refusedFor(claiming("The Port paid $4 million")), [["claim_not_shown", "lease", "$4 million"]]);
  assert.deepEqual(refusedFor(claiming("The Board approved the lease on March 3, 2024, for $4,200")), []);
});

test("and not a count before them, of which its owner is told where it stands alone", () => {
  assert.deepEqual(wordsToCheck(caseOf(claiming("The Port paid in 17 parts"))), [
    { is: { claim: "lease" }, says: "17" },
  ]);
  const both = claiming("In 17 parts the Port paid $4 million");
  assert.deepEqual(refusedFor(both), [["claim_not_shown", "lease", "$4 million"]]);
  assert.deepEqual(wordsToCheck(caseOf(both)), []);
});

// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
test("so do the title and what is said of a contradiction and of a calculation", () => {
  assert.deepEqual(refusedFor({ title: "How the harbor lost $9 million" }), [["words_not_shown", null, "$9 million"]]);
  const contradictions: CaseDocument["contradictions"] = [
    {
      ...{ findings: ["lease"], standing: "not_shown", publisherSays: "The true rent was $9,999" },
      sides: [{ at: { to: "leg", finding: "lease", leg: 0 }, says: "Approved" }],
      acknowledged: { by: ANA, at: instant() },
    },
  ];
  assert.deepEqual(refusedFor({ contradictions }), [["words_not_shown", 0, "$9,999"]]);
  const one = calculation({ recomputed: "differs", disclosed: "It is off by $77,777" });
  assert.deepEqual(refusedFor({ calculations: [one] }), [["words_not_shown", one.calculation, "$77,777"]]);
});
