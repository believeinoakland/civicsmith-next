// How a determination is marked once the later vote that took back the one by which its rule was adopted is withdrawn, as
// an event recorded by mistake.
import assert from "node:assert/strict";
import { askForDate, bringEventBack, relateEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { adopts, begun, day, determined, event, looked, norm, seenBy } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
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
