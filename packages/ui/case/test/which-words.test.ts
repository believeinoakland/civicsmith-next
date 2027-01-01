// Which word a case is refused for, where its owner reads what it still needs; and a piece said to be open that doesn't
// stand in the rule, told where it is written.
import assert from "node:assert/strict";
import test from "node:test";
import { notInRule } from "../src/case-open.ts";
import { at, beside, CHOSEN, checked, copy, determined, draft, evidence, fault, part, standing } from "./a-draft.ts";
import { yes } from "./drawn.ts";

const text = ({ view }: ReturnType<typeof at>): string => JSON.stringify(view);
const RULE = "The clerk shall answer without delay.";
const open = (...words: readonly string[]) =>
  part([{ key: "a", rule: CHOSEN, open: { words, says: [], unsettledOn: null } }]);
const [WRONG, UNTOLD] = ["screen.case.open-not-in-rule", "screen.case.open-not-told"];
const page = (rules: object, words: string | null, more: object = {}) => {
  const facts = evidence({ determinations: determined({ none: "no_list", rows: [], words }) });
  return at({
    ...{ standing: standing("owner"), draft: yes(draft({ rules })) },
    ...{ copy: copy({ copy: { evidence: { facts, undrawn: [] } } }), ...more },
  });
};

// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
test("an owner is told which word nothing cited has, of a sentence and of an outcome, and what to do", () => {
  const of = (more: object) => ({ told: "readers", unmade: false, name: null, about: null, ...more });
  const shown = (more: object) => {
    const faults = [fault("sentence_fact_not_cited", of(more))];
    return page(open(), null, { check: beside(checked({ ready: false, faults })) });
  };
  const outcome = shown({ outcome: 0, said: "Harbour Office" });
  assert.ok(outcome.says("screen.case.word-nowhere-outcome") && outcome.says("screen.case.outcome-mend"));
  assert.ok(text(outcome).includes("Harbour Office"));
  const sentence = shown({ part: "account", sentence: 0, said: "$9,999" });
  assert.ok(sentence.says("screen.case.word-nowhere") && text(sentence).includes("$9,999"));
  // A copy's list names none of an outcome.
  assert.ok(!shown({ outcome: 0 }).keys.some((key) => key.startsWith("screen.case.word-nowhere")));
});

// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
test("a piece that the rule doesn't have is told beside the rule by its words, and never where the rule's aren't whole", () => {
  const wrong = page(open("without delay", "promptly"), RULE);
  assert.ok(wrong.says(WRONG) && text(wrong).includes("promptly") && !wrong.says(UNTOLD));
  const right = page(open("without  Delay"), RULE);
  assert.ok(!right.says(WRONG) && !right.says(UNTOLD));
  for (const cut of [null, "[not shown: this document may list private persons]", "The clerk ▮▮▮ shall answer."]) {
    const untold = page(open("promptly"), cut);
    assert.ok(untold.says(UNTOLD) && !untold.says(WRONG), String(cut));
  }
  const said = { key: WRONG, values: { words: "promptly" } };
  assert.deepEqual(notInRule(["shall answer", "promptly"], RULE), said, "what is typed is held so as it is saved");
  assert.equal(notInRule(["promptly"], null), null);
});

// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
test("the check's own list gives each such piece once, with the rule", () => {
  const of = { determination: 0, rule: 0, question: null, material: null, at: null, words: "promptly" };
  const one = { told: "members", unmade: false, name: null, about: CHOSEN, of };
  const faults = [fault("rule_words_differ", one)];
  const shown = page(open("promptly"), null, { check: beside(checked({ ready: false, faults })) });
  assert.equal(shown.keys.filter((key) => key === WRONG).length, 1);
});
