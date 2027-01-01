// What a determination tells once an event behind it was withdrawn, as recorded by mistake: the act's own; or the later vote
// that took back the one by which its rule was adopted.
import assert from "node:assert/strict";
import { askForDate, bringEventBack, relateEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { beginDetermination, stateCause } from "../../contract.ts";
import { adopts, begun, bylaw, day, determined, event, looked, norm, says, seenBy } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an act that was withdrawn is named still, with its mark, and nothing tells that a rule wasn't followed or that a cause was said":
    async (state, env) => {
      const w = world(state, env);
      const { act, asked, found, contracted, certified } = await bylaw(w);
      await contracted();
      await certified();
      const { determination } = await w.done("ann", beginDetermination, { project: TIPS, ...asked });
      await w.settle();
      const cause = { says: says("Nobody told the clerk."), shownBy: [{ question: found.question }] };
      await w.done("ann", stateCause, { determination, cause, reason: says("The clerk said so.") });
      const told = async () => {
        const one = await seenBy(w, determination, "bo");
        return [one.cause?.says.words ?? null, one.causesSaid.length, one.norms[0]?.reads, one.withheld];
      };
      assert.deepEqual(await told(), ["Nobody told the clerk.", 1, "not_followed", false]);
      await w.pass(SECOND);
      await w.done("bo", withdrawEvent, { event: act.event, reason: "It was never signed." });
      assert.deepEqual(await told(), [null, 0, null, true]);
      const { act: shown, stirred } = await seenBy(w, determination, "bo");
      assert.deepEqual([shown.event, shown.withdrawn, stirred.includes("event_moved")], [act.event, true, true]);
    },

  // canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "that the vote which took a rule's adoption back was withdrawn, and brought back, is marked for whoever may see that it did; and the determination stands":
    async (state, env) => {
      const w = world(state, env);
      const { of } = await begun(w);
      const adopted = await norm(w, "LP 202");
      const adopting = await event(w, day("2020-01-01"));
      await adopts(w, adopted, of.office, { event: adopting });
      // The later vote is open to everybody, and a letter of ann's other project alone says what it did.
      const later = await event(w, day("2025-02-03"));
      const { document } = await bring(w, "The later vote takes the first one back.", { limitedTo: [DUES] });
      const fact = await w.done("ann", askForDate, {
        ...{ passage: { document, extent: paragraph(0) }, kind: "meeting", value: day("2025-02-20"), method: "read" },
      } as never);
      const attestation = { datedFact: fact.id, passage: null };
      await w.done("ann", relateEvents, { from: later, to: adopting, kind: "reverses", attestation });
      const first = await determined(w, { ...of, norms: [adopted] });
      const marked = async () => {
        const [ann, bo] = [await seenBy(w, first), await seenBy(w, first, "bo")];
        assert.equal(ann.standing.is, "live");
        return [ann, bo].map(({ norms }) => norms[0]?.changed);
      };
      assert.deepEqual(await marked(), [false, false]);
      await w.pass(SECOND);
      await w.done("ann", withdrawEvent, { event: later, reason: "It was never held." });
      assert.deepEqual(await marked(), [true, false]);
      await w.pass(SECOND);
      assert.equal((await looked(w, first, null, "ann")).ok, true);
      assert.deepEqual(await marked(), [false, false]);
      await w.pass(SECOND);
      await w.done("ann", bringEventBack, { event: later });
      assert.deepEqual(await marked(), [true, false]);
    },
});
