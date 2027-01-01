// By which act an edition went, as the feed tells it to whoever quotes its words.
import assert from "node:assert/strict";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type CasesEnv, caseOf, type Id, newKey, pack, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "the feed tells on what ground an edition was expunged and by whom, and of an order only that it went": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    let n = 0;
    /** Brings in a case of its own, has it expunged and answers whose act the feed then tells. */
    const gone = async (ground: ExpungeGround, by: "ann" | "bo") => {
      n += 1;
      const at = await w.kept(await pack(caseOf({ case: `CASE-2026-4k7m2p9qa3xtn6b${n}` as Id<"CASE"> }), key), key);
      await w.done(by, C.expungeImported, { at, what: { at: "edition" }, ground, reason: "It names a witness." });
      const last = w.changes().at(-1);
      return last?.happened === "expunged" ? last.act : assert.fail("the last that happened is another thing");
    };
    const unlawful = { ground: "unlawful_to_hold" } as const;
    assert.deepEqual(await gone(unlawful, "bo"), { ground: unlawful, by: "bo" });
    w.here.hold = true;
    assert.deepEqual(await gone(unlawful, "ann"), { ground: unlawful, by: "ann" });
    w.here.hold = false;
    const confidential = { ground: "confidential" } as const;
    assert.deepEqual(await gone(confidential, "bo"), { ground: confidential, by: "bo" });
    assert.equal(await gone({ ground: "court_order", order: "No. 12 of 2026" }, "bo"), null);
  },
});
