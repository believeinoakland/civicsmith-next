// The format's fixed words: each has its text, and the places in one can be filled.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fixedWords, gradingMethodText, sayIn } from "../contract.ts";

// canon:4qwpn4 — Case document
test("every fixed word has a text, whose places are filled once and never read again", () => {
  const words = fixedWords("civicsmith-case/1");
  for (const [key, text] of Object.entries(words)) {
    assert.ok(text.trim() !== "", key);
    assert.doesNotMatch(text.replace(/\{[a-z_0-9]+\}/g, ""), /[{}]/, key);
  }
  const lengths: number[] = [];
  const say = sayIn("civicsmith-case/1", (length) => lengths.push(length));
  const said = say("label.person", { name: "{basis}", basis: "$& the clerk" });
  assert.equal(said, "{basis}: $& the clerk");
  assert.deepEqual(lengths, [said.length]);
  assert.throws(() => say("label.person", { name: "Dana Ruiz" }), /label\.person is given nothing for basis/);
});

// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
test("the text of the grading method names its version", () => {
  assert.match(gradingMethodText("civicsmith-grading/1"), /civicsmith-grading\/1/);
});
