// The vote by which the city took a rule on, once a paper of another project tells of it too: by an event of its own that
// was joined into that one, or by attesting it itself. It binds still, unless that paper gives the vote another day.
import assert from "node:assert/strict";
import { adoptionsOf } from "@civicsmith/substrate-norm-binding";
import type { NormId } from "@civicsmith/substrate-norms";
import { mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { bindingsOf } from "@civicsmith/world/substrate-policies";
import { stoodFor } from "../../contract.ts";
import { begun, eventAlso, eventOn } from "./support.ts";
import { answersOf, world } from "./world.ts";

/** The city's rule, the vote that took it on, and how it reads whether the rule binds the city. */
async function takenOn(w: World & Parameters<typeof answersOf>[0]) {
  const { of } = await begun(w);
  const adopted = adoptionsOf(bindingsOf(w), w.whole(), of.norm as NormId);
  const act = adopted.ok ? adopted.value[0]?.adoption.act : undefined;
  assert.ok(act !== undefined && "event" in act);
  await w.pass(2 * SECOND);
  const reads = () => stoodFor(answersOf(w), of as Parameters<typeof stoodFor>[1], null, null)?.binds.reads;
  assert.equal(reads(), "yes");
  return { vote: act.event as string, reads };
}
/** An event that a paper of the other project alone tells of. */
async function hiddenOn(w: World, words: string, date: string): Promise<string> {
  const { document } = await bring(w, words);
  const event = await eventOn(w, document, date);
  await limit(w, document, [DUES]);
  await w.pass(SECOND);
  return event;
}
const joined = async (w: World, keep: string, absorb: string): Promise<void> => {
  await w.done("ann", mergeEvents, { keep, absorb, reason: "They are one vote." });
  await w.pass(SECOND);
};

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a rule binds still once an event that only another project knows was joined with the vote behind it, whichever was kept":
    async (state, env) => {
      const w = world(state, env);
      const { vote, reads } = await takenOn(w);
      await joined(w, vote, await hiddenOn(w, "The vote of 1 May 2019 was noted.", "2019-05-01"));
      assert.equal(reads(), "yes", "joined into the vote");
      await joined(w, await hiddenOn(w, "They voted on 1 May 2019.", "2019-05-01"), vote);
      assert.equal(reads(), "yes", "the vote joined into it");
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "and once a later paper that only another project sees attests the vote": async (state, env) => {
    const w = world(state, env);
    const { vote, reads } = await takenOn(w);
    const { document } = await bring(w, "The vote of 1 May 2019 was noted.");
    await eventAlso(w, vote, document, "2019-05-01");
    await limit(w, document, [DUES]);
    await w.pass(SECOND);
    assert.equal(reads(), "yes");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "but whether it binds isn't known where that other event, by which the vote is dated now, gives another day": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { vote, reads } = await takenOn(w);
    await joined(w, await hiddenOn(w, "They voted on 1 May 2020.", "2020-05-01"), vote);
    assert.equal(reads(), "not_known");
  },
});
