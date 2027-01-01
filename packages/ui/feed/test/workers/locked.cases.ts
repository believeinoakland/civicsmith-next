// The words of a request once a judge of locks is registered.
import assert from "node:assert/strict";
import { type LockAsked, registerLocks } from "@civicsmith/kernel-store";
import type { WorkRequest } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { expungeAskedWords, memberRoute } from "../../contract.ts";
import { type FeedWorld, world } from "./world.ts";

const PIER = "INQ-1";
/** Has bo ask for work on a question, and answers its item. */
async function ask(w: FeedWorld, id: string, words: string): Promise<string> {
  const ctx = await w.as("bo");
  const request = { id, kind: "hypotheses", receiver: "propose_hypothesis", ask: { of: [PIER], words }, subject: null };
  const route = memberRoute(w.said.handle ?? assert.fail("the feed has not started"));
  value(await route.take(ctx, request as never as WorkRequest));
  return `feed-10:${id}`;
}

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "the words of a request that stays with whoever asked are asked of as theirs alone, and of one that others are told of they aren't":
    async (state, env) => {
      const w = world(state, env);
      w.said.questions.set(PIER, { title: "Who let the pier?" });
      const [first, second] = [
        await ask(w, "work-1", "Look at its lease"),
        await ask(w, "work-2", "Look at its owner"),
      ];
      const asked: LockAsked[] = [];
      value(
        registerLocks(w.store, async (one) => {
          asked.push(one);
          return "locked";
        }),
      );
      const ground = { ground: "confidential" } as const;
      await w.done("bo", expungeAskedWords, { item: first, ground });
      w.said.alone = true;
      await w.done("bo", expungeAskedWords, { item: second, ground });
      assert.deepEqual(
        asked.map((one) => one.own),
        [null, { member: "bo", thing: second }],
      );
    },
});
