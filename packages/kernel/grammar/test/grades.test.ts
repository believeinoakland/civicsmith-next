// The one grade order: every reader of grades ranks by it, so a wrong place here would strengthen a finding silently.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Graded, type GradeLetter, gradeRank, weakerGrade } from "../contract.ts";

const graded = (letter: GradeLetter | null, scale = "connection"): Graded => ({ scale, letter });

// canon:nvqmnn — Each step of derivation can only weaken a grade
test("A outranks B, C and D in turn whatever the scale, and undetermined ranks below every letter", () => {
  assert.deepEqual([graded("A"), graded("B"), graded("C"), graded("D"), graded(null)].map(gradeRank), [4, 3, 2, 1, 0]);
  assert.equal(gradeRank(graded("D", "testimony")), gradeRank(graded("D", "capture")));
});

// canon:nvqmnn — Each step of derivation can only weaken a grade
test("the weaker of two grades is answered itself, from either side, and the first on a tie", () => {
  const strong = graded("A");
  const weak = graded("C", "capture");
  const unknown = graded(null);
  assert.equal(weakerGrade(strong, weak), weak);
  assert.equal(weakerGrade(weak, strong), weak);
  assert.equal(weakerGrade(weak, unknown), unknown);
  const other = graded("A");
  assert.equal(weakerGrade(strong, other), strong);
});

// canon:knbze0 — A hunch is never treated as an undetermined leg
test("a value that is not a grade throws and is never ranked", () => {
  for (const value of [null, undefined, "A", { letter: "A" }, { scale: "capture", letter: "E" }])
    assert.throws(() => gradeRank(value as unknown as Graded), TypeError);
  assert.throws(() => weakerGrade(graded("A"), null as unknown as Graded), TypeError);
});
