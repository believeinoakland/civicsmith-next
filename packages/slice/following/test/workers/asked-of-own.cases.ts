// A member's own follow and proposal, where they were told of a dispute: whoever removes the words is asked first whether
// they bear on that.
import assert from "node:assert/strict";
import { isLocked, type LockAsked, type LockJudged, registerLocks } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptFollow, expungeFollowWords, FOLLOWING_PACKAGE, proposeFollow } from "../../contract.ts";
import { MINE, OPEN_DAILY, value, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "words of a member's own matter wait for what they say of a dispute, and go for good where they don't bear on that":
    async (state, env) => {
      const w = world(state, env);
      const held = async (why: string, key: string) => {
        const subject = { of: "dataset", address: "https://data.example.gov/vendors.csv", key } as const;
        const proposal = { subject, settings: OPEN_DAILY, project: MINE, until: null, why };
        const done = await w.done("ann", proposeFollow, { request: null, proposal });
        return done.proposal ?? assert.fail("nothing was held");
      };
      const taken = { uptake: "as_proposed" } as const;
      const proposal = await held("A clerk whispered of it.", "id");
      const { follow } = await w.done("ann", acceptFollow, { proposal, taken });
      const open = await held("A neighbour whispered of it.", "vendor_id");
      const asked: LockAsked[] = [];
      let hasAnswered = false;
      // As `slice/litigation-holds` judges what is its owner's alone: one given no ground is a schedule's, and is locked.
      const judge = async (one: LockAsked): Promise<LockJudged> => {
        asked.push(one);
        return one.ground === null ? "locked" : hasAnswered ? "free" : "unknown";
      };
      value(registerLocks(w.store, judge));
      const own = [
        { item: { follow }, words: "clerk" },
        { item: { proposal: open }, words: "neighbour" },
      ] as const;
      const ground = { ground: "confidential" } as const;
      for (const { item, words } of own) {
        assert.equal(await w.refused("ann", expungeFollowWords, { item, ground }), "hold_unknown");
        assert.equal(w.keeps(FOLLOWING_PACKAGE, words).length, 1);
      }

      hasAnswered = true;
      for (const { item, words } of own) {
        await w.done("ann", expungeFollowWords, { item, ground });
        assert.deepEqual(w.keeps(FOLLOWING_PACKAGE, words), []);
      }
      assert.equal(isLocked(w.holds(FOLLOWING_PACKAGE).store, null), false);
      assert.ok(asked.every((one) => one.ground === "confidential"));
    },
});
