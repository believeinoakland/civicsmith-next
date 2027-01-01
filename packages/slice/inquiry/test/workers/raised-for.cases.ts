// What the queue says of a question that a run raised: for whom it worked, while that is told. Cy may not see the run.
import assert from "node:assert/strict";
import type { Actor } from "@civicsmith/kernel-store";
import { registerRaisedFor } from "@civicsmith/slice-question-keeping";
import { casesObject } from "@civicsmith/workers-test/cases";
import { rewordQuestion } from "../../contract.ts";
import { ASKED, surfaced } from "./support.ts";
import { type Who, world } from "./world.ts";

export const Cases = casesObject({
  // canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
  "the item of a question raised says at whose request where that is told, and otherwise what it says of any other":
    async (state, env) => {
      const w = await world(state, env);
      registerRaisedFor(w.held, ({ caller }) => (caller === "cy" ? null : { member: "ann" as Actor }));
      const question = await surfaced(w);
      const details = async (who: Who) => (await w.items(who)).map(({ detail }) => detail);
      const words = ASKED.question;
      assert.deepEqual(await details("bo"), [{ code: "at_request", values: { words, member: "ann" } }]);
      assert.deepEqual(await details("cy"), [{ code: "unjudged", values: { words } }]);

      const now = "Who voted on the lease?";
      const { seen } = await w.read("bo", question);
      const reword = { question, seen, words: now, reason: "Plainer", acknowledged: [], drafted: null };
      await w.done("bo", rewordQuestion, reword);
      for (const who of ["ann", "bo", "cy"])
        assert.deepEqual(await details(who), [{ code: "unjudged", values: { words: now } }], who);
    },
});
