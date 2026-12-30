// An owner's word on how the parts of a case are marked, as fact or as opinion.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { at, beside, checked, standing } from "./a-draft.ts";

// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
test("before an owner confirms how a case is marked they read what seems to be marked wrongly, and that not all is found", () => {
  const wanting = (...seems: readonly object[]) => {
    const want = { want: "marking_confirmed", told: "owners", seems, shown: "x" };
    return at({ standing: standing("owner"), check: beside(checked({ ready: false, wants: [want] })) });
  };
  const says = "The Board doesn't care about the shops.";
  const shown = wanting({ at: "account[0].text", as: "opinion", says, why: ["reads_as_fact"] });
  for (const key of [
    codeWord("case-checks.want", "marking_confirmed"),
    codeWord("case-document", "opinion"),
    codeWord("case-judging.seems", "reads_as_fact"),
    "screen.case.marking-seems",
    "screen.case.marking-misses",
  ] as const)
    assert.ok(shown.says(key), key);
  assert.ok(shown.acts.includes("acknowledge_for_case"));
  const nothing = wanting();
  assert.ok(nothing.acts.includes("acknowledge_for_case") && nothing.says("screen.case.marking-misses"));
  assert.ok(!nothing.says("screen.case.marking-seems"));
});
