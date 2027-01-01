// The vote by which the city took a rule on, attested since by a paper of another project: the rule binds still by what the
// city's own project has of the vote, though one of its papers went, and though another project names the vote again.
import assert from "node:assert/strict";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { stoodFor } from "../../contract.ts";
import { BYLAW, contract, declared, eventAlso, eventOn, expunge } from "./support.ts";
import { answersOf, world } from "./world.ts";

const VOTED = "2019-05-01";
/** The vote, as the city's minutes give it, and how the rule comes to rest on it: by an adoption read in a paper of its. */
async function voted(w: World & Parameters<typeof answersOf>[0]) {
  const office = await entity(w, "office", "City of Port Ellery");
  const norm = await declared(w, (await bring(w, BYLAW)).document, VOTED);
  const { document: minutes } = await bring(w, "The city adopts the bylaw on contracts on 1 May 2019.");
  const vote = await eventOn(w, minutes, VOTED);
  const signed = await eventOn(w, (await bring(w, contract("£72,000"))).document, "2026-03-03");
  const of = { project: TIPS as string, event: signed, office, norm, portion: null };
  return {
    vote,
    minutes: minutes as string,
    /** Has the office adopt the rule by the vote, as one of the papers that attest it says. */
    adopts: async (document: string) => {
      await w.pass(2 * SECOND);
      await w.done("ann", recordAdoption, {
        ...{ takes: { whole: true }, norm, body: office, act: { event: vote }, from: { event: vote } },
        ...{ cites: { document, extent: paragraph(0) }, detail: null, reason: "It says so." },
      });
      await w.pass(2 * SECOND);
    },
    reads: () => stoodFor(answersOf(w), of as Parameters<typeof stoodFor>[1], null, null)?.binds.reads,
  };
}
/** A further paper that attests the vote, on its day. */
async function attested(w: World, vote: string, by = "the clerk"): Promise<string> {
  const { document } = await bring(w, `The vote of 1 May 2019 was noted by ${by}.`);
  await eventAlso(w, vote, document, VOTED);
  return document;
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:tnxf4b — The removal of cited material is never silent
  "a rule binds still by the paper that is left of the vote behind it, whether or not another project's attests it too":
    async (state, env) => {
      const w = world(state, env);
      const { vote, minutes, adopts, reads } = await voted(w);
      const second = await attested(w, vote);
      await adopts(minutes);
      assert.equal(reads(), "yes");
      await expunge(w, second);
      await w.pass(SECOND);
      assert.equal(reads(), "yes", "by the minutes alone");
      await limit(w, await attested(w, vote, "the mayor"), [DUES]);
      await w.pass(SECOND);
      assert.equal(reads(), "yes", "and beside a paper that the project doesn't see");
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "nor does it turn on another project's own record of the same adoption, made once that one's paper attested the vote":
    async (state, env) => {
      const w = world(state, env);
      const { vote, minutes, adopts, reads } = await voted(w);
      await adopts(minutes);
      const theirs = await attested(w, vote);
      await adopts(theirs);
      assert.equal(reads(), "yes");
      await limit(w, theirs, [DUES]);
      await w.pass(SECOND);
      assert.equal(reads(), "yes");
    },
});
