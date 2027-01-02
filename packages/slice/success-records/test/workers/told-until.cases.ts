// A breach that the case or a letter states once the one paper was removed for good by which its owners knew the later act
// that put it right: whoever was told of the cure until then is told, alike whether or not a paper that they can't see
// attests that act still.
import assert from "node:assert/strict";
import { attest } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who, type World } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import { carryOutcome, curesBeside } from "../../contract.ts";
import { caseOf, readsOf, rulesOf } from "./given.ts";
import { hidden, ON, onePaper } from "./one-paper.ts";
import { breach, carrying, cured, day, event, laidIn, purge } from "./support.ts";
import { successesOf, world } from "./world.ts";

type Its = Awaited<ReturnType<typeof breach>>;
/** A breach that a later act put right, which one paper alone attests, and the case that the cure waits for and that states the
 *  breach. Each has its own words, since two papers of the same words are one. */
async function curedOnce(w: World, its: Its, words: string) {
  const broken = await its.determined("noncompliant", await event(w, day("2024-06-03")));
  const later = await onePaper(w, its, `${words} on ${ON}.`, "compliant");
  // `linkCure`: the later act reads followed on all that was broken, is of the same office, and comes after by its days.
  const cure = await cured(w, its, later.determination, broken);
  // `carryOutcome`: the cure stands, and its act is attested by a paper that every owner sees.
  const { carried } = (await w.done("ann", carryOutcome, carrying({ cure }, its))).carried;
  const given = caseOf(w, its.found);
  given.chosen.rules = rulesOf(w, broken);
  /** What the case says of the breach, and what a member is told of its cure beside. */
  const told = async (who: Who) => {
    const read = await given.read(who);
    const own = (all: readonly object[] = []) => all.filter((one) => "carried" in one && one.carried === carried);
    return [readsOf(read), own(read?.shownNoMore).length, own(read?.whyOut).length, read?.unseen];
  };
  /** The same of a letter that states it: the cures beside it, and those that the member is told it leaves unsaid. */
  const beside = async (who: Who) => {
    const of = { determination: broken, norm: its.norm, portion: null };
    const { stand, withdrawn, apart } = curesBeside(successesOf(w), await w.as(who), of);
    return [stand.length, withdrawn, apart.map((one) => one.cure === cure)];
  };
  return { later, told, beside };
}

export const Cases = casesObject({
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "that a cure is out, its act's one paper gone, is told of the case and of a letter to whoever was told of it before":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const all = [await curedOnce(w, its, "Signed"), await curedOnce(w, its, "The clerk signed")] as const;
      const [held] = all;
      const other = await hidden(w);
      const attestation = { datedFact: other.datedFact, passage: other.passage };
      // `attest`: ann sees the event, and the day was read from that passage.
      await w.done("ann", attest, { event: held.later.act, attestation } as never);
      await w.settle();
      await w.pass(SECOND);
      for (const { beside } of all) assert.deepEqual(await beside("bo"), [1, false, []]);
      for (const { later } of all) await purge(w, later.document);
      await w.pass(SECOND);
      const checked = async () => {
        for (const { told, beside } of all)
          for (const who of ["ann", "bo"] as const) {
            assert.deepEqual(await told(who), [[["not_followed"]], 1, 0, false], who);
            assert.deepEqual(await beside(who), [0, false, [true]], who);
          }
      };
      await checked();
      await purge(w, other.document);
      await w.pass(SECOND);
      await checked();
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an owner who wasn't told how that later act stood to the rule isn't told of the cure, and the case waits for another":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const { later, told, beside } = await curedOnce(w, its, "Signed");
      const minutes = laidIn(w, later.determination).find(({ as }) => as === "confirmed_minutes");
      await limit(w, String(minutes?.document ?? assert.fail("no minutes are laid")), [DUES]);
      await w.settle();
      await w.pass(SECOND);
      await purge(w, later.document);
      await w.pass(SECOND);
      assert.deepEqual(await told("bo"), [[["not_followed"]], 0, 0, true]);
      assert.deepEqual(await beside("bo"), [0, false, []]);
      assert.deepEqual(await told("ann"), [[["not_followed"]], 1, 0, false]);
    },
});
