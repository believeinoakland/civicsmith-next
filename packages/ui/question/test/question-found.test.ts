// That a question of the team's is found to be cited by its words, and the one whose page it is isn't offered to itself. It
// needs no browser. No act is pressed here.
import assert from "node:assert/strict";
import test from "node:test";
import { drawn, read, yes } from "./given.ts";

// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
test("the team's other questions are offered to be cited by their words, as the lane of questions answers them", () => {
  const hit = (record: string, words: string) => ({
    key: record,
    found: { record, type: "inquiry", shown: [{ part: "words", value: words }] },
  });
  const hits = [hit("INQ-1", "Is it so, as asked here?"), hit("INQ-2", "Was the fee past the limit?")];
  const lane = { lane: "question_reading", searched: true, of: "records", looked: "whole", next: null, hits };
  const { text, says } = drawn({
    readings: { ...read(), found: yes({ documents: [], lanes: [lane] }) },
    memory: { citing: { words: "fee", picked: null } },
  });
  assert.ok(text.includes("Was the fee past the limit?") && says("screen.question.a-question"));
  assert.ok(!text.includes("Is it so, as asked here?"));
});
