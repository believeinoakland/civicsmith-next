// A taking ends where a member is deactivated in the 24 hours in which it can be stopped before any download.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, HOUR, MINE, member, value, type Who } from "@civicsmith/world";
import {
  agreeToLockedCopies,
  askForLockedCopies,
  HELD_COPIES_PACKAGE,
  stopLockedCopies,
  stopToldFile,
  takingsOf,
  toldFiles,
} from "../../contract.ts";
import { left, lockOf, partFor, placed, world } from "./world.ts";

export const Cases = casesObject({
  // canon:y830vm — An administrator's powers beyond membership, and nothing else
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "it ends for good though they are back, all who were told are told why, and it is asked for anew": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const items = (who: Who) => w.items(who, HELD_COPIES_PACKAGE);
    const codes = async (who: Who) => (await items(who)).map(({ summary }) => summary.code).sort();
    const hold = await placed(w, MINE);
    const agreed = async () => {
      const { taking } = (await w.done("ann", askForLockedCopies, { hold, reason: "Our lawyer needs them." })).taking;
      w.clock.advance(HOUR);
      await w.done("eve", agreeToLockedCopies, { taking, lock: await lockOf(w) });
      return taking;
    };
    const first = await agreed();
    w.clock.advance(HOUR);
    left(w, "dee");
    w.clock.advance(HOUR);
    w.here.members.set("dee", member());

    const [file] = (await w.done("bo", toldFiles, {})).files;
    assert.ok(file !== undefined);
    assert.deepEqual([file.stands, file.may], ["over", { stop: false }]);
    assert.equal(await w.refused("bo", stopToldFile, { file: file.file }), "taking_over");
    assert.equal(await w.refused("eve", stopLockedCopies, { taking: first }), "taking_over");
    assert.deepEqual(await codes("bo"), ["copies_ended", "copies_for_team"]);
    assert.deepEqual(await codes("eve"), ["copies_agreed", "copies_asked", "copies_ended"]);
    for (const secret of [hold, first, MINE, JSON.stringify("dee"), JSON.stringify("ann"), JSON.stringify("eve")])
      assert.ok(!JSON.stringify(await items("bo")).includes(secret), `the items tell ${secret}`);

    // Another departure, after the wait, takes the place of none.
    w.clock.advance(DAY);
    left(w, "dee");
    const given = await partFor(w, "ann", first);
    assert.equal(given.ok ? "given" : given.code, "taking_over");

    // Nobody leaves while the second waits: one who does before it is agreed to, or after the wait, ends nothing.
    left(w, "cy");
    const second = await agreed();
    w.clock.advance(DAY);
    left(w, "bo");
    value(await partFor(w, "ann", second));
    assert.deepEqual(
      (await w.done("ann", takingsOf, { hold })).takings.map(({ stands }) => stands),
      ["open", "over"],
    );
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "it ends by whoever leaves, told of it or not, and who wasn't told learns nothing": async (state, env) => {
    const w = world(state, env);
    // Fay administers too, and has for long, so no other member is told.
    w.here.members.set("fay", member({ administers: true }));
    const hold = await placed(w, MINE);
    const { taking } = (await w.done("ann", askForLockedCopies, { hold, reason: "Our lawyer needs them." })).taking;
    await w.done("eve", agreeToLockedCopies, { taking, lock: await lockOf(w) });
    w.clock.advance(HOUR);
    left(w, "dee");
    const [ended] = (await w.items("fay", HELD_COPIES_PACKAGE)).filter(
      ({ summary }) => summary.code === "copies_ended",
    );
    assert.deepEqual(Object.keys(ended?.summary.values ?? {}).sort(), ["from", "until"]);
    assert.deepEqual(await w.items("bo", HELD_COPIES_PACKAGE), []);
    assert.deepEqual((await w.done("bo", toldFiles, {})).files, []);
  },
});
