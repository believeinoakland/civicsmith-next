// A case with a question whose words were removed for good: an owner is told before signing, and it is never published.

import assert from "node:assert/strict";
import { writeCaseDocument } from "@civicsmith/slice-case-document";
import { casesObject } from "@civicsmith/workers-test/cases";
import { foreseeEdition, WORDS_REMOVED } from "../../contract.ts";
import { ANA_M, caseOf, clearing, finding, newCase, refused, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:22ezgr — A case and its findings
  // canon:36t8tj — The checks before signing
  "a case isn't published while the words of one of its questions are gone, and an owner is told before they sign":
    async (state, env) => {
      const w = await world(state, env);
      const doc = caseOf(newCase(w), { chain: [finding({ question: WORDS_REMOVED })] });
      const told = value(foreseeEdition(w.publication, writeCaseDocument(doc), ANA_M));
      assert.deepEqual(told, [{ refused: "question_unworded", detail: { finding: "lease" } }]);
      refused(await clearing(w, doc), "question_unworded", { finding: "lease" });
    },
});
