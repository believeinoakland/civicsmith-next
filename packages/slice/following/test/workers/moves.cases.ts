// What moves a follow: the table at `FollowState`, walked, and what each move leaves in its history.
import assert from "node:assert/strict";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changeFollow,
  FOLLOWING_PACKAGE,
  type FollowEntry,
  followHistory,
  followSubject,
  follows,
  setFollowEnd,
  stopFollow,
  takeOverFollow,
} from "../../contract.ts";
import { DAY, OPEN_DAILY, TIPS, type Who, type World, world } from "./world.ts";

const PERMITS = "https://records.example.gov/permits";
const REGISTER = { of: "register", address: PERMITS, about: null } as const;
/** The day the cases begin on, where the team is, and those after it. */
const TODAY = "2026-12-22";
const LATER = "2026-12-24";

const asked = (project: string | null = null, until: string | null = null) => ({
  subject: REGISTER,
  settings: OPEN_DAILY,
  project,
  until,
});
const historyOf = async (w: World, followed: string, who: Who = "ann"): Promise<readonly FollowEntry[]> =>
  (await w.done(who, followHistory, { followed, after: null, limit: 50 })).items;
const did = async (w: World, followed: string) => (await historyOf(w, followed)).map((entry) => entry.did).reverse();
const readOne = async (w: World, follow: string, who: Who = "ann") => {
  const { items } = await w.done(who, follows, {
    which: "all",
    of: null,
    project: null,
    about: null,
    after: null,
    limit: 9,
  });
  return items.find((one) => one.follow === follow) ?? assert.fail("the follow isn't listed");
};
const change = async (w: World, follow: string, who: Who = "ann") =>
  w.ask(who, changeFollow, {
    follow,
    version: (await readOne(w, follow)).version,
    subject: REGISTER,
    settings: { ...OPEN_DAILY, every: "weekly" },
  });

/** A follow in each state, as acts and time alone bring it there. */
const inState = {
  standing: async (w: World) => (await w.done("ann", followSubject, asked())).follow.follow,
  stopped: async (w: World) => {
    const { follow } = (await w.done("ann", followSubject, asked())).follow;
    await w.done("ann", stopFollow, { follow, reason: null });
    return follow;
  },
  ended: async (w: World) => {
    const { follow } = (await w.done("ann", followSubject, asked(null, TODAY))).follow;
    await w.pass(2 * DAY);
    return follow;
  },
};
type Standing = keyof typeof inState;
/** Each act that moves a follow, tried in each state: what enters the history, or the code it is refused with. */
const TABLE: Readonly<Record<string, Readonly<Record<Standing, string>>>> = {
  follow_subject: { standing: "stood", stopped: "set_going", ended: "set_going" },
  stop_follow: { standing: "stopped", stopped: "follow_standing", ended: "follow_standing" },
  set_follow_end: { standing: "end_set", stopped: "follow_standing", ended: "follow_standing" },
  change_follow: { standing: "changed", stopped: "changed", ended: "changed" },
  take_over_follow: { standing: "taken_over", stopped: "follow_standing", ended: "follow_standing" },
};
const ACTS: Readonly<
  Record<string, (w: World, follow: string) => Promise<{ readonly ok: boolean; readonly code?: string }>>
> = {
  follow_subject: (w) => w.ask("bo", followSubject, asked()),
  stop_follow: (w, follow) => w.ask("bo", stopFollow, { follow, reason: null }),
  set_follow_end: (w, follow) => w.ask("bo", setFollowEnd, { follow, until: "2026-12-31" }),
  change_follow: (w, follow) => change(w, follow, "bo"),
  take_over_follow: (w, followed) => {
    w.here.members.get("ann")!.active = false;
    return w.ask("bo", takeOverFollow, { followed });
  },
};
const walk = (act: string, from: Standing) => async (state: DurableObjectState, env: CasesEnv) => {
  const w = world(state, env);
  const follow = await inState[from](w);
  const before = await did(w, follow);
  const answer = await ACTS[act]!(w, follow);
  const expected = TABLE[act]![from];
  w.here.members.get("ann")!.active = true;
  const after = await did(w, follow);
  if (answer.ok) assert.deepEqual(after, expected === "stood" ? before : [...before, expected]);
  else assert.deepEqual([answer.code, after], [expected, before]);
};
const walked = Object.fromEntries(
  Object.entries(TABLE).flatMap(([act, row]) =>
    (Object.keys(row) as Standing[]).map((from) => [`${act} of one that is ${from}`, walk(act, from)] as const),
  ),
);

