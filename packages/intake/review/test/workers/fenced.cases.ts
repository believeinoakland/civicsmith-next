// That a machine suggested something at all: told to whoever may see all that its run had read, and to anybody else once a
// member took it up. What runs had read is a stand-in's to say here.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { answerSuggestion, dismissedSuggestions, heldSuggestions, suggestHeldCapture } from "../../contract.ts";
import { type Who, world } from "./world.ts";

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
  "a suggestion is as one never made to whoever something is kept from that its run had read, until a member takes it up":
    async (state, env) => {
      const w = await world(state, env);
      const blind = new Set(["bo run-1", "assistant-bo run-1"]);
      w.reads.seen =
        ({ caller }) =>
        ({ by }) =>
          !blind.has(`${caller} ${by}`);
      const [document, question] = [await w.bring("ann", "a lease"), await w.question()];
      const why = "Both name the lessee.";
      const suggest = async (who: Who) => {
        const asked = { document, question, reason: why, connects: ["the lessee"] };
        return (await w.done(who, suggestHeldCapture, asked)).suggestion;
      };
      const standing = async (who: Who) =>
        (await w.done(who, heldSuggestions, { question })).map(({ suggestion, reason }) => [suggestion, reason]);
      const dismissed = async (who: Who) =>
        (await w.done(who, dismissedSuggestions, { questions: [question] })).map((one) => [one.suggestion, one.reason]);

      const first = await suggest("assistant");
      assert.deepEqual([await standing("ann"), await standing("bo")], [[[first, why]], []]);
      assert.equal(await w.refused("bo", answerSuggestion, { suggestion: first, taken: false }), "suggestion_unknown");
      await w.done("ann", answerSuggestion, { suggestion: first, taken: false });
      assert.deepEqual([await dismissed("ann"), await dismissed("bo")], [[[first, why]], []]);

      // A run that isn't told of it learns that it was dismissed, and nothing else, and may suggest it for something else.
      const again = { document, question, reason: why, connects: ["the lessee"] };
      assert.equal(await w.refused("assistant-bo", suggestHeldCapture, again), "suggestion_dismissed");
      const second = (await w.done("assistant-bo", suggestHeldCapture, { ...again, connects: ["the lot"] })).suggestion;
      assert.deepEqual([await standing("ann"), await standing("bo")], [[[second, why]], [[second, why]]]);

      await w.done("ann", answerSuggestion, { suggestion: first, taken: true });
      assert.deepEqual([await dismissed("ann"), await dismissed("bo")], [[[first, why]], [[first, ""]]]);
    },
});
