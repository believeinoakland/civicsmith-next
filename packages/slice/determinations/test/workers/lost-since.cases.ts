// What was made of an act by who sees a hidden paper of it, once a member had lost the act: a paper that was withdrawn and
// only removed later was lost as it was withdrawn; and an act lost before its event was joined to another isn't that one's.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { askForDate, attest, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { determinationJudged, supersede } from "../../contract.ts";
import { begun, day, determined, event, eventOn, says, seenBy, stating } from "./support.ts";
import { determinationsOf, world } from "./world.ts";

/** Has a paper that bo doesn't see attest the event too. */
async function hiddenHolds(w: World, its: string, on: string): Promise<void> {
  const { document } = await bring(w, `Ann's other project holds that it was done on ${on}.`, { limitedTo: [DUES] });
  const own = { document, extent: paragraph(0) };
  const read = { passage: own, kind: "meeting", value: day(on), method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, read as never);
  await w.done("ann", attest, { event: its, attestation: { datedFact, passage: own } } as never);
}
async function withdrawn(w: World, its: string): Promise<void> {
  await w.pass(SECOND);
  await w.done("bo", withdrawEvent, { event: its, reason: "It was never made." });
  await w.pass(SECOND);
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a determination made since a paper was withdrawn stays untold to who withdrew it once that paper is removed too":
    async (state, env) => {
      const w = world(state, env);
      const { its, of } = await begun(w);
      const { document } = await bring(w, "The award was made on 5 June 2024.");
      const { id: act } = await eventOn(w, document, "2024-06-05");
      await hiddenHolds(w, act, "2024-06-05");
      const first = await determined(w, { ...of, event: act, norms: [its] });
      await withdrawn(w, act);
      const second = await determined(w, { ...of, event: act, norms: [its], inPlaceOf: first });
      const told = async () =>
        Promise.all(
          [first, second].map(async (id) => {
            const { act: shown, standing, supersedes } = await seenBy(w, id, "bo");
            return [shown.event, standing.is, supersedes?.determination ?? null];
          }),
        );
      assert.deepEqual(await told(), [
        [act, "live", null],
        [null, "live", null],
      ]);
      await w.pass(SECOND);
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." } as never);
      await w.settle();
      assert.deepEqual(await told(), [
        [null, "live", null],
        [null, "live", null],
      ]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a determination of an act that a member had withdrawn isn't superseded by one of the act that it was joined to":
    async (state, env) => {
      const w = world(state, env);
      const { act, its, of } = await begun(w);
      await hiddenHolds(w, act, "2024-06-03");
      const open = await event(w, day("2024-06-03"));
      await withdrawn(w, act);
      // Ann makes it, by the paper that bo doesn't see; to him it is one whose act is out of his sight.
      const determination = await determined(w, { ...of, norms: [its] });
      const by = await stating(w, { ...of, event: open, norms: [its] });
      const asked = { determination, by, reason: says("It is of the other award.") };
      assert.equal(await w.refused("bo", supersede, asked), "act_differs");
      await w.pass(SECOND);
      await w.done("ann", mergeEvents, { keep: open, absorb: act, reason: "They are one award." });
      await w.pass(SECOND);
      assert.equal(await w.refused("bo", supersede, asked), "act_differs");
      assert.ok((await w.done("ann", supersede, asked)).determination);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an act that a member had withdrawn is so to them still where its own id is the one kept, which is named to them no more":
    async (state, env) => {
      const w = world(state, env);
      const { act, its, of } = await begun(w);
      await hiddenHolds(w, act, "2024-06-03");
      const open = await event(w, day("2024-06-03"));
      const first = await determined(w, { ...of, norms: [its] });
      await withdrawn(w, act);
      // Ann makes it, by the paper that bo doesn't see; to him it is one whose act is out of his sight.
      const second = await determined(w, { ...of, norms: [its], inPlaceOf: first });
      const by = await stating(w, { ...of, event: open, norms: [its] });
      const asked = { determination: first, by, reason: says("It is of the other award.") };
      const told = async () => {
        const shown = await Promise.all([first, second].map((id) => seenBy(w, id, "bo")));
        const judged = determinationJudged(determinationsOf(w), await w.as("bo"), first);
        return [
          shown.map((one) => [one.act.withdrawn === true, one.standing.is]),
          judged?.norms.map(({ reads }) => reads),
          await w.refused("bo", supersede, asked),
        ];
      };
      const before = await told();
      assert.deepEqual(
        [before[0], before[2]],
        [
          [
            [true, "live"],
            [false, "live"],
          ],
          "event_unknown",
        ],
      );
      await w.pass(SECOND);
      await w.done("ann", mergeEvents, { keep: act, absorb: open, reason: "They are one award." });
      await w.pass(SECOND);
      assert.deepEqual(await told(), before);
      assert.equal((await seenBy(w, first, "bo")).act.event, null);
    },
});
