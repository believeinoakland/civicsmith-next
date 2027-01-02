// How each sentence of a letter begun from the record is stated at first.
import assert from "node:assert/strict";
import test from "node:test";
import { marksOf } from "../src/text-prepare.ts";

// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
test("a point that is still uncertain is stated as a question, and any other as fact", () => {
  const cites = [{ determination: "DETR-1" }];
  const point = (name: string, says: string) => ({ point: name, says, sentences: [says], cites, grade: null });
  const points = [point("act", "The award was made."), point("uncertain", "Did 12 boats leave?")];
  const marks = marksOf(points as never, "The award was made.\n\nDid 12 boats leave?");
  assert.deepEqual(
    marks.map(({ sentence, as }) => [sentence, as]),
    [
      ["The award was made.", "fact"],
      ["Did 12 boats leave?", "question"],
    ],
  );
});
