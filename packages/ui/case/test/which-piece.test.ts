// A piece that doesn't stand in the rule, told in the check's list by where it is changed: among the open words of the
// draft, or beside what was done, on the page of the act.
import assert from "node:assert/strict";
import test from "node:test";
import { at, beside, CHOSEN, checked, draft, fault, part, standing } from "./a-draft.ts";
import { yes } from "./drawn.ts";

// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
test("a piece that the draft doesn't say is open is changed on the page of the act, and an open one in the draft", () => {
  const of = { determination: 0, rule: 0, question: null, material: null, at: null, words: "promptly" };
  const faults = [fault("rule_words_differ", { told: "members", unmade: false, name: null, about: CHOSEN, of })];
  const shown = (open: string) =>
    at({
      standing: standing("owner"),
      draft: yes(
        draft({ rules: part([{ key: "a", rule: CHOSEN, open: { words: [open], says: [], unsettledOn: null } }]) }),
      ),
      check: beside(checked({ ready: false, faults })),
    });
  const [OPEN, BESIDE] = ["screen.case.open-not-in-rule", "screen.case.piece-not-in-rule"];
  const open = shown("promptly");
  assert.ok(open.says(OPEN) && !open.says(BESIDE));
  const row = shown("without delay");
  assert.ok(row.says(BESIDE) && !row.says(OPEN));
});
