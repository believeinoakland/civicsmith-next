// What a published edition states of what came of an act, and the team stands by no longer.
import assert from "node:assert/strict";
import { endCure, linkCure } from "@civicsmith/slice-breach-effects";
import { correctParticipant } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, type World } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { canceled } from "@civicsmith/world-determinations/cases";
import { carryOutcome, type OutcomeCarriedAsked } from "../../contract.ts";
import { caseOf } from "./given.ts";
import { breach, carrying, harm, overOnly, purge, putRight, says } from "./support.ts";
import { world } from "./world.ts";

type Its = Awaited<ReturnType<typeof breach>>;
/** An act that the office undid and a harm that was put right, both stated by an edition. */
async function stated(w: World) {
  const its = await breach(w);
  const { document, writer } = await canceled(w, { on: "2024-08-04", by: its.office });
  const undone = await passage(w, document, 0);
  const links = async () => {
    const asked = { breach: its.id, norm: its.norm, portion: null, cure: { undone }, why: null };
    return (await w.done("ann", linkCure, asked)).cure.cure as string;
  };
  const cure = await links();
  const part = await harm(w, its);
  await putRight(w, its, part);
  const carried = [await carry(w, its, { cure }), await carry(w, its, { addressed: part })] as const;
  const { slot } = caseOf(w, its.found);
  const edition = await its.found.publish({ of: its.found.edition.case });
  slot.published(TIPS, carried, edition);
  const over = async (who: "ann" | "bo" = "ann") =>
    overOnly(await slot.over(await w.as(who), TIPS, edition))?.map(
      (one) => one && [one.carried, one.is, one.why, one.determination],
    );
  return { its, document, writer, links, cure, part, carried, slot, edition, over };
}
const carry = async (w: World, its: Its, what: OutcomeCarriedAsked) =>
  (await w.done("ann", carryOutcome, carrying(what, its))).carried.carried;

export const Cases = casesObject({
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "an outcome that an edition states is over once a member ends its link or says otherwise, and until it is said again":
    async (state, env) => {
      const w = world(state, env);
      const { its, links, cure, part, carried, slot, edition, over } = await stated(w);
      assert.deepEqual(await over(), []);
      w.clock.advance(1000);
      const why = says("The cancellation was itself taken back.");
      const { ended } = (await w.done("ann", endCure, { cure, why })).cure;
      await putRight(w, its, part, false);
      assert.deepEqual(await over(), [
        [carried[0], "undone", "link_ended", its.id],
        [carried[1], "addressed", "said_otherwise", its.id],
      ]);
      const [first] = overOnly(await slot.over(await w.as("bo"), TIPS, edition)) ?? [];
      assert.deepEqual([first?.since, first?.says], [ended?.at, "The board put it right."]);
      assert.equal(await slot.over(await w.as("dee"), TIPS, edition), null, "one outside is told nothing");

      await links();
      await putRight(w, its, part);
      assert.deepEqual(await over(), []);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:tnxf4b — The removal of cited material is never silent
  "that the paper which showed it was removed for good is told as that, and not that it doesn't hold": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { its, document, carried, over } = await stated(w);
    await purge(w, document);
    const gone = [[carried[0], "undone", "document_removed", its.id]];
    assert.deepEqual([await over(), await over("bo")], [gone, gone]);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:vehp3e — Each participant cites the attestation that states it
  "that the letter isn't told to be the office's own any more is told to each owner as that, until it is told again":
    async (state, env) => {
      const w = world(state, env);
      const { its, writer, carried, over } = await stated(w);
      const reads = async (participant: string | null, as: string) => {
        const correcting = { participant: participant ?? "", entity: as, reason: "It was read wrong." };
        return (await w.done("ann", correctParticipant, correcting)).participant.id as string;
      };
      const wrong = await reads(writer, await entity(w, "institution", "The Ellery Gazette"));
      const untold = [[carried[0], "undone", "not_the_office", its.id]];
      assert.deepEqual([await over(), await over("bo")], [untold, untold]);
      await reads(wrong, its.office);
      assert.deepEqual([await over(), await over("bo")], [[], []]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an outcome that a member may not see can't be told of, over or not, and keeps no other from them": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { its, document, cure, part, carried, over } = await stated(w);
    await limit(w, document, [DUES]);
    assert.deepEqual(await over("bo"), [null]);
    await putRight(w, its, part, false);
    const other = [carried[1], "addressed", "said_otherwise", its.id];
    assert.deepEqual(await over("bo"), [null, other]);
    await w.done("ann", endCure, { cure, why: says("That letter was a draft.") });
    assert.deepEqual(await over("bo"), [null, other]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "that the outcome holds again by a paper that a member may not see isn't told to them by its silence": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { its, cure, carried, over } = await stated(w);
    await w.done("ann", endCure, { cure, why: says("That letter was a draft.") });
    const ended = [[carried[0], "undone", "link_ended", its.id]];
    assert.deepEqual([await over(), await over("bo")], [ended, ended]);
    const { document } = await canceled(w, { on: "2024-08-09", by: its.office });
    await limit(w, document, [DUES]);
    const undone = await passage(w, document, 0);
    await w.done("ann", linkCure, { breach: its.id, norm: its.norm, portion: null, cure: { undone }, why: null });
    assert.deepEqual([await over(), await over("bo")], [[], ended]);
  },
});
