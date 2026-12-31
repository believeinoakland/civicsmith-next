// Expunging an act that was taken up from words of which not everybody is told: by the act's id nobody learns that they
// stand, or stood.
import assert from "node:assert/strict";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actHistory, expungeStandingWords, standingWordsExpungedUnderHold, stopAct } from "../../contract.ts";
import { DUES, holding, TIPS, type World, world } from "./support.ts";

const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };
const expunging = (w: World, act: string, ground: ExpungeGround = UNLAWFUL) =>
  w.refused("bo", expungeStandingWords, { item: { act, instead: null }, ground });
const did = async (w: World, act: string) =>
  (await w.done("ann", actHistory, { act, after: null, limit: 9 })).items.map((one) => one.did);

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "words beneath an act that the caller isn't told are never all there is to take, and go along with others unsaid":
    async (state, env) => {
      const w = await world(state, env);
      const { act } = await w.make("ann", "request", { project: TIPS });
      w.propose("untold", TIPS, act, "Whistlejack said so.");
      w.here.told.set("untold", "to_others");
      assert.equal(await expunging(w, act), "nothing_to_expunge");
      assert.notDeepEqual(holding(w, "Whistlejack"), []);
      await w.done("ann", stopAct, { act, reason: "It is over." });
      assert.equal(await expunging(w, act), "accepted");
      assert.deepEqual([holding(w, "Whistlejack"), holding(w, "It is over.")], [[], []]);
      assert.equal(await expunging(w, act), "nothing_to_expunge");
      assert.deepEqual(await did(w, act), ["words_expunged", "stopped", "made"]);
    },
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold on them alone keeps them, and isn't told to who isn't told of them": async (state, env) => {
    const w = await world(state, env);
    const { act } = await w.make("ann", "request", { project: TIPS });
    w.propose("untold", DUES, act, "Whistlejack said so.");
    w.here.told.set("untold", "to_others");
    await w.done("ann", stopAct, { act, reason: "It is over." });
    w.here.holds.set(DUES, true);
    assert.equal(await expunging(w, act, { ground: "confidential" }), "accepted");
    assert.deepEqual(holding(w, "It is over."), []);
    assert.notDeepEqual(holding(w, "Whistlejack"), []);
  },
  "where all that went is told to the caller and not to everybody, the act's history says nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { act } = await w.make("ann", "request", { project: TIPS });
    w.propose("told", TIPS, act, "Whistlejack said so.");
    w.here.told.set("told", "to_call");
    assert.equal(await expunging(w, act), "accepted");
    assert.deepEqual(holding(w, "Whistlejack"), []);
    assert.deepEqual(await did(w, act), ["made"]);
  },
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what rests on what an AI's run had read is kept by any hold in the team, and its placer is told of it on another ground":
    async (state, env) => {
      const w = await world(state, env);
      const { act } = await w.make("ann", "request", { project: TIPS });
      w.propose("ai", TIPS, act, "Whistlejack said so.");
      w.here.told.set("ai", "to_call");
      w.here.resting.add("ai");
      w.here.holds.set("whole", true);
      const lines = () =>
        standingWordsExpungedUnderHold(w.acts, null, 9).expunged.map(({ project, over, hold }) => [
          project,
          over,
          hold,
        ]);
      assert.equal(await expunging(w, act, { ground: "confidential" }), "hold_in_place");
      assert.deepEqual([lines(), holding(w, "Whistlejack").length > 0], [[], true]);
      assert.equal(await expunging(w, act), "accepted");
      assert.deepEqual([lines(), holding(w, "Whistlejack")], [[[null, null, "in_place"]], []]);
    },
});
