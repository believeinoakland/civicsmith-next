// Which word a claim, the title, or the team's words on what the case discloses are refused for, and what is done about it:
// none of these cites anything itself, so none is told to cite. And a side whose figure beneath wasn't found.
import assert from "node:assert/strict";
import test from "node:test";
import { at, beside, checked, copy, evidence, fault, standing } from "./a-draft.ts";

const refusedFor = (check: string, more: object) => {
  const of = { told: "readers", unmade: false, name: null, about: null, said: "$4 million", ...more };
  const { keys, view } = at({
    standing: standing("owner"),
    check: beside(checked({ ready: false, faults: [fault(check, of)] })),
  });
  const word = "screen.case.word-nowhere";
  return [keys.filter((key) => key.startsWith(word)), JSON.stringify(view).includes("$4 million")];
};

// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
test("each is told with its word, and where that is changed", () => {
  const told = (of: string) => [[`screen.case.word-nowhere-${of}`], true];
  assert.deepEqual(refusedFor("claim_not_shown", { finding: "one" }), told("claim"));
  assert.deepEqual(refusedFor("words_not_shown", {}), told("title"));
  assert.deepEqual(refusedFor("words_not_shown", { contradiction: 0 }), told("disclosed"));
  assert.deepEqual(refusedFor("words_not_shown", { calculation: "CALC-1" }), told("disclosed"));
});

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("an amount over a figure that wasn't found is said to rest on what a member entered, to an owner and on the copy", () => {
  const KEY = "screen.published.side-amount-entered-beneath";
  const count = (keys: readonly string[]): number => keys.filter((key) => key === KEY).length;
  const want = { want: "conflict_acknowledged", finding: "INQ-1", stated: "in_tension", shown: "x", told: "owners" };
  const side = (words: string, more: object = {}) => ({ words, document: null, readInPart: false, ...more });
  const entered = { beneathNotInText: true };
  const owner = at({
    standing: standing("owner"),
    check: beside(checked({ wants: [{ ...want, conflict: "CTD-1", unseen: false }] }), [
      { candidate: "CTD-1", a: side("£90,000", entered), b: side("£9,000"), removed: [] },
    ]),
  });
  assert.equal(count(owner.keys), 1);
  const told = { findings: ["one"], standing: "in_tension", acknowledged: null, publisherSays: null };
  const contradictions = [{ ...told, sides: [{ says: "£9,000" }, { says: "£90,000", ...entered }] }];
  const joined = at({ copy: copy({ copy: { evidence: { facts: evidence({ contradictions }), undrawn: [] } } }) });
  assert.equal(count(joined.keys), 1);
});
