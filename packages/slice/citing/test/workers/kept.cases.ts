// An account that a member suggests for a question an AI raised: the question stays for it, once the AI's words go.
import assert from "node:assert/strict";
import { instantAt } from "@civicsmith/kernel-grammar";
import { surfaceQuestion } from "@civicsmith/slice-inquiry";
import { QUESTION_KEEPING_PACKAGE, WORDS_REMOVED } from "@civicsmith/slice-question-keeping";
import { casesObject } from "@civicsmith/workers-test/cases";
import { openSuggestedVersions, suggestVersion, type VersionProposal } from "../../contract.ts";
import { paragraph, proposed } from "./support.ts";
import { world } from "./world.ts";

const LETTER = "The port paid Harbor Freight twice.\n\nHarbor Freight sent one invoice.\n\nNobody asked why.";

export const Cases = casesObject({
  // canon:2fvj3r — Expunging
  "a question that an AI raised stays with an account a member suggested for it once the AI's words go, and not with an AI's":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.document(LETTER);
      const raised = async (question: string) =>
        (await w.done("ai", surfaceQuestion, { question, about: [], from: { instances: [document], why: "" } }))
          .question;
      const [hers, its] = [await raised("Was the port billed once?"), await raised("Who asked for the money?")];
      const legs: VersionProposal["legs"] = [
        { rests: { document, place: paragraph(1) }, role: "supports", note: "It says so.", limited: false },
      ];
      await w.done("ann", suggestVersion, proposed(hers, legs));
      await w.done("ai", suggestVersion, proposed(its, legs));
      const { caller: by } = await w.as("ann");
      const forget = w.forgetterOf(QUESTION_KEEPING_PACKAGE);
      const went = await forget(
        { by: "RUN-1", from: instantAt(0, "millisecond") },
        { ground: { ground: "unlawful_to_hold" }, by },
      );
      assert.deepEqual(went, { ok: true, value: true });

      const asked = { request: null, after: null, limit: 50 };
      assert.equal((await w.read(hers, "bo")).words, WORDS_REMOVED);
      const [account, ...others] = await w.done("bo", openSuggestedVersions, { ...asked, question: hers });
      assert.deepEqual([account?.proposal.name, others.length], ["One invoice", 0]);
      assert.equal(await w.refused("ann", openSuggestedVersions, { ...asked, question: its }), "question_unknown");
    },
});
