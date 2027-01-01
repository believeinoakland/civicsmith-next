// What becomes of a frozen table of acts once one of them was withdrawn, as an event recorded by mistake.
import assert from "node:assert/strict";
import { withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { freezeUses, readTable } from "../../contract.ts";
import { heldUses, looked, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a frozen table of acts is read as it was once an act in it was withdrawn": async (s) => {
    const w = await world(s);
    const { events } = await heldUses(w, ["waiver"]);
    const uses = { powers: null, office: null, from: null, to: null, classBy: null, focus: null };
    const { key } = (await wrote(w, freezeUses, uses)).table;
    const rows = async () =>
      (await looked(w, readTable, { table: key, after: null, limit: 50 })).rows.items.map(({ cells }) => cells);
    const before = await rows();
    assert.equal(before.length, 1);
    const [used = assert.fail("the power was used")] = events;
    await wrote(w, withdrawEvent, { event: used.id, reason: "I read the wrong line." });
    assert.deepEqual(await rows(), before);
  },
});
