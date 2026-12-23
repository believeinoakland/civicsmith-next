// What following holds in a copy put back: every row as it was, and what was under way as the copy was taken let go of
// and gone on with.
import assert from "node:assert/strict";
import { captureRebuild } from "@civicsmith/intake-capture";
import * as kernelStore from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  FOLLOWING_PACKAGE,
  type FollowSubject,
  flagSecondLook,
  followHistory,
  followingRebuild,
  follows,
  markWatched,
  secondLooks,
  watchMarks,
} from "../../contract.ts";
import { DAY, found, following, HOUR, looksAt, paged, readings, SITE, type World, world } from "./support.ts";

const DATA = `${SITE}/permits.csv`;
const AWAY = `${SITE}/away.csv`;
const dataset = (address: string): FollowSubject => ({ of: "dataset", address, key: "number" });
const own = (table: string) => `corpus/slice-following/${table}`;

export const Cases = casesObject({
  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:25nyjs — A watch mark is read back only to the member who set it
  "in a copy put back every follow stands as it stood, and what waited for a capture is let go of and gone on with":
    async (state, env) => {
      const old = await world(state, env);
      const serve = (w: World, away: boolean) => {
        w.pages.set(DATA, { type: "text/csv", body: "number\n1\n" });
        w.pages.set(AWAY, away ? "browser absent" : { type: "text/csv", body: "number\n2\n" });
      };
      serve(old, true);
      const read = (await following(old, "ann", dataset(DATA))).follow;
      const waits = (await following(old, "ann", dataset(AWAY))).follow;
      await old.wake();
      await old.pass(HOUR);
      assert.deepEqual(await found(old, waits), ["waiting"]);
      const item = { kind: "follow", id: read };
      await old.done("ann", markWatched, { item, on: true });
      await old.done("ann", flagSecondLook, { item, note: "Is this the right list?" });
      const told = async (w: World) => [
        await looksAt(w, read),
        await readings(w, read),
        (await w.done("ann", followHistory, { followed: read, ...paged })).items,
        (await w.done("ann", secondLooks, { item: null, open: true, ...paged })).items,
      ];
      const before = await told(old);

      const copy = takeCopy(kernelStore, state, old.store, FOLLOWING_PACKAGE.name);
      await state.storage.deleteAll();
      const w = await world(state, env);
      w.clock.advance(2 * HOUR);
      serve(w, false);
      putBack(kernelStore, w.store, FOLLOWING_PACKAGE.name, copy);
      const differ = () => differing(state, copy).filter((table) => table.startsWith(own("")));
      // Neither a member's marks, nor a capture under way, nor how far a feed was read leaves with a copy.
      assert.deepEqual(differ().sort(), ["mark", "open", "reached"].map(own));
      rebuilt(captureRebuild(w.capturing));
      rebuilt(followingRebuild(w.following));
      const once = JSON.stringify(differing(state, copy));
      rebuilt(followingRebuild(w.following));
      assert.equal(JSON.stringify(differing(state, copy)), once, "done again, it comes to the same");
      assert.deepEqual(await told(w), before);
      assert.deepEqual((await w.done("ann", watchMarks, paged)).items, []);
      assert.deepEqual((await looksAt(w, waits))[0]?.found, { found: "not_sent", why: "act_not_in_force" });

      // What a member's browser presents doesn't leave with a copy, and is read again at an act of theirs.
      await following(w, "ann", dataset(`${SITE}/none.csv`));
      await w.wake();
      await w.pass(HOUR);
      assert.equal((await found(w, waits)).at(-1), "first");
      await w.pass(DAY);
      const { items } = await w.done("ann", follows, { which: "all", of: null, project: null, about: null, ...paged });
      assert.ok(items.filter(({ follow }) => follow === read)[0]?.running.runs);
    },
});
