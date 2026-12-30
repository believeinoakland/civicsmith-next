// What a published case says that it leaves out, beside its author's own statement.
import assert from "node:assert/strict";
import test from "node:test";
import type { LeftOutOfCase, LeftOutThing } from "@civicsmith/slice-case-document";
import { keysIn, together } from "@civicsmith/ui-shell";
import { notInIt } from "../src/left-out.ts";

type Document = Extract<LeftOutThing, { readonly is: "document" }>;
const MEMO: Document = {
  is: "document",
  title: "Memo of the port's counsel",
  sha256: "ab".repeat(32) as Document["sha256"],
  place: null,
};
const NOTHING: LeftOutOfCase = {
  rules: [],
  evidence: [],
  suggestions: [],
  events: [],
  ends: [],
  others: false,
  othersAside: false,
};
const said = (left: Partial<LeftOutOfCase> | null): readonly string[] =>
  keysIn(
    together(
      notInIt({ findings: [], chain: [], materials: [], leftOut: left === null ? null : { ...NOTHING, ...left } }),
    ),
  );

// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
test("evidence left out and a suggestion set aside are told apart, as Civicsmith's words and an AI's as an AI's", () => {
  assert.deepEqual(said(null), []);
  const evidence = said({ evidence: [{ finding: "one", thing: MEMO }] });
  assert.ok(evidence.includes("screen.published.left_out-whose"));
  assert.ok(evidence.includes("screen.published.left_out-evidence"));
  assert.ok(!evidence.some((key) => /left_out-(?:by_|reason|no_reason)/.test(key)));
  const aside = (by: "ai" | "member", reason: string | null) =>
    said({ suggestions: [{ finding: "one", by, claim: null, things: [{ thing: MEMO, says: null }], reason }] });
  const [ai, member] = [aside("ai", "It is of another garage."), aside("member", null)];
  assert.ok(ai.includes("screen.published.left_out-by_ai") && ai.includes("screen.published.left_out-reason"));
  assert.ok(ai.includes("mark.origin.machine.name") && !member.includes("mark.origin.machine.name"));
  assert.ok(member.includes("screen.published.left_out-by_member"));
  assert.ok(member.includes("screen.published.left_out-no_reason"));
  for (const one of [ai, member]) assert.ok(!one.includes("screen.published.left_out-evidence"));
});

// canon:m3nb22 — A count is a disclosure
test("of what can't be told of, a case says one sentence and nothing of what it was", () => {
  const always = ["screen.published.left_out-title", "screen.published.left_out-whose"];
  assert.deepEqual(said({ others: true }), [...always, "screen.published.rule-left_out_others"]);
  assert.deepEqual(said({ othersAside: true }), [...always, "screen.published.left_out-others_aside"]);
});
