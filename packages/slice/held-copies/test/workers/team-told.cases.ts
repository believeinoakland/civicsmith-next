// Every member is told of a file for a lawyer where nobody else would be, and nothing of whose acts it came by.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, MINE, member, value } from "@civicsmith/world";
import {
  agreeToLockedCopies,
  askForLockedCopies,
  HELD_COPIES_PACKAGE,
  openTakings,
  stopLockedCopies,
} from "../../contract.ts";
import { began, lockOf, partFor, placed, world } from "./world.ts";

export const Cases = casesObject({
  // canon:y830vm — An administrator's powers beyond membership, and nothing else
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "as the last other administrator of long standing goes, every member is told when it can be downloaded, and a new one doesn't hinder it":
    async (state, env) => {
      const w = world(state, env);
      const on = (name: string, administers: boolean) => w.here.members.set(name, member({ administers }));
      const told = async () => (await w.items("bo", HELD_COPIES_PACKAGE)).map(({ summary }) => summary.code).sort();
      on("fay", true);
      // Cy is made an administrator only just before.
      on("cy", true);
      began(w, "cy", w.clock.now());
      const hold = await placed(w, MINE);
      const { taking } = (await w.done("ann", askForLockedCopies, { hold, reason: "Our lawyer needs them." })).taking;
      await w.done("eve", agreeToLockedCopies, { taking, lock: await lockOf(w) });
      assert.deepEqual(await told(), []);

      on("fay", false);
      assert.deepEqual(await told(), ["copies_for_team"]);
      const items = await w.items("bo", HELD_COPIES_PACKAGE);
      for (const secret of [hold, taking, MINE, "Our lawyer", JSON.stringify("ann"), JSON.stringify("eve")])
        assert.ok(!JSON.stringify(items).includes(secret), `the item tells ${secret}`);
      assert.deepEqual((await w.done("bo", openTakings, {})).takings, []);
      assert.equal(await w.refused("bo", stopLockedCopies, { taking }), "taking_unknown");

      // Once a download was made while it was so, it stays told, though fay is back.
      w.clock.advance(DAY);
      value(await partFor(w, "ann", taking));
      on("fay", true);
      assert.deepEqual(await told(), ["copies_for_team"]);
      await w.done("eve", stopLockedCopies, { taking });
      assert.deepEqual(await told(), ["copies_for_team", "copies_for_team_stopped"]);
    },
});
