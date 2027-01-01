// What is left of a sentence that several papers have in equal words, for whoever may no longer see them all.

import assert from "node:assert/strict";
import test from "node:test";
import { type AnswerSentence, type RunResult, resultWithout } from "../contract.ts";
import { document, says, words } from "./support.ts";

const HEADING = "Section 5. Fees";
const [OLDER, NEWER] = [
  document("DOC-older", "Section 5. Fees\n\nThe fee is $40."),
  // The same words with a line break between them are the same words.
  document("DOC-newer", "Section 5.\nFees\n\nThe fee is $50."),
];
const both: AnswerSentence = says("quote", HEADING, words("DOC-older", HEADING), words("DOC-newer", HEADING));
const fee = (name: string, text: string): AnswerSentence => says("quote", text, words(name, text));
const RESULT: RunResult = {
  ...{ is: "answer", withheld: [], suggests: [], asksBack: null, offers: [], legal: false, determinations: [] },
  sentences: [both, fee("DOC-older", "The fee is $40."), fee("DOC-newer", "The fee is $50.")],
  searched: { withheld: true, notes: [{ at: 2, why: "around" }] },
};

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("a sentence of several papers stands as long as one of them may be read, and names that one alone", () => {
  const left = resultWithout(RESULT, [NEWER], [], "no_longer_seen");
  assert.ok(left.is === "answer");
  assert.deepEqual(left.sentences, [
    says("quote", HEADING, words("DOC-newer", HEADING)),
    fee("DOC-newer", "The fee is $50."),
  ]);
  assert.deepEqual(left.searched, { withheld: true, notes: [{ at: 1, why: "around" }] });
  const older = resultWithout(RESULT, [OLDER], [], "no_longer_seen");
  assert.ok(older.is === "answer");
  assert.deepEqual(older.sentences, [
    says("quote", HEADING, words("DOC-older", HEADING)),
    fee("DOC-older", "The fee is $40."),
  ]);
  const none = resultWithout(RESULT, [], [], "no_longer_seen");
  assert.ok(none.is === "answer");
  assert.deepEqual(none.sentences, []);
});

test("a sentence keeps the place of what comes next to it, and has one word on why where that went with its paper", () => {
  const [sold, back] = ["The lot was sold.", "It was taken back."];
  const papers = ["DOC-older", "DOC-newer"].map((name) => document(name, `${sold} ${back}`));
  const letter = document("DOC-letter", "The sale is off.");
  const of = (text: string, ...names: readonly string[]): AnswerSentence =>
    says("quote", text, ...names.map((name) => words(name, text)));
  const result: RunResult = {
    ...RESULT,
    sentences: [
      of("The sale is off.", "DOC-letter"),
      of(sold, "DOC-older", "DOC-newer"),
      // It was named in the newer paper alone.
      of(back, "DOC-newer"),
    ],
    searched: { withheld: true, notes: [{ at: 1, why: "next_shown", next: 2 }] },
  };
  const notesFor = (...names: readonly string[]) => {
    const readable = [letter, ...papers].filter(({ own }) => names.some((name) => name === own?.document));
    const left = resultWithout(result, readable, [], "no_longer_seen");
    return left.is === "answer" ? left.searched?.notes : null;
  };
  assert.deepEqual(notesFor("DOC-letter", "DOC-newer"), [{ at: 1, why: "next_shown", next: 2 }]);
  // Without the letter both stand one place further up.
  assert.deepEqual(notesFor("DOC-newer"), [{ at: 0, why: "next_shown", next: 1 }]);
  assert.deepEqual(notesFor("DOC-letter", "DOC-older"), [{ at: 1, why: "around" }]);
  assert.deepEqual(notesFor("DOC-letter"), []);
});
