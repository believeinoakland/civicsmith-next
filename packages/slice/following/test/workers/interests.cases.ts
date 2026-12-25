// The watched imports of a project's stated interest: read each week by whoever keeps them, under the turns and the
// pause that follows have, and told to their project once.
import assert from "node:assert/strict";
import type { PublicAddress } from "@civicsmith/intake-fetch";
import { pauseFetching, resumeFetching } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  followLooks,
  type InterestRead,
  type InterestSource,
  interestTurns,
  registerInterestSource,
  type StatedInterest,
} from "../../contract.ts";
import { mandateOf, seenBy } from "../../src/readers.ts";
import { FollowingState } from "../../src/state.ts";
import { actor, at, DAY, HOUR, id, SITE, TIPS, WEEK, type World, world } from "./support.ts";

/** Has a package above keep one interest, answering each reading as the case has it. */
function keep(w: World, answers: readonly InterestRead[], given: Partial<StatedInterest> = {}) {
  const read: string[] = [];
  const stated: StatedInterest = {
    interest: id("RIMP-1"),
    project: TIPS,
    behind: { member: actor("ann"), since: at(w.clock.now()), active: true },
    every: "weekly",
    until: null,
    ...given,
  };
  const all = [stated];
  const source: InterestSource = {
    standing: (after) => (after === null ? all : []),
    read: async (_ctx, interest) => {
      read.push(interest);
      return answers[read.length - 1] ?? { came: "unchanged" };
    },
    covers: (_interest, address) => address.startsWith(`${SITE}/register/`),
    rowsOf: followLooks as never,
  };
  assert.equal(registerInterestSource(w.following, source).ok, true);
  assert.equal(registerInterestSource(w.following, source).ok, false);
  return { read, all, stated };
}
const told = async (w: World, who: "ann" | "bo" | "cy") =>
  (await w.items(who)).filter(({ kind }) => String(kind.name) === "follow_changed").map(({ summary }) => summary);

export const Cases = casesObject({
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  // canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
  "a stated interest is read each week, gone on with until it is whole, and what it found is told its project once":
    async (state, env) => {
      const w = await world(state, env);
      const rows = { added: 3, changed: 1, gone: 0, notFound: 0 };
      const { read, all, stated } = keep(w, [
        { came: "going_on" },
        { came: "read", reading: "R-1", rows },
        { came: "read", reading: "R-2", rows: { added: 0, changed: 0, gone: 0, notFound: 0 } },
        { came: "cut" },
        { came: "read", reading: "R-4", rows: { added: 0, changed: 0, gone: 2, notFound: 0 } },
      ]);
      await w.wake();
      await w.pass(DAY);
      assert.deepEqual(read, [], "the import itself was read as it was stated");
      const turn = interestTurns(w.following)(stated.interest);
      assert.deepEqual([turn.runs, turn.next], [true, "2026-12-29T09:30:00.000Z"]);
      await w.pass(WEEK);
      assert.deepEqual(read, ["RIMP-1", "RIMP-1"]);
      const expected = {
        code: "rows_changed",
        values: { reading: "R-1", added: 3, removed: 0, changed: 1, undetermined: 0 },
      };
      assert.deepEqual([await told(w, "bo"), await told(w, "cy")], [[expected], []]);
      await w.pass(WEEK);
      assert.equal(read.length, 3);
      assert.equal((await told(w, "ann")).length, 1);
      await w.pass(WEEK);
      assert.deepEqual([read.length, (await told(w, "ann")).length], [4, 1], "a reading cut tells of nothing");
      await w.pass(WEEK);
      assert.deepEqual([read.length, (await told(w, "ann")).length], [5, 2], "and its next turn comes a week later");
      all.length = 0;
      await w.pass(2 * WEEK);
      assert.equal(read.length, 5);
      assert.deepEqual(interestTurns(w.following)(stated.interest), { next: null, runs: false, why: ["ended"] });
    },

  // canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
  // canon:rsmtt6 — The instance fetches only what the record's own state authorizes
  "an interest waits out the pause and its member's leaving, and may fetch only what its keeper says it covers": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { read, stated } = keep(w, []);
    await w.wake();
    await w.pass(HOUR);
    await w.done("ada", pauseFetching, { reason: "the county asked us to wait" });
    const turns = interestTurns(w.following);
    const why = () => {
      const turn = turns(stated.interest);
      return turn.runs ? [] : turn.why;
    };
    assert.deepEqual(why(), ["fetching_paused"]);
    await w.pass(WEEK);
    assert.deepEqual(read, []);
    await w.done("ada", resumeFetching, {} as never);
    w.here.left.add("ann");
    assert.deepEqual(why(), ["member_gone"]);
    w.here.closed.add(TIPS);
    assert.deepEqual(why(), ["member_gone", "project_deactivated"]);
    w.here.left.clear();
    w.here.closed.clear();
    await w.wake();
    await w.pass(HOUR);
    assert.deepEqual(read, ["RIMP-1"]);

    const own = FollowingState.of(w.following);
    const mandate = mandateOf(own)(await w.as("scheduler"), stated.interest);
    const covers = (address: string) =>
      mandate?.covers(address as PublicAddress, "directly" as never, "capture") ?? null;
    assert.deepEqual([covers(`${SITE}/register/2026.csv`), covers(`${SITE}/other.csv`)], [true, false]);
    assert.equal(
      mandateOf(own)(await w.as("ann"), stated.interest),
      null,
      "a member reads it again by its keeper's act",
    );
    assert.deepEqual(
      [seenBy(own)(await w.as("bo"), stated.interest), seenBy(own)(await w.as("cy"), stated.interest)],
      [true, false],
    );
  },
});
