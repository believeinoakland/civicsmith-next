// Why a taking was asked for, removed for good.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE } from "@civicsmith/world";
import { askForLockedCopies, expungeFromTaking, HELD_COPIES_PACKAGE, openTakings } from "../../contract.ts";
import { placed, world } from "./world.ts";

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "the reason goes on the three grounds that no hold stops, and who asked and when stays": async (state, env) => {
    const w = world(state, env);
    const hold = await placed(w, MINE);
    const reason = "Jo Marsh told our lawyer.";
    const { taking } = (await w.done("ann", askForLockedCopies, { hold, reason })).taking;
    const unlawful = { ground: "unlawful_to_hold" } as const;
    assert.equal(await w.refused("bo", expungeFromTaking, { taking, ground: unlawful }), "taking_unknown");
    assert.equal(
      await w.refused("ann", expungeFromTaking, { taking, ground: { ground: "confidential" } }),
      "hold_in_place",
    );
    // Once more changes nothing.
    for (const _ of [1, 2])
      assert.deepEqual(await w.done("eve", expungeFromTaking, { taking, ground: unlawful }), { expunged: true });
    const [left] = (await w.done("eve", openTakings, {})).takings;
    assert.deepEqual([left?.stands, left?.asked.by, left?.asked.reason], ["asked", "ann", null]);
    assert.deepEqual(w.keeps(HELD_COPIES_PACKAGE, "Jo Marsh"), []);
  },
});
