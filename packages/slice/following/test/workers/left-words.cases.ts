// What a hold elsewhere in the team kept of what an AI proposed to follow, once a member who isn't told it removed what
// they are told: it goes for good once none stands, and nobody who isn't told it can tell the day. Bo and Cy, once blind,
// aren't; Ann is.
import assert from "node:assert/strict";
import { askHold, tombstones } from "@civicsmith/kernel-store";
import { addIdentifier } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptFollow,
  declineFollow,
  expungeFollowWords,
  FOLLOWING_PACKAGE,
  type FollowProposal,
  type FollowWordsItem,
  followHistory,
  openFollowProposals,
  proposeFollow,
} from "../../contract.ts";
import { entity, OPEN_DAILY, TIPS, type Who, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:m3nb22 — A count is a disclosure
  "what a hold kept of what an AI proposed to follow goes once none stands, by whichever act it was left, and whoever isn't told it reads the same before":
    async (state, env) => {
      const w = await world(state, env);
      w.here.projects.get(TIPS)?.joined.add("cy");
      const body = await entity(w, "body", "The city council");
      await w.done("ann", addIdentifier, { entity: body, space: "body", value: "B-12", valid: null, basis: null });
      const council = (why: string): FollowProposal => ({
        subject: { of: "body", body, period: { from: "2026-01-01", until: null } },
        ...{ settings: OPEN_DAILY, project: TIPS, until: null, why },
      });
      /** Has the AI propose it, a member set that aside, and Ann take it up, all as one follow. */
      const taken = async (why: string, who: Who, reason: string, instead: string | null) => {
        w.clock.advance(1000);
        const sent = { request: null, proposal: council(why) };
        const id = (await w.done({ ai: "ann", over: TIPS }, proposeFollow, sent)).proposal ?? assert.fail("not held");
        await w.done(who, declineFollow, { proposal: id, reason });
        const uptake =
          instead === null
            ? ({ uptake: "as_proposed" } as const)
            : ({ uptake: "edited", content: council(instead) } as const);
        return { id, follow: (await w.done("ann", acceptFollow, { proposal: id, taken: uptake })).follow };
      };
      // Why the first was proposed Ann leaves as it was, so it is hers; for the others she says something else.
      const { id: named, follow } = await taken("Zanzibar asked.", "cy", "Zanzibar is late.", null);
      const { id: beneath } = await taken("Zanzibar again.", "cy", "Zanzibar did not.", "It is due.");
      const { id: beside, follow: same } = await taken("Zanzibar once more.", "bo", "It came late.", "It is due.");
      assert.equal(same, follow);

      const told = async (who: Who) =>
        (await w.done(who, openFollowProposals, { request: null, after: null, limit: 50, aside: true })).items.map(
          (one) => [one.id, one.proposal.why, one.aside?.reason ?? null, one.taken?.by ?? null],
        );
      const removes = (who: Who, item: FollowWordsItem) =>
        w.refused(who, expungeFollowWords, { item, ground: { ground: "confidential" } });
      w.here.blind.add("bo").add("cy");
      assert.deepEqual(await told("cy"), [
        [beside, "", null, "ann"],
        [beneath, "", "Zanzibar did not.", "ann"],
        [named, "Zanzibar asked.", "Zanzibar is late.", "ann"],
      ]);

      w.here.hold = "elsewhere";
      assert.equal(await removes("bo", { proposal: named }), "accepted");
      // Of the second Bo is told no word, and no line of the history says that he removed any: the tombstone alone.
      assert.equal(await removes("bo", { follow }), "accepted");
      assert.deepEqual(w.keeps(FOLLOWING_PACKAGE, "It came late."), []);
      const gone = [beside, beneath, named].map((id) => [id, "", null, "ann"]);
      /** What those who aren't told it read and may do: as of what is gone. */
      const reads = async () => {
        for (const who of ["bo", "cy"] as const) {
          assert.deepEqual(await told(who), gone);
          for (const item of [{ proposal: named }, { proposal: beneath }, { follow }])
            assert.equal(await removes(who, item), "nothing_to_expunge");
        }
        const { items } = await w.done("cy", followHistory, { followed: follow, after: null, limit: 20 });
        return items.map(({ did }) => did);
      };
      const before = await reads();
      assert.deepEqual(before, ["taken_up", "taken_up", "made"]);
      assert.deepEqual(await told("ann"), [
        [beside, "Zanzibar once more.", null, "ann"],
        [beneath, "Zanzibar again.", "Zanzibar did not.", "ann"],
        [named, "", "Zanzibar is late.", "ann"],
      ]);

      w.here.hold = false;
      const { store } = w.holds(FOLLOWING_PACKAGE);
      const takes = () => askHold(store, { form: "whole" }, (hold) => w.takerOf(FOLLOWING_PACKAGE)(hold, 20));
      assert.deepEqual([await takes(), await takes()], [3, 0]);
      assert.deepEqual(w.keeps(FOLLOWING_PACKAGE, "Zanzibar"), []);
      assert.deepEqual(await reads(), before);
      assert.deepEqual(await told("ann"), gone);
      const last = tombstones(store, 0, 100).tombstones.slice(-3);
      assert.deepEqual(
        last.map(({ by, ground }) => [by, ground.ground]),
        [...Array(3)].map(() => ["bo", "confidential"]),
      );
    },
});
