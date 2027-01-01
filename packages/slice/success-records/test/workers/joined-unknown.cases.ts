// A success about a hidden event, once that was joined to one that everybody sees.
import assert from "node:assert/strict";
import { askForDate, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { readSuccess, successRecords } from "../../contract.ts";
import { day, event, piece, recorded, stating } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:fnwdmj — Success record
  "its matter stays withheld from who didn't know that event, and it isn't listed by the open one": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const shown = await piece(w, "The minutes: the lease was put to a vote.");
    const { document } = await bring(w, "It was signed on 3 June 2024.", { limitedTo: [DUES] });
    const read = { passage: { document, extent: paragraph(0) }, kind: "meeting", value: day("2024-06-03") };
    const { id: datedFact } = await w.done("ann", askForDate, { ...read, method: "read" } as never);
    const { id: hidden } = await w.done("ann", holdEvent, {
      ...{ kind: "award", status: "scheduled", where: null, concerns: [], within: null },
      attestation: { datedFact, passage: null },
    } as never);
    const open = await event(w, day("2024-06-03"));
    const { success } = await recorded(w, stating({ event: hidden }, [shown.given]));
    const told = async (who: Who) => {
      const its = (await w.done(who, readSuccess, { success })).success;
      const by = { project: null, about: open, after: null, limit: 50 };
      return [its.matter, its.withheld, (await w.done(who, successRecords, by)).items.length];
    };
    assert.deepEqual(await told("bo"), [null, true, 0]);
    await w.pass(SECOND);
    await w.done("ann", mergeEvents, { keep: open, absorb: hidden, reason: "They are one signing." });
    await w.pass(SECOND);
    assert.deepEqual(await told("bo"), [null, true, 0]);
    assert.deepEqual(await told("ann"), [{ event: hidden }, false, 1]);
  },
});
