// Where an owner is led from what keeps a rule out of a case: to the paper that stands in the way, to the rule, or to the
// act where something was removed or wasn't laid; and from an office that has another of its name.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { CaseNotice, RuleUnstated } from "@civicsmith/slice-case-check-forms";
import { at, beside, CHOSEN, checked, draft, RULES, standing } from "./a-draft.ts";
import { yes } from "./drawn.ts";

/** An id as its owner's type has it. */
const id = <T>(text: string): T => text as unknown as T;
const [ACT, PAPER, SEE, AT_PAPER] = [
  ...(["screen.case.rule-to-act", "INFO-77", "screen.case.rule-see-act", "screen.case.rule-at-paper"] as const),
];
const acting = () => {
  const given = {
    ...{ determination: "DETR-1", act: { event: null, office: "ENT-7" }, standing: { is: "live" } },
    ...{ supersedes: null, rests: [], withheld: false },
    norms: [{ norm: "NORM-1", portion: null, reads: null, says: null, shows: { by: {}, part: null }, answers: [] }],
  };
  const labels = { of: "labels", is: [{ id: "ENT-7", label: "City Clerk" }] };
  const acts = [{ determination: CHOSEN.determination, act: yes({ given, each: [yes(labels)] }) }];
  const its = beside(draft({ rules: RULES }), [{ acts, stated: [], isPart: false }]);
  return yes({ given: { position: "owner" }, each: [its] });
};
const shown = (notice: CaseNotice, position = "owner") => {
  const drawn = at({
    ...{ standing: standing(position), draft: yes(draft({ rules: RULES })), ruled: acting() },
    check: beside(checked({ notices: [notice] })),
  });
  return { ...drawn, text: JSON.stringify(drawn.view) };
};
const held = (why: RuleUnstated) =>
  shown({ notice: "rule_held_by", determination: id("DETR-1"), norm: id("NORM-1"), portion: null, why });

// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
test("where a paper stands in the way its own page is the way, and the act only where something is done there", () => {
  const cannotGo: Extract<RuleUnstated, { is: "not_publishable" }>["cannotGo"] = [
    { document: id(PAPER), why: "source_unconfirmed" },
  ];
  const paper = held({ is: "not_publishable", cannotGo, unread: [], held: [] });
  assert.ok(paper.says(AT_PAPER) && paper.text.includes(`"${PAPER}"`) && !paper.says(ACT));
  const both = held({ is: "not_publishable", cannotGo, unread: [], held: [{ question: "vote", gone: true }] });
  assert.ok(both.says(AT_PAPER) && both.says(ACT));
  const untied = held({ is: "not_publishable", cannotGo: [], unread: [id(PAPER)], held: [] });
  assert.ok(!untied.says(AT_PAPER) && untied.says(ACT));
  assert.ok(held({ is: "reason_gone", questions: [""] }).says(ACT));
});

test("where the rule's own words are missing the way is the rule", () => {
  for (const is of ["words_unread", "words_not_given"] as const) {
    const { text, says } = held({ is });
    assert.ok(text.includes('"kind":"norm"') && !says(ACT), is);
  }
});

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
test("of an office that has another of its name an owner is led to the office and to the act, and nobody else is told", () => {
  const notice: CaseNotice = { notice: "office_alike", determination: id("DETR-1") };
  const word = codeWord("case-checks.notice", "office_alike");
  const owner = shown(notice);
  assert.ok(owner.says(word) && owner.says(SEE) && !owner.says(ACT));
  assert.ok(owner.text.includes('"kind":"entity","id":"ENT-7"'));
  assert.ok(!shown(notice, "joined").says(word));
});
