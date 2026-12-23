// Being stopped at any instant, overlapping, and what the rest of the team does meanwhile.
import assert from "node:assert/strict";
import { acquireClaim } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type FollowSubject, followReadings, follows, readFollowNow, startFollowing } from "../../contract.ts";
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

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "members who read a follow at once, and its own turn beside them, ask its source once and share the reading": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(DATA, csv);
    const { follow } = await following(w, "ann", permits);
    await w.wake();
    const [ann, bo] = await Promise.all([
      w.done("ann", readFollowNow, { followed: follow }),
      w.done("bo", readFollowNow, { followed: follow }),
      w.fire(),
    ]);
    await w.pass(HOUR);
    assert.equal(ann.reading.reading, bo.reading.reading);
    assert.deepEqual([w.asked.filter((one) => one === DATA).length, (await looksAt(w, follow)).length], [1, 1]);
    const { items } = await w.done("ann", followReadings, { followed: follow, ...paged });
    assert.deepEqual(
      items.map(({ whole }) => whole),
      [true],
    );
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "what a run left when its time was up is taken up by the next, not when each would be asked about again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.scanning = false;
    const made: string[] = [];
    for (let name = 0; name < 12; name += 1) {
      const address = `${SITE}/${name}.csv`;
      w.pages.set(address, csv);
      made.push((await following(w, "ann", { ...permits, address })).follow);
    }
    // Each has waited so long that it would be asked about again by itself only hours from now.
    await w.wake();
    await w.pass(6 * HOUR);
    const settled = () =>
      Number(
        w.state.storage.sql.exec("SELECT COUNT(*) AS n FROM corpus__slice_following__look WHERE settled = 1").one().n,
      );
    assert.equal(settled(), 0);
    w.here.scanning = true;
    // Each look settled takes the whole of a run's time.
    const now = w.clock.now.bind(w.clock);
    let counted = 0;
    w.clock.now = () => {
      if (settled() > counted) {
        counted = settled();
        w.clock.advance(MINUTE);
      }
      return now();
    };
    await w.pass(2 * HOUR);
    assert.deepEqual([made.length, settled()], [12, 12]);
  },

  // canon:7mrdfh — A follow may carry an end date, after which it ends by itself
  "a body followed anew after its last day passed is read over the period now asked": async (state, env) => {
    const w = await world(state, env, { appetite: 1 });
    const body = await entity(w, "body", "The Council", "1");
    const of = (from: string): FollowSubject => ({ of: "body", body, period: { from, until: null } });
    for (const from of ["2026-12-01", "2025-01-01"]) {
      w.pages.set(lists.meetings("1", from), rows());
      w.pages.set(lists.matters("1", from), rows());
    }
    w.pages.set(lists.seats("1"), rows());
    const { follow } = await following(w, "ann", of("2026-12-01"), { until: "2026-12-22" });
    const [held] = (await w.done("ann", follows, { which: "all", of: null, project: null, about: null, ...paged }))
      .items;
    assert.equal(held?.until?.day, "2026-12-22");
    // The first of its lists is asked as its last day ends, in the team's zone.
    w.clock.advance(Date.UTC(2026, 11, 23, 8, 0) - w.clock.now() - 30_000);
    await w.done("ann", readFollowNow, { followed: follow });
    await w.pass(MINUTE);
    const again = await following(w, "ann", of("2025-01-01"));
    assert.equal(again.follow, follow);
    await w.wake();
    await w.pass(2 * HOUR);
    const made = await readings(w, follow);
    assert.deepEqual(
      made.map(({ whole, settled }) => [whole, settled !== null]),
      [
        [false, true],
        [true, true],
      ],
    );
    assert.ok(
      w.asked.includes(lists.meetings("1", "2025-01-01")) && w.asked.includes(lists.matters("1", "2025-01-01")),
    );
    assert.ok(!w.asked.includes(lists.matters("1", "2026-12-01")), "what the first had left is not asked");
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
