// Being stopped at any instant, overlapping, and what the rest of the team does meanwhile.
import assert from "node:assert/strict";
import { acquireClaim } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type FollowSubject, follows, startFollowing } from "../../contract.ts";
import { lists, meeting, rows, seat } from "./pages.ts";
import {
  actor,
  DAY,
  entity,
  following,
  HOUR,
  looksAt,
  MINUTE,
  paged,
  readings,
  SITE,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const DATA = `${SITE}/permits.csv`;
const permits: FollowSubject = { of: "dataset", address: DATA, key: "number" };
const csv = { type: "text/csv", body: "number\n1\n" };
/** Writes to one of following's tables as a program stopped in the middle would have left it. */
const left = (w: World, table: string, change: string): void =>
  void w.state.storage.sql.exec(change.replaceAll("TABLE", `corpus__slice_following__${table}`));

export const Cases = casesObject({
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  // canon:amzw46 — A claim carries its time and expires by itself
  "a turn another run holds is left to it, and taken once that claim has expired": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(DATA, csv);
    const { follow } = await following(w, "ann", permits);
    value(acquireClaim(w.start.store, `read:${follow}`, actor("a stopped run"), 15 * MINUTE));
    await w.wake();
    await w.pass(10 * MINUTE);
    assert.deepEqual(await looksAt(w, follow), []);
    await w.pass(20 * MINUTE);
    assert.equal((await looksAt(w, follow)).length, 1);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:rmtktn — The consequences of a change are written before the record of the change
  "handing on that was stopped before it was marked done is done again, and writes nothing twice": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const body = await entity(w, "body", "The Council", "1");
    await entity(w, "person", "Carroll Fife", "734");
    const from = "2026-12-01";
    w.pages.set(lists.meetings("1", from), rows(meeting(9500, 1, "2027-01-06")));
    w.pages.set(lists.items(9500), rows());
    w.pages.set(lists.matters("1", from), rows());
    w.pages.set(lists.seats("1"), rows(seat(1, 1, 734, "2023-01-03", "2027-01-04")));
    const { follow } = await following(w, "ann", { of: "body", body, period: { from, until: null } });
    await w.wake();
    await w.pass(2 * HOUR);
    const [first] = await readings(w, follow);
    assert.deepEqual(first?.handed, { written: 1, moved: 0, lines: 1, leftOut: 0 }, JSON.stringify(first));
    left(w, "handed", "DELETE FROM TABLE");
    left(w, "reading", `UPDATE TABLE SET settled = NULL, hand_ms = ${w.clock.now()}`);
    await w.wake();
    await w.settle();
    const [again] = await readings(w, follow);
    assert.deepEqual([again?.settled !== null, again?.handed?.written, again?.handed?.lines], [true, 0, 0]);
  },

  // canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
  "a follow of a project that was closed is not read, and is again once the project is open": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(DATA, csv);
    const { follow } = await following(w, "ann", permits, { project: TIPS });
    w.here.closed.add(TIPS);
    await w.wake();
    await w.pass(2 * DAY);
    const [held] = (await w.done("ann", follows, { which: "all", of: null, project: null, about: null, ...paged }))
      .items;
    assert.ok(held?.running.runs === false && held.running.why.includes("project_deactivated"));
    assert.deepEqual(await readings(w, follow), []);
    w.here.closed.delete(TIPS);
    await w.pass(DAY + HOUR);
    await w.wake();
    await w.pass(HOUR);
    assert.equal((await readings(w, follow)).length, 1);
  },

  "following started twice over the same packages is refused, naming the package": async (state, env) => {
    const w = await world(state, env);
    const again = startFollowing(w.start) as { readonly ok: false; readonly code: string; readonly package?: string };
    assert.deepEqual(
      [again.ok, again.code, again.package],
      [false, "registration_refused", "@civicsmith/intake-fetch"],
    );
  },
});
