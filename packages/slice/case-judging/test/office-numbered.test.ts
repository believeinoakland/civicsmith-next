// The office in Civicsmith's statement of a rule: by the numbers that the case itself gives of it, or by its name alone,
// as a case could be signed before; and by no other number.
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkStated } from "../contract.ts";
import { ACT, partsOf, ruled, stated } from "./rules-support.ts";
import { namedOf } from "./support.ts";

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
// canon:pmnrez — An older case document is read in the form it was signed in
test("a statement that names the office by its published numbers, or by its name alone, is as stated, and by another number is not", () => {
  const numbers = [{ scheme: "port-ellery/office/number", value: "12-7" }];
  const faults = (office: string, given: typeof numbers) => {
    const named = { ...namedOf(ACT.office), office: { name: ACT.office, numbers: given } };
    const doc = ruled([stated({}, { ...ACT, office })], { act: { ...ACT, named, when: null, actedBy: [] } });
    return checkStated(doc, partsOf(doc)).map(({ check }) => check);
  };
  assert.deepEqual(faults(`${ACT.office} (number 12-7)`, numbers), []);
  assert.deepEqual(faults(ACT.office, numbers), []);
  assert.deepEqual(faults(`${ACT.office} (number 12-8)`, numbers), ["determination_overstated"]);
  // A number that the case doesn't give of its office is none that a reader could look up.
  assert.deepEqual(faults(`${ACT.office} (number 12-7)`, []), ["determination_overstated"]);
});