export const Cases = casesObject({
  // canon:7mrdfh — A follow may carry an end date, after which it ends by itself
  ...walked,

  // canon:7mrdfh — A follow may carry an end date, after which it ends by itself
  "a follow ends as its last day passes where the team is, is told so at once, and is recorded as ended once": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    await w.presents("ann");
    const { follow } = (await w.done("ann", followSubject, asked(null, LATER))).follow;
    await w.settle();
    // The last minute of that day in Oakland, and the one after it; nothing has run between.
    w.clock.advance(Date.UTC(2026, 11, 25, 7, 59) - w.clock.now());
    assert.equal((await readOne(w, follow)).running.next === null, false);
    w.clock.advance(60_000);
    const passed = (await readOne(w, follow)).running;
    assert.deepEqual(passed, { next: null, due: false, overdue: false, runs: false, why: ["ended"] });
    assert.deepEqual(await did(w, follow), ["made"]);
    await w.pass(3 * DAY);
    const [last] = await historyOf(w, follow);
    assert.deepEqual([last?.did, last?.by, (last as { why?: string }).why], ["ended", null, "last_day"]);
    assert.deepEqual(await did(w, follow), ["made", "ended"]);
  },

  "an act that comes before the upkeep records the end first": async (state, env) => {
    const w = world(state, env);
    const { follow } = (await w.done("ann", followSubject, asked(null, TODAY))).follow;
    await w.settle();
    w.clock.advance(DAY);
    const again = await w.done("bo", followSubject, asked());
    assert.deepEqual([again.follow.follow, again.stood, again.follow.behind.member], [follow, false, "bo"]);
    assert.equal(again.follow.until, null);
    assert.deepEqual(await did(w, follow), ["made", "ended", "set_going"]);
    await w.pass(2 * DAY);
    assert.deepEqual(await did(w, follow), ["made", "ended", "set_going"]);
  },

  "a last day is a day, and not one before today where the team is": async (state, env) => {
    const w = world(state, env);
    assert.equal(await w.refused("ann", followSubject, asked(null, "2026-12-21")), "day_refused");
    assert.equal(await w.refused("ann", followSubject, asked(null, "2026-02-30")), "day_refused");
    const { follow } = (await w.done("ann", followSubject, asked())).follow;
    assert.equal(await w.refused("ann", setFollowEnd, { follow, until: "2026-12-21" }), "day_refused");
    const set = await w.done("ann", setFollowEnd, { follow, until: TODAY });
    assert.deepEqual([set.until?.day, set.until?.by], [TODAY, "ann"]);
    assert.equal((await w.done("ann", setFollowEnd, { follow, until: null })).until, null);
    const days = (await historyOf(w, follow)).flatMap((one) => (one.did === "end_set" ? [one.day] : []));
    assert.deepEqual(days, [null, TODAY]);
  },

  "one that stood is answered as it is, and nothing else asked for is taken": async (state, env) => {
    const w = world(state, env);
    const made = await w.done("ann", followSubject, asked());
    const again = await w.done("bo", followSubject, {
      subject: { ...REGISTER, address: "http://RECORDS.example.gov/permits" },
      settings: { ...OPEN_DAILY, every: "monthly" },
      project: null,
      until: LATER,
    });
    assert.deepEqual(again, { follow: made.follow, stood: true });
  },

  // canon:e7asd4 — How a follow's reads are taken and handed on
  "a change goes by the version read, keeps what is followed, and puts its member behind it": async (state, env) => {
    const w = world(state, env);
    const subject = { of: "dataset", address: "https://data.example.gov/vendors.csv", key: "id" } as const;
    const made = (await w.done("ann", followSubject, { ...asked(), subject })).follow;
    const { follow, version } = made;
    const to = { follow, version, subject: { ...subject, key: "vendor_id" }, settings: OPEN_DAILY };
    assert.equal(
      await w.refused("bo", changeFollow, { ...to, subject: { ...subject, address: PERMITS } }),
      "other_subject",
    );
    assert.equal(await w.refused("bo", changeFollow, { ...to, subject: REGISTER }), "other_subject");
    const changed = await w.done("bo", changeFollow, to);
    assert.deepEqual([changed.subject, changed.behind.member], [to.subject, "bo"]);
    assert.equal(await w.refused("ann", changeFollow, to), "follow_moved_on");
    const [last, first] = await historyOf(w, follow);
    assert.deepEqual(
      [last, first].map((one) => (one?.did === "changed" || one?.did === "made" ? one.version : null)),
      [changed.version, version],
    );
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "a follow whose member left waits until another takes it over": async (state, env) => {
    const w = world(state, env);
    const { follow } = (await w.done("bo", followSubject, asked(TIPS))).follow;
    assert.equal(await w.refused("ann", takeOverFollow, { followed: follow }), "follow_standing");
    w.here.members.get("bo")!.active = false;
    const paused = await readOne(w, follow);
    assert.deepEqual(paused.running.runs ? [] : paused.running.why, ["member_gone"]);
    assert.equal(paused.behind.active, false);
    assert.equal(await w.refused("cy", takeOverFollow, { followed: follow }), "follow_unknown");
    const taken = await w.done("ann", takeOverFollow, { followed: follow });
    assert.deepEqual([taken.followed, taken.behind.member, taken.behind.active], [follow, "ann", true]);
    assert.equal((await readOne(w, follow)).running.runs, true);
  },

  "a reason is kept with the stop, and is no blank and none too long": async (state, env) => {
    const w = world(state, env);
    const { follow } = (await w.done("ann", followSubject, asked())).follow;
    assert.equal(await w.refused("ann", stopFollow, { follow, reason: "  " }), "reason_malformed");
    const long = await w.ask("ann", stopFollow, { follow, reason: "a".repeat(2001) });
    assert.deepEqual(long.ok ? null : long.facts, [
      { name: "size", value: 2001 },
      { name: "bound", value: 2000 },
    ]);
    await w.done("ann", stopFollow, { follow, reason: "The county closed it." });
    const [stop] = await historyOf(w, follow);
    assert.equal(stop?.did === "stopped" ? stop.reason : null, "The county closed it.");
    // The words stand in one table, from which they can be expunged, and not in the record's own log.
    assert.equal(w.keeps(FOLLOWING_PACKAGE, "county closed").length, 1);
    assert.deepEqual(
      w.keeps({ ...FOLLOWING_PACKAGE, name: "@civicsmith/kernel-record" as never }, "county closed"),
      [],
    );
  },
});
