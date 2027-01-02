// What a published case says passes as a fact by an edition that stands, and by none that was withdrawn.

import assert from "node:assert/strict";
import test from "node:test";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { answered, held, says, why } from "./support.ts";

// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
test("nothing of a withdrawn edition passes as a fact, nor of a list's entry for it", () => {
  const standing = (withdrawn: boolean) => ({ newest: 2, withdrawn, stamps: [] });
  const words = "The Council approved the lease.";
  const things: readonly (readonly [(withdrawn: boolean) => JsonValue, string])[] = [
    [(withdrawn) => ({ id: "T", document: { text: words }, standing: standing(withdrawn) }), words],
    [(withdrawn) => ({ id: "T", editions: [{ text: words, standing: standing(withdrawn) }] }), words],
    [
      (withdrawn) => ({ id: "T", label: "Paving contract", approved: true, standing: standing(withdrawn) }),
      "The paving contract was approved.",
    ],
  ];
  for (const [thing, said] of things)
    for (const withdrawn of [false, true])
      assert.equal(why(says("figure", said, held("T")), [answered(thing(withdrawn))]) === null, !withdrawn, said);
});
