// An amount that the words cited for it were found not to have, among the contradictions of a draft: said to be what a
// member entered to an owner, who acknowledges it, and to whoever reads the copy.
import assert from "node:assert/strict";
import test from "node:test";
import { at, beside, checked, copy, evidence, standing } from "./a-draft.ts";

const KEY = "screen.published.side-amount-entered";
const count = (keys: readonly string[]): number => keys.filter((key) => key === KEY).length;

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("whoever reads a contradiction of a draft is told which amount a member entered", () => {
  const want = { want: "conflict_acknowledged", finding: "INQ-1", stated: "in_tension", shown: "x", told: "owners" };
  const side = (words: string, more: object = {}) => ({ words, document: null, readInPart: false, ...more });
  const [entered, printed] = [side("£90,000", { notInText: true }), side("£9,000")];
  const owner = at({
    standing: standing("owner"),
    check: beside(checked({ wants: [{ ...want, conflict: "CTD-1", unseen: false }] }), [
      { candidate: "CTD-1", a: entered, b: printed, removed: [] },
    ]),
  });
  assert.equal(count(owner.keys), 1);

  const told = { findings: ["one"], standing: "in_tension", acknowledged: null, publisherSays: null };
  const contradictions = [{ ...told, sides: [{ says: "£9,000" }, { says: "£90,000", notInText: true }] }];
  const joined = at({ copy: copy({ copy: { evidence: { facts: evidence({ contradictions }), undrawn: [] } } }) });
  assert.equal(count(joined.keys), 1);
});
