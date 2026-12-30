// What an owner is warned of where the case would say that a finding is contradicted by a record it doesn't show.
import assert from "node:assert/strict";
import test from "node:test";
import type { CaseWant, ConflictStated } from "@civicsmith/slice-case-check-forms";
import { at, beside, checked, standing } from "./a-draft.ts";

type Want = Extract<CaseWant, { readonly want: "conflict_acknowledged" }>;
/** An id as its owner's type has it. */
const id = <T>(text: string): T => text as unknown as T;

// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
test("an owner is told that the sentence could point to a source, and that the finding can be left out instead", () => {
  const stating = (stated: ConflictStated, unseen: boolean) => {
    const want: Want = {
      ...{ told: "owners", want: "conflict_acknowledged", finding: id("INQ-1"), conflict: id("CTD-1"), stated, unseen },
      shown: id("s"),
    };
    return at({ standing: standing("owner"), check: beside(checked({ wants: [want] })) });
  };
  assert.ok(stating("record_not_shown", true).says("screen.case.points-to-source"));
  assert.ok(stating("record_not_shown", false).says("screen.case.points-to-source"));
  assert.ok(!stating("in_tension", false).says("screen.case.points-to-source"));
});
