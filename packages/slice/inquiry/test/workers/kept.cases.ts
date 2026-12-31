// A question that the assistant raised and a project draws on, once the assistant's words for it go: it stays without them,
// and is taken up in a member's own words alone.
import assert from "node:assert/strict";
import { instantAt } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { questionSeen, receiveDrawings, takeUpQuestion, WORDS_REMOVED } from "../../contract.ts";
import { surfaced } from "./support.ts";
import { TIPS, value, world } from "./world.ts";

export const Cases = casesObject({
  // canon:2fvj3r — Expunging
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "what a project draws on stays once the assistant's words for it go, and is then taken up in a member's own words alone":
    async (state, env) => {
      const w = await world(state, env);
      const [drawn, other] = [await surfaced(w), await surfaced(w, undefined, "Who owns the pier?")];
      const [ann, bo, system] = [await w.as("ann"), await w.as("bo"), await w.as({ scheduler: true })];
      const drawing = { draws: true, stands: null, concluded: null };
      const change = { message: "one", project: TIPS, question: drawn, order: 1, drawing };
      value(receiveDrawings(w.inquiries, system, [change]));
      w.here.blind.add("bo");
      assert.equal(questionSeen(w.inquiries, bo, drawn), false, "that a project draws on it tells him nothing");

      const by = { by: "RUN-1", from: instantAt(0, "millisecond") };
      value(await w.forget(by, { ground: { ground: "unlawful_to_hold" }, by: ann.caller }));
      assert.deepEqual(
        [drawn, other].map((question) => questionSeen(w.inquiries, bo, question)),
        [true, false],
      );
      assert.equal((await w.read("bo", drawn)).words, WORDS_REMOVED);

      const taking = { question: drawn, words: null, acknowledged: [] };
      assert.equal(await w.refused("bo", takeUpQuestion, taking), "text_malformed");
      await w.done("bo", takeUpQuestion, { ...taking, words: "Who signed the lease?" });
      const taken = await w.read("ann", drawn);
      assert.deepEqual([taken.words, taken.askedBy], ["Who signed the lease?", "bo"]);
    },
});
