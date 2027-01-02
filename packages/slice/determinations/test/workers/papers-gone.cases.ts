// What a determination tells a member once every paper by which they knew its act was removed for good, while one that they
// can't see attests it still: no otherwise than where none does.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { askForDate, attest } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { beginDetermination, stateCause } from "../../contract.ts";
import { begun, bylaw, day, determined, eventOn, looked, says, seenBy } from "./support.ts";
import { world } from "./world.ts";

/** Has a paper that bo doesn't see attest the event too. */
async function hiddenHolds(w: World, event: string, on: string): Promise<void> {
  const { document } = await bring(w, `Ann's other project holds that it was done on ${on}.`, { limitedTo: [DUES] });
  const own = { document, extent: paragraph(0) };
  const read = { passage: own, kind: "meeting", value: day(on), method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, read as never);
  await w.done("ann", attest, { event, attestation: { datedFact, passage: own } } as never);
}
async function goes(w: World, document: string): Promise<void> {
  const ground = { ground: "unlawful_to_hold" } as const;
  await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." } as never);
  await w.settle();
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "the acts that said a cause are named still to who knew the act, whether or not a hidden paper attests it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { act, asked, found, paper, contracted, certified } = await bylaw(w);
    await contracted();
    await certified();
    const { determination } = await w.done("ann", beginDetermination, { project: TIPS, ...asked });
    await w.settle();
    const cause = { says: says("Nobody told the clerk."), shownBy: [{ question: found.question }] };
    await w.done("ann", stateCause, { determination, cause, reason: says("The clerk said so.") });
    await hiddenHolds(w, act.event, "2026-03-03");
    const told = async () => (await seenBy(w, determination, "bo")).causesSaid.length;
    assert.equal(await told(), 1);
    // What he might be told by then is what was noted before the paper went.
    await w.pass(SECOND);
    await goes(w, paper);
    assert.equal(await told(), 1);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a determination made since of that act, by who sees the hidden paper, is told to take no other's place, and one made before is":
    async (state, env) => {
      const w = world(state, env);
      const { its, of } = await begun(w);
      const { document } = await bring(w, "The award was made on 5 June 2024.");
      const { id: event } = await eventOn(w, document, "2024-06-05");
      await hiddenHolds(w, event, "2024-06-05");
      const first = await determined(w, { ...of, event, norms: [its] });
      const second = await determined(w, { ...of, event, norms: [its], inPlaceOf: first });
      await w.pass(SECOND);
      await goes(w, document);
      await w.pass(SECOND);
      const third = await determined(w, { ...of, event, norms: [its], inPlaceOf: second });
      const told = async (who: Who, id: string) => {
        const { act, standing, supersedes } = await seenBy(w, id, who);
        return [act.event, "by" in standing ? standing.by : standing.is, supersedes?.determination ?? null];
      };
      const all = async (who: Who) => [await told(who, first), await told(who, second), await told(who, third)];
      assert.deepEqual(await all("ann"), [
        [event, second, null],
        [event, third, first],
        [event, "live", second],
      ]);
      assert.deepEqual(await all("bo"), [
        [null, second, null],
        [null, "live", first],
        [null, "live", null],
      ]);
      // His look at the one that he is told is the newest is refused for no later one.
      assert.equal((await looked(w, second, null, "bo")).ok, true);
    },
});
