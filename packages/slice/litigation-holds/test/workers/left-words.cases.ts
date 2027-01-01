// When each package is asked to take what a hold kept of an AI's words: never while a hold stands or can't be told, and a
// day after the last one ended.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DAY, HOUR, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { registerLeftWordsTakers } from "../../contract.ts";
import { leftWordsConsumer } from "../../src/left-words.ts";
import { State } from "../../src/state.ts";
import { holdsOf, placed, release, world } from "./world.ts";

/** What stands in for a package that kept so many: how often it was asked, and whether it fails. */
const keeper = (left: number) => {
  const one = {
    left,
    asked: 0,
    fails: false,
    take: (_hold: unknown, most: number) => {
      one.asked += 1;
      if (one.fails) throw new Error("they could not be taken");
      const taken = Math.min(one.left, most);
      one.left -= taken;
      return taken;
    },
  };
  return one;
};
/** When the instance is to be woken for it. */
const wake = (w: World) => leftWordsConsumer(State.of(holdsOf(w))).wake(at(w.clock.now()));
const onTips = { project: TIPS } as const;

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:18xbfb — An idle instance holds no alarm and spends nothing
  "what a hold kept is taken a day after the last of all holds ended, batch by batch, and then on a firing that comes anyway":
    async (state, env) => {
      const w = world(state, env);
      const one = keeper(45);
      value(registerLeftWordsTakers(holdsOf(w), () => [one]));
      const [first, second] = [await placed(w, onTips), await placed(w, onTips)];
      await release(w, first);
      await w.pass(2 * DAY);
      assert.deepEqual([one.asked, wake(w)], [0, null], "the second stands");
      await release(w, second);
      assert.equal(wake(w), at(w.clock.now() + DAY));
      await w.pass(12 * HOUR);
      const anew = await placed(w, onTips);
      await w.pass(DAY);
      assert.deepEqual([one.asked, wake(w)], [0, null], "one was begun anew before the day");
      await release(w, anew);
      await w.pass(DAY - SECOND);
      assert.equal(one.asked, 0);
      await w.pass(SECOND);
      assert.deepEqual([one.left, one.asked, wake(w)], [0, 3, null]);

      await w.settle();
      assert.equal(one.asked, 3);
      w.clock.advance(DAY);
      await w.settle();
      assert.equal(one.asked, 4);
    },

  // canon:gcrkad — A consumer whose wake does not advance and is already past is held
  // canon:e30e18 — A consumer that throws is reported under its own name, and every other consumer still runs
  "where the hold can't be told nobody is asked, one that fails stops no other, and each is tried again a day later":
    async (state, env) => {
      const w = world(state, env);
      const [one, other] = [keeper(5), keeper(5)];
      value(registerLeftWordsTakers(holdsOf(w), () => [one, other]));
      const hold = await placed(w, onTips);
      await release(w, hold);
      w.here.hold = null;
      await w.pass(DAY);
      assert.deepEqual([one.asked, other.asked, wake(w)], [0, 0, at(w.clock.now() + DAY)]);
      w.here.hold = false;
      one.fails = true;
      await assert.rejects(w.pass(DAY), /a consumer threw/);
      assert.deepEqual([one.asked, other.left, wake(w)], [1, 0, at(w.clock.now() + DAY)]);
      one.fails = false;
      await w.pass(DAY);
      assert.deepEqual([one.left, one.asked, other.asked, wake(w)], [0, 2, 2, null]);
    },
});
