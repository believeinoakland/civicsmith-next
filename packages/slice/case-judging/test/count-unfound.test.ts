// A number under a hundred that stands in a calculation over a figure not found in the words cited for it, and in nothing
// else: a claim, a title and words on a contradiction may not state it, and what might be shown otherwise is told.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { CaseLeg } from "@civicsmith/slice-case-facts";
import { checkSentences, wordsToCheck } from "../contract.ts";
import {
  ANA,
  calculation,
  caseOf,
  contentLeg,
  DREDGING,
  facts,
  faultsOf,
  finding,
  input,
  instant,
  MINUTES,
  MINUTES_ID,
  target,
  workbook,
} from "./support.ts";

const plain = workbook();
const [RESULT] = plain.workbook.results;
/** A workbook whose one result is this, over a figure that wasn't found as entered or with no such mark. */
const counted = (value: string, isUnfound = true) => {
  assert.ok(RESULT !== undefined);
  const made = workbook({}, { results: [{ ...RESULT, value }] });
  return isUnfound ? { ...made, countsUnfound: true as const } : made;
};
const on = (calculation: string): CaseLeg => ({
  ...{ role: "supports", ground: null, facts: facts() },
  target: target({ kind: "calculation", calculation }),
});
const onBook = on(plain.calculation);
const quoting = (quoted: string) => contentLeg(MINUTES, MINUTES_ID, quoted);
/** A case of one finding with this claim, on the calculation and a passage. */
const claiming = (claim: string, { isUnfound = true, quoted = "Permits were given." } = {}): Partial<CaseDocument> => ({
  calculations: [counted("45", isUnfound)],
  chain: [finding({ claim, legs: [onBook, quoting(quoted)] })],
});
const refused = (over: Partial<CaseDocument>) => faultsOf(caseOf(over), "claim_not_shown");
const told = (over: Partial<CaseDocument>) => wordsToCheck(caseOf(over)).map(({ says }) => says);

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
test("a claim states no count that only a calculation over a figure not found has, however it says it", () => {
  for (const claim of ["45 permits were given", "About 45 permits were given", "More than 40 permits were given"]) {
    assert.deepEqual([refused(claiming(claim)), told(claiming(claim))], [[{ finding: "lease" }], []], claim);
    // Of one whose figures were found the result shows it.
    assert.deepEqual(refused(claiming(claim, { isUnfound: false })), [], claim);
  }
  // A passage that has it is the way out, and so is one from which it may be worked out, of which the owner is told.
  const shown = claiming("45 permits were given", { quoted: "The clerk gave 45 permits." });
  assert.deepEqual([refused(shown), told(shown)], [[], []]);
  const summed = claiming("45 permits were given", { quoted: "The clerk gave 20 permits in May and 25 in June." });
  assert.deepEqual([refused(summed), told(summed)], [[], ["45"]]);
  // A count that doesn't stand there is told as ever, and a rule's number is no count.
  for (const [claim, says] of [
    ["17 permits were given", "17"],
    ["Permits were given under section 45", "45"],
  ] as const)
    assert.deepEqual([refused(claiming(claim)), told(claiming(claim))], [[], [says]], claim);
});

test("nor one that such a calculation beneath another finding has, nor does a figure that it was given", () => {
  const under = finding({
    ...{ key: "dredging", inquiry: DREDGING, claim: "Permits were given", question: "How many permits were given?" },
    legs: [onBook, quoting("Permits were given.")],
  });
  const onIt: CaseLeg = {
    ...{ role: "supports", ground: null },
    facts: facts({ own: { capture: [], connection: [{ kind: "edge", letter: "B" }] } }),
    target: target({ kind: "inquiry", inquiry: DREDGING }),
  };
  const above = finding({ claim: "45 permits were given", legs: [onIt, quoting("Permits were given.")] });
  const beneath: Partial<CaseDocument> = { calculations: [counted("45")], chain: [above, under] };
  assert.deepEqual(refused(beneath), [{ finding: "lease" }]);

  const RATE = input({ name: "rate", is: "figure" });
  assert.ok(RATE.is === "figure" && RATE.carried === true);
  const figure = { value: "45", sign: "+", precision: "exact" } as const;
  const by = { ...calculation({ inputs: [input(), { ...RATE, figure }] }), countsUnfound: true as const };
  const legs = [on(by.calculation), quoting("Permits were given.")];
  const given = finding({ claim: "45 permits were given", legs });
  assert.deepEqual(refused({ calculations: [by], chain: [given] }), [{ finding: "lease" }]);
});

// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
test("the title and what the publisher says of a contradiction are held to the same", () => {
  const made = claiming("Permits were given");
  const check = (over: Partial<CaseDocument>) => faultsOf(caseOf({ ...made, ...over }), "words_not_shown");
  assert.deepEqual(check({ title: "How 45 permits were given" }), [{}]);
  assert.deepEqual(check({ title: "How 17 permits were given" }), []);
  const disclosed = (publisherSays: string): Partial<CaseDocument> => ({
    contradictions: [
      {
        ...{ findings: ["lease"], standing: "not_shown", publisherSays },
        sides: [{ at: { to: "leg", finding: "lease", leg: 1 }, says: "Permits were given." }],
        acknowledged: { by: ANA, at: instant() },
      },
    ],
  });
  assert.deepEqual(check(disclosed("We go by the 45 permits")), [{ contradiction: 0 }]);
  assert.deepEqual(check(disclosed("We go by the 17 permits")), []);
});

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("a count written out in words is held to the same, in a claim, a title and a sentence of fact", () => {
  const plainly = "Permits were given.";
  for (const claim of ["Forty-five permits were given", "More than forty permits were given"]) {
    assert.deepEqual(refused(claiming(claim)), [{ finding: "lease" }], claim);
    // Nobody asks for one that no such calculation has, and a passage that writes it either way shows it.
    assert.deepEqual(
      [refused(claiming(claim, { isUnfound: false })), told(claiming(claim, { isUnfound: false }))],
      [[], []],
    );
    assert.deepEqual(refused(claiming(claim, { quoted: "The clerk gave 45 permits." })), [], claim);
  }
  for (const claim of ["Seventeen permits were given", "Permits were given for a forty-five-day season"])
    assert.deepEqual([refused(claiming(claim)), told(claiming(claim))], [[], []], claim);
  const made = claiming("Permits were given");
  assert.deepEqual(faultsOf(caseOf({ ...made, title: "How forty-five permits were given" }), "words_not_shown"), [{}]);

  const unfound = [String(45)];
  const evidence = {
    of: () => ({ texts: [plainly], claim: null, role: null, unfound }),
    names: [],
  };
  const said = (text: string) =>
    checkSentences([{ text, cites: [{ to: "finding", finding: "lease" }], as: "fact" }], evidence).map(
      ({ code, said: word }) => [code, word],
    );
  assert.deepEqual(said("Forty-five permits were given."), [["sentence_fact_not_cited", "Forty-five"]]);
  assert.deepEqual(said("Two permits were given."), []);
});

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("a number in a name that the case lists counts nothing, and beside it the same number is a count", () => {
  const cites = [{ to: "finding", finding: "lease" }] as const;
  const evidence = {
    of: () => ({ texts: ["Permits were given."], claim: null, role: null, unfound: [String(3)] }),
    names: ["Three Rivers Port District"],
  };
  const said = (text: string) =>
    checkSentences([{ text, cites, as: "fact" }], evidence).map(({ code, said: word }) => [code, word]);
  for (const text of ["Three Rivers gave permits.", "Permits were given by the Three Rivers Port District."])
    assert.deepEqual(said(text), [], text);
  assert.deepEqual(said("Three Rivers gave three permits."), [["sentence_fact_not_cited", "three"]]);
  assert.deepEqual(said("Three permits were given."), [["sentence_fact_not_cited", "Three"]]);
});
