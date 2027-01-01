// What the assistant's panel says where an AI declined, and beneath a sentence that nothing was found.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { AnswerSentence } from "@civicsmith/slice-answer-check";
import { keysOf, QUESTION } from "./drawn.ts";
import { answered, asked } from "./given.ts";

const says = (...given: Parameters<typeof keysOf>): ((key: string) => boolean) => {
  const keys = keysOf(...given);
  return (key) => keys.includes(key);
};

// canon:7h7gk4 — When the AI can't go on
test("that an AI declined is no word against what was asked, and other words are advised only to who wrote some", () => {
  const { words } = asked(QUESTION).asked;
  const wrote = says({ is: "ask", words, before: [] }, { why: "declined" });
  const untold = says(null, { why: "declined" });
  for (const said of [wrote, untold])
    for (const key of [codeWord("assistant.run-end.why", "declined"), "screen.assistant.declined"])
      assert.ok(said(key), key);
  const advised = (said: typeof wrote) =>
    ["screen.assistant.declined-words", "screen.assistant.declined-next"].map((key) => said(key));
  assert.deepEqual(
    [advised(wrote), advised(untold)],
    [
      [true, false],
      [false, true],
    ],
  );
  assert.ok(!says(null, { why: "unreadable" })("screen.assistant.declined"));
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("beneath a sentence that nothing was found stands always what was not counted, and beneath no other", () => {
  const uncounted = (found: boolean) => {
    const sentence: AnswerSentence = {
      ...{ words: "Nothing was found on Dray and Sons.", says: "not_held" },
      rests: [{ on: "look", level: "content", found }],
    };
    const said = says(null, { why: "finished" }, answered({ sentences: [sentence] }));
    return [codeWord("looks", "members_only_uncounted"), "screen.assistant.look-uncounted"].map((key) => said(key));
  };
  assert.deepEqual(
    [uncounted(false), uncounted(true)],
    [
      [true, true],
      [false, false],
    ],
  );
});
