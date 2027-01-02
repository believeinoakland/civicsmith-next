// What is left of which sentence another replaces, and which stands beneath which, for whoever may see less than all that was read.

import assert from "node:assert/strict";
import test from "node:test";
import { type AnswerSentence, type RunResult, resultWithout, wentAlong } from "../contract.ts";
import { document, says, words } from "./support.ts";

const [NEW, OLD, NOTE, EARLIER] = [
  "The fee is now $101,000.",
  "The fee is $90,000.",
  "It is paid in June.",
  "The fee was discussed.",
] as const;
const AMENDMENT = document("DOC-amendment", NEW);
const CONTRACT = document("DOC-contract", `${OLD}\n\n${NOTE}`);
const LETTER = document("DOC-letter", EARLIER);
const of = (name: string, text: string): AnswerSentence => says("quote", text, words(name, text));
const RESULT: RunResult = {
  ...{ is: "answer", withheld: [], suggests: [], asksBack: null, offers: [], legal: false, determinations: [] },
  sentences: [of("DOC-amendment", NEW), of("DOC-contract", OLD), of("DOC-contract", NOTE), of("DOC-letter", EARLIER)],
  searched: {
    withheld: true,
    notes: [],
    with: [{ at: 0, needs: [1, 2] }],
    replaced: [{ at: 1, by: [0] }],
    first: [3],
  },
};
function left(result: RunResult, ...readable: readonly ReturnType<typeof document>[]) {
  const made = resultWithout(result, readable, [], "no_longer_seen");
  assert.ok(made.is === "answer");
  return { made, texts: made.sentences.map((one) => one.words), searched: made.searched };
}

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("an old line stands with the one that replaces it, and goes with it, as does what stood only beneath it", () => {
  const both = left(RESULT, AMENDMENT, CONTRACT);
  assert.deepEqual(both.texts, [NEW, OLD, NOTE]);
  assert.deepEqual(both.searched, {
    ...{ withheld: true, notes: [] },
    ...{ with: [{ at: 0, needs: [1, 2] }], replaced: [{ at: 1, by: [0] }] },
  });
  // Neither the old fee nor what was read with the new one passes for an answer, and nothing tells of either.
  const without = left(RESULT, CONTRACT, LETTER);
  assert.deepEqual(without.texts, [EARLIER]);
  assert.deepEqual(without.searched, { withheld: true, notes: [], first: [0] });
  assert.deepEqual(without.made.withheld, ["no_longer_seen"]);
  // What was left is cut once more.
  const once = left(both.made, CONTRACT);
  assert.deepEqual([once.texts, once.searched], [[], { withheld: true, notes: [] }]);
});

test("of several that may have replaced a line each has to be left, unless another entry for it is whole", () => {
  const gone = new Set([0]);
  const needed = [
    { at: 0, needs: [2] },
    { at: 1, needs: [2, 3] },
  ];
  const goes = (replaced: readonly { readonly at: number; readonly by: readonly number[] }[]) => [
    ...wentAlong(gone, { with: needed, replaced }),
  ];
  assert.deepEqual(goes([{ at: 2, by: [0, 1] }]), [0, 2]);
  assert.deepEqual(
    goes([
      { at: 2, by: [0] },
      { at: 2, by: [1] },
    ]),
    [0],
  );
  // It goes though another line needs it too.
  assert.deepEqual(goes([{ at: 2, by: [0] }]), [0, 2]);
  assert.deepEqual(goes([]), [0]);
});
