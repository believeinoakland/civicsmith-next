// A prepared case that is void since something of a rule or an outcome moved: an owner who is told which reads that, with
// the way to the act; anybody else reads the sentence that names them all.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Reading } from "@civicsmith/ui-shell";
import { ceremony } from "../src/ceremony.ts";
import { beside, checked, copy, DRAFT, draft, PROJECT, page, standing } from "./a-draft.ts";
import { AT, drawn, MEMBER, yes } from "./drawn.ts";

const at = (rules: object) => {
  const one = {
    ...{ preparation: "PREP-1", draft: DRAFT, as: { case: "CASE-1", edition: 1 }, by: MEMBER.member, at: AT },
    ...{ sha256: null, findings: [], beneath: [], unseen: false, opens: "closed", draftMoved: false, owners: [] },
    state: { is: "void", why: ["bar_changed", "determination_changed"], findings: [], ...rules },
    ...{ text: null, notices: null, documents: null, bar: null, weighed: null, objections: null },
  };
  const readings: Readonly<Record<string, Reading<never>>> = {
    ...{ standing: standing("owner"), draft: yes(draft()), copy: copy(), drafts: yes(page([])) },
    ...{ court: yes({ tell: false, told: [] }), roster: yes([]), people: yes([]), signings: yes(page([])) },
    check: beside(checked({ replaces: "PREP-1", over: "o" })),
    prepared: beside(page([one]), [one]),
    theirs: beside(page([one]), []),
  };
  const memory = { kept: { is: "read", held: null } };
  return drawn(ceremony, { subject: PROJECT, within: DRAFT, memory, readings });
};

// canon:4v8k5m — A held check is void as soon as anything it covered changes
test("an owner who is told which rule or outcome voided a case reads that in the place of all it might be", () => {
  const all = codeWord("case-preparation", "determination_changed");
  const plain = at({});
  assert.ok(plain.says(all) && !plain.says("screen.case.outcome-to-act"));
  const told = at({
    rules: [
      { what: "worked_out", determination: "DET-1" },
      { what: "list", determination: null },
    ],
  });
  assert.ok(!told.says(all) && told.says(codeWord("case-preparation", "bar_changed")));
  for (const what of ["worked_out", "list"] as const)
    assert.ok(told.says(codeWord("case-checks.rule-moved", what)), what);
  assert.equal(told.keys.filter((key) => key === "screen.case.outcome-to-act").length, 1);
});
