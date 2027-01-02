// Every member is told of a file for a lawyer where nobody else would be, and nothing of whose acts it came by.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, MINE, member, value, type Who } from "@civicsmith/world";
import {
  agreeToLockedCopies,
  askForLockedCopies,
  HELD_COPIES_PACKAGE,
  openTakings,
  stopLockedCopies,
  stopToldFile,
  toldFiles,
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

  // canon:y830vm — An administrator's powers beyond membership, and nothing else
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "each member who is told can stop it, once for a hold, and learns by it neither the hold nor the two": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const hold = await placed(w, MINE);
    const agreed = async () => {
      const { taking } = (await w.done("ann", askForLockedCopies, { hold, reason: "Our lawyer needs them." })).taking;
      await w.done("eve", agreeToLockedCopies, { taking, lock: await lockOf(w) });
      return taking;
    };
    const told = async (who: Who) => (await w.done(who, toldFiles, {})).files;
    const first = await agreed();
    const [file] = await told("bo");
    assert.ok(file !== undefined);
    assert.deepEqual([file.stands, file.may], ["agreed", { stop: true }]);
    // By its own id alone, and to nobody who has a part in it.
    assert.equal(await w.refused("bo", stopToldFile, { file: first }), "told_file_unknown");
    assert.equal(await w.refused("eve", stopToldFile, { file: file.file }), "told_file_unknown");
    assert.deepEqual(await told("eve"), []);

    const answer = await w.done("bo", stopToldFile, { file: file.file });
    assert.deepEqual([answer.file.stands, answer.file.may], ["stopped", { stop: false }]);
    for (const secret of [hold, first, MINE, JSON.stringify("ann"), JSON.stringify("eve")])
      assert.ok(!JSON.stringify(answer).includes(secret), `the answer tells ${secret}`);
    const [step] = (await w.items("eve", HELD_COPIES_PACKAGE)).filter(
      ({ summary }) => summary.code === "copies_stopped",
    );
    assert.deepEqual(step?.summary.values, { by: "bo" });
    assert.equal(await w.refused("cy", stopToldFile, { file: file.file }), "taking_over");

    // Asked for again, it is told again: bo can't stop it a second time, and cy can.
    await agreed();
    const [again] = await told("bo");
    assert.ok(again !== undefined && again.file !== file.file);
    assert.deepEqual([again.stands, again.may], ["agreed", { stop: false }]);
    assert.equal(await w.refused("bo", stopToldFile, { file: again.file }), "stopped_once");
    assert.equal((await w.done("cy", stopToldFile, { file: again.file })).file.stands, "stopped");
  },
});
