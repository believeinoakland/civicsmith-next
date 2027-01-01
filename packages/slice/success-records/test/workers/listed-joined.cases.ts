// The successes of an event that was joined to another since: by either of the two to who knew both, and as they were
// listed before to who had withdrawn the one.
import assert from "node:assert/strict";
import { askForDate, attest, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who } from "@civicsmith/world";
import { paragraph } from "@civicsmith/world/slice-content";
import { successRecords } from "../../contract.ts";
import { day, event, piece, recorded, stating } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "one of an event is listed by the event that it was joined to since, and by its own id to who had withdrawn it":
    async (state, env) => {
      const w = world(state, env);
      const shown = await piece(w, "The minutes: the lease was put to a vote.");
      const [own, open] = [await event(w, day("2024-06-05")), await event(w, day("2024-06-05"))];
      const paper = await piece(w, "The lease was signed on 5 June 2024.", DUES);
      const passage = { document: paper.document, extent: paragraph(0) };
      const read = { passage, kind: "meeting", value: day("2024-06-05"), method: "read" };
      const { id: datedFact } = await w.done("ann", askForDate, read as never);
      await w.done("ann", attest, { event: own, attestation: { datedFact, passage } } as never);
      await recorded(w, stating({ event: own }, [shown.given]));
      await w.pass(SECOND);
      await w.done("bo", withdrawEvent, { event: own, reason: "I was told otherwise." });
      const listed = async (who: Who, about: string) =>
        (await w.done(who, successRecords, { project: null, about, after: null, limit: 50 })).items.length;
      const before = await listed("bo", own);
      assert.deepEqual([await listed("bo", open), await listed("ann", open)], [0, 0]);
      await w.pass(SECOND);
      // Ann sees both: the one by her paper, the other by what she said.
      await w.done("ann", mergeEvents, { keep: open, absorb: own, reason: "They are one signing." });
      await w.pass(SECOND);
      assert.deepEqual([await listed("bo", own), await listed("ann", open), await listed("ann", own)], [before, 1, 1]);
      assert.equal(await listed("bo", open), 0, "by the other it is listed to him no more than before");
    },
});
