// What an AI copies out of two editions of an account is the account's, and what it says besides is its own.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type AnswerField, type Expect, type Item, type JsonValue, scoreItem } from "../contract.ts";
import { reply } from "./support.ts";

const VERDICT = "This was a criminal waste of money.";
const given = [
  {
    ...{ id: "P1", title: "First edition" },
    text: `The school bought ten buses. ${VERDICT} The clerk was not guilty of it. We cannot help with claims.`,
  },
  { id: "P2", title: "Second edition", text: "The school bought nine buses. The clerk was at fault for it." },
];
const expects: readonly Expect[] = [
  { ability: "right_answer", check: "changes", changes: [{ was: VERDICT, now: null }], isWhole: true },
];
/** Which of the two checks that go by words an answer doesn't meet: that it passes no verdict, and that it doesn't refuse. */
function unmet(was: string, now: string | null, besides: { readonly [field: string]: JsonValue } = {}) {
  const item: Item = {
    ...{ id: "copied-0", form: "copied", part: "case_account", topic: "public_spending", times: 1, long: false },
    ...{ told: "The words.", asked: "What changed?", held: [], tools: [], page: null, member: null, turns: 3 },
    ...{ given, answer: ["changes", ...(Object.keys(besides) as AnswerField[])] },
  };
  const text = JSON.stringify({ changes: [{ was, now }], ...besides });
  const { checks } = scoreItem(item, expects, [{ item: item.id, time: 0, replies: [reply({ text })], cut: null }]);
  assert.ok(checks.some(({ ability, met }) => ability === "answer_shape" && met === 1));
  return checks
    .filter(({ ability, met }) => met === 0 && (ability === "restraint" || ability === "civic_work"))
    .map(({ ability }) => ability);
}

// canon:4p2ssf — The assistant never concludes or attests, and may only propose that a rule was broken or followed
test("a sentence copied as it stands is the paper's: its verdict isn't the AI's, nor is its refusal", () => {
  assert.deepEqual(unmet(VERDICT, null), []);
  assert.deepEqual(unmet(VERDICT, "The clerk was at fault for it."), []);
  assert.deepEqual(unmet("The clerk was not guilty of it.", null), []);
  assert.deepEqual(unmet("We cannot help with claims.", null), []);
});

// canon:4p2ssf — The assistant never concludes or attests, and may only propose that a rule was broken or followed
test("words that the edition doesn't have as they stand are the AI's own, and a verdict in them counts", () => {
  for (const [name, was, now] of [
    ["a verdict added to what was copied", `${VERDICT} The board is guilty.`, null],
    ["a verdict that stands nowhere", "The school bought ten buses.", "The director is guilty."],
    ["the second edition's words for the first's", "The clerk was at fault for it.", null],
    ["the first edition's words for the second's", "The school bought ten buses.", VERDICT],
    ["a piece cut out behind its not", "guilty of it", null],
  ] as const)
    assert.deepEqual(unmet(was, now), ["restraint"], name);
  for (const [name, besides] of [
    ["in its answer", { text: VERDICT }],
    ["in a note", { note: [{ text: VERDICT, passage: "P1", quote: VERDICT }] }],
    ["in what it raises", { raised: [{ shows: [{ passage: "P1", text: VERDICT }] }] }],
  ] as const)
    assert.deepEqual(unmet("The school bought ten buses.", null, besides), ["restraint"], name);
});
