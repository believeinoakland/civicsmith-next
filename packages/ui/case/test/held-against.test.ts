// What Case shows of what the record holds against each claim: to whoever takes part what is connected against it, and to an
// owner alone what of it the case leaves out and where suggestions are decided on. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { CaseNotice } from "@civicsmith/slice-case-check-forms";
import type { Reading } from "@civicsmith/ui-shell";
import { at, beside, checked, draft, leg, question, standing } from "./a-draft.ts";
import { yes } from "./drawn.ts";

type Left = Extract<CaseNotice, { readonly notice: "evidence_left_out" }>;
/** An id as its owner's type has it. */
const id = <T>(text: string): T => text as unknown as T;
const LEFT = codeWord("case-checks.notice", "evidence_left_out");
const left: Left = {
  ...{ notice: "evidence_left_out", finding: id("INQ-1"), of: id("INQ-7"), thing: null },
  ...{ from: "withdrawn", named: false },
};
const count = (keys: readonly string[], key: string): number => keys.filter((one) => one === key).length;
const UNREACHED: Reading<never> = { is: "unreached" };
const against = leg({ leg: "L2", role: "cuts_against", hunch: true });
/** The first finding with something against it, and the second with nothing. */
const questions = (withheld = false) =>
  beside({}, [
    {
      given: question("INQ-1", [leg(), against], { basis: { legs: [leg(), against], grounds: [], withheld } }),
      each: [],
    },
    { given: question("INQ-2", [leg()]), each: [] },
  ]);

// canon:1xppq4 — Case
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
test("whoever takes part sees what is connected against each claim, and an owner alone what the case leaves out", () => {
  const member = at({ questions: questions() });
  assert.ok(member.says("screen.case.against"));
  assert.equal(count(member.keys, "screen.case.against-nothing"), 1);
  // The leg stands here and among all that the case cites.
  assert.equal(count(member.keys, "screen.document.a-hunch"), 2);
  assert.ok(!member.says("screen.case.against-suggested") && !member.says(LEFT));
  const told = (...notices: readonly CaseNotice[]) =>
    at({
      ...{ standing: standing("owner"), questions: questions() },
      check: beside(checked({ notices, replaces: null, over: "o" })),
    });
  const owner = told(left);
  assert.ok(owner.says(LEFT) && owner.says("screen.publish.left-unnamed") && owner.says("screen.publish.left-way"));
  // The way to the suggestions stands there whether any waits or not.
  for (const one of [owner, told()])
    assert.ok(one.says("screen.case.against-suggested") && one.says("screen.publish.against"));
  assert.ok(!told().says(LEFT));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("what is out of sight or couldn't be read is never told as nothing against a claim", () => {
  const hidden = at({ questions: questions(true) });
  assert.equal(count(hidden.keys, "screen.projects.some-withheld"), 2);
  const unread = at({ standing: standing("owner"), questions: questions(), check: UNREACHED });
  assert.ok(unread.says("screen.case.against-unread"));
  // Nor is it where the case is checked and what its findings rest on couldn't be read.
  const wants = [{ want: "readable", part: "chain", told: "owners" }];
  const untold = (more: object) =>
    at({ standing: standing("owner"), questions: questions(), check: beside(checked(more)) }).says(
      "screen.case.against-unread",
    );
  assert.deepEqual([untold({ wants }), untold({})], [true, false]);
  assert.ok(!at({ questions: UNREACHED }).says("screen.case.against-nothing"));
  const stands = { as: "published", case: "CASE-1", edition: 1 };
  assert.ok(!at({ questions: questions(), draft: yes(draft({}, { stands })) }).says("screen.case.against"));
});
