// What a success tells once what was recorded of its event was withdrawn as a mistake.
import assert from "node:assert/strict";
import { askForDate, attest, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND } from "@civicsmith/world";
import { paragraph } from "@civicsmith/world/slice-content";
import { readSuccess } from "../../contract.ts";
import { day, event, piece, recorded, stating } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:m3nb22 — A count is a disclosure
  "that something of its event was withdrawn is told under a success to whoever could see that, and to no other":
    async (state, env) => {
      const w = world(state, env);
      const shown = await piece(w, "The minutes: the lease was put to a vote.");
      // The one day, by what ann said, which everybody sees, and by a paper of her other project.
      const act = await event(w, day("2024-06-05"));
      const paper = await piece(w, "The lease was signed on 5 June 2024.", DUES);
      const passage = { document: paper.document, extent: paragraph(0) };
      const read = { passage, kind: "meeting", value: day("2024-06-05"), method: "read" };
      const { id: datedFact } = await w.done("ann", askForDate, read as never);
      await w.done("ann", attest, { event: act, attestation: { datedFact, passage } } as never);
      const { success: first } = await recorded(w, stating({ event: act }, [shown.given]));
      const told = async (success: string) =>
        Promise.all(
          (["ann", "bo"] as const).map(async (who) => (await w.done(who, readSuccess, { success })).success.stirred),
        );
      assert.deepEqual(await told(first), [[], []]);
      await w.pass(SECOND);
      await w.done("bo", withdrawEvent, { event: act, reason: "I was told otherwise." });
      assert.deepEqual(await told(first), [["flagged"], ["flagged"]]);

      // Another of hers in its place settles it, and then what the paper says is withdrawn too, which he never saw.
      const again = { ...stating({ event: act }, [shown.given]), replaces: { success: first, why: "Anew." } };
      const { success: second } = await recorded(w, again);
      assert.deepEqual(await told(second), [[], []]);
      await w.pass(SECOND);
      await w.done("ann", withdrawEvent, { event: act, reason: "The paper is of another lease." });
      assert.deepEqual(await told(second), [["flagged"], []]);
    },
});
