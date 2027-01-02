// A line that the program cut out of a page, whose figure reads on into the next line as though that were its unit.
import assert from "node:assert/strict";
import test from "node:test";
import { checkAnswer, type RunResult, resultWithout } from "../contract.ts";
import { against, answerOf, document, says, words } from "./support.ts";

const ROW = "Repairs $500";
const QUOTE = says("quote", ROW, words("DOC-1", ROW));
const OVER_LINES = document("DOC-1", `${ROW}\nHours of the clerk`);
function whyOf(read: typeof OVER_LINES, isCutByProgram: boolean) {
  const checked = checkAnswer("answer", answerOf(QUOTE), against([read], { isCutByProgram }));
  return checked.ok ? checked.value.why : assert.fail(checked.code);
}

// canon:ej0xnp — The assistant answers only from what the team holds
test("such a line is its page's own words with something around it, and an AI's choice of the same words is part of a figure", () => {
  assert.deepEqual(whyOf(OVER_LINES, true), ["rests_on_nothing"]);
  assert.deepEqual(whyOf(OVER_LINES, false), ["quote_not_read"]);
  // A line that goes on with the amount is neither a heading nor a row, though an empty line stands between.
  for (const next of ["million for the roof", "Million for the roof", "hours of work"])
    assert.deepEqual(whyOf(document("DOC-1", `${ROW}\n\n${next}`), true), ["quote_not_read"], next);
  assert.deepEqual(whyOf(document("DOC-1", `${ROW}\nMillion Air $3,950`), true), ["rests_on_nothing"]);
  // Within one line nobody cut it there.
  assert.deepEqual(whyOf(document("DOC-1", `${ROW} Hours of the clerk`), true), ["quote_not_read"]);
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("it still stands for a member who may no longer see all that was read", () => {
  const result: RunResult = {
    ...{ is: "answer", withheld: [], suggests: [], asksBack: null, offers: [], legal: false, determinations: [] },
    ...{ sentences: [QUOTE], searched: { withheld: true, notes: [{ at: 0, why: "around" }] } },
  };
  const left = resultWithout(result, [OVER_LINES], [], "no_longer_seen");
  assert.ok(left.is === "answer");
  assert.deepEqual(left.sentences, [QUOTE]);
});
