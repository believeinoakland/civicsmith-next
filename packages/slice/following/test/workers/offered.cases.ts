// What other packages ask here: which bodies are followed over which days, what pauses if a member leaves, how a follow
// stands and who relies on it, a question answered in another package's transaction, and a copy put back.
import assert from "node:assert/strict";
import { type PackageDeclaration, transact } from "@civicsmith/kernel-store";
import type { FollowSubject } from "@civicsmith/slice-follow-readings";
import { addIdentifier } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  armFollowing,
  followHistory,
  followingRebuild,
  followReader,
  followSubject,
  follows,
  policyWatches,
  registerReliers,
  standingBehind,
  stopFollow,
  stopOrKeep,
  watchStands,
} from "../../contract.ts";
import {
  actor,
  captured,
  DAY,
  DUES,
  entity,
  id,
  MINE,
  OPEN_DAILY,
  packageName,
  policy,
  SCHEDULER,
  TIPS,
  type Who,
  type World,
  world,
} from "./world.ts";

const PERMITS = "https://records.example.gov/permits";
const register: FollowSubject = { of: "register", address: PERMITS, about: null };
const follow = async (
  w: World,
  subject: FollowSubject,
  more: { readonly project?: string; readonly until?: string; readonly who?: Who } = {},
) =>
  (
    await w.done(more.who ?? "ann", followSubject, {
      subject,
      settings: OPEN_DAILY,
      project: more.project ?? null,
      until: more.until ?? null,
    })
  ).follow.follow;
const ALL = { which: "all", of: null, project: null, about: null, after: null, limit: 50 } as const;
const did = async (w: World, followed: string) =>
  (await w.done("ann", followHistory, { followed, after: null, limit: 20 })).items.map((one) => one.did).reverse();
/** The packages above that answer in transactions of their own, as one that keeps nothing. */
const ABOVE = {
  name: packageName("above"),
  scope: "corpus",
  tables: [],
  idKinds: [],
  dependsOn: [],
} as PackageDeclaration<"corpus">;

export const Cases = casesObject({
  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  // canon:m3nb22 — A count is a disclosure
  "a proceeding is followed for the days that its follows together cover, each until it ended or was stopped": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const suit = await entity(w, "proceeding", "People v. Port Ellery");
    const about = (address: string): FollowSubject => ({
      of: "register",
      address,
      about: { of: "proceeding", id: suit },
    });
    const covers = async (from: string, to: string, who: Who = SCHEDULER) =>
      followReader(w.following)(await w.as(who), suit as never, from, to);
    const yes = { ok: true, value: true };
    const no = { ok: true, value: false };
    assert.deepEqual(await covers("2026-12-01", "2026-12-02"), no);
    const hidden = await follow(w, about(PERMITS), { project: MINE });
    assert.deepEqual(await covers("2020-01-01", "2030-01-01"), yes);
    assert.deepEqual(await covers("2020-01-01", "2030-01-01", "ann"), yes);
    assert.deepEqual(await covers("2020-01-01", "2030-01-01", "bo"), no);
    // Stopped on the 24th, it counts until the 23rd; another that ends with the 24th reaches a day further.
    w.clock.advance(2 * DAY);
    await w.done("ann", stopFollow, { follow: hidden, reason: null });
    assert.deepEqual(await covers("2020-01-01", "2026-12-23"), yes);
    assert.deepEqual(await covers("2020-01-01", "2026-12-24"), no);
    await follow(w, about(`${PERMITS}/2`), { until: "2026-12-24" });
    w.clock.advance(DAY);
    assert.deepEqual(await covers("2020-01-01", "2026-12-24"), yes);
    assert.deepEqual(await covers("2020-01-01", "2026-12-25"), no);
  },

  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  "a body is followed for the days its follows are for, those of several projects together": async (state, env) => {
    const w = world(state, env);
    const body = await entity(w, "body", "The city council");
    await w.done("ann", addIdentifier, { entity: body, space: "body", value: "B-12", valid: null, basis: null });
    const meetings = (from: string, until: string | null): FollowSubject => ({
      of: "body",
      body,
      period: { from, until },
    });
    await follow(w, meetings("2026-01-01", "2026-03-31"), { project: TIPS });
    await follow(w, meetings("2026-04-01", null), { project: DUES });
    const covers = async (from: string, to: string, who: Who = SCHEDULER) => {
      const answer = followReader(w.following)(await w.as(who), body as never, from, to);
      return answer.ok && answer.value;
    };
    assert.equal(await covers("2026-01-01", "2027-01-01"), true);
    assert.equal(await covers("2025-12-31", "2026-02-01"), false);
    assert.equal(await covers("2026-01-01", "2026-03-31", "bo"), true);
    assert.equal(await covers("2026-01-01", "2026-04-01", "bo"), false);
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "what would pause if a member left is what stands with them behind it, a limited policy's watch once a project":
    async (state, env) => {
      const w = world(state, env);
      await w.presents("ann");
      const ours = await follow(w, register, { project: TIPS });
      const open = await follow(w, register);
      const stopped = await follow(w, register, { project: DUES });
      await w.done("ann", stopFollow, { follow: stopped, reason: null });
      await follow(w, { ...register, address: `${PERMITS}/2` }, { who: "bo" });
      const document = await captured(w, "https://city.example.gov/policies/12", "Vehicles stay at the yard.");
      await policy(w, document, { in: [TIPS, MINE] });
      await w.pass(2 * DAY);
      const watches = await w.done("ann", policyWatches, { which: "all", policy: null, after: null, limit: 9 });
      const watch = watches.items[0]?.watch;
      const all = await standingBehind(w.following)(actor("ann"));
      const inOrder = (them: readonly { readonly ref: unknown; readonly project: unknown }[]) =>
        them.map(({ ref, project }) => `${ref} ${project}`).sort();
      assert.deepEqual(
        inOrder(all ?? []),
        inOrder([
          { ref: ours, project: TIPS },
          { ref: open, project: null },
          { ref: watch, project: TIPS },
          { ref: watch, project: MINE },
        ]),
      );
    },

  // canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
  "a question about a follow is answered in the transaction of whoever asked it, or changes nothing": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await follow(w, register, { project: TIPS });
    const { store } = w.holds(ABOVE);
    const answer = async (who: Who, to: { readonly keep: string } | "stop") => {
      const ctx = await w.as(who);
      const by = { producedBy: { component: ABOVE.name, version: "1" }, actor: ctx.caller };
      const done = transact(store, by, (tx) => stopOrKeep(w.following, tx, ctx, id(one), to));
      if (done.ok) await armFollowing(w.following);
      return done.ok ? "accepted" : done.code;
    };
    assert.equal(await answer("cy", "stop"), "follow_unknown");
    assert.equal(await answer("bo", { keep: "2026-01-01" }), "day_refused");
    assert.deepEqual(await did(w, one), ["made"]);
    assert.equal(await answer("bo", { keep: "2026-12-31" }), "accepted");
    assert.deepEqual(watchStands(w.following, one), {
      state: "standing",
      project: TIPS,
      seenBy: [TIPS],
      until: "2026-12-31",
      policy: false,
    });
    assert.equal(await answer("bo", "stop"), "accepted");
    assert.equal(await answer("bo", "stop"), "follow_standing");
    assert.deepEqual(await did(w, one), ["made", "end_set", "stopped"]);
    assert.equal(watchStands(w.following, id("PWATCH-2026-aaaaaaaaaaaaaaaa")), null);
  },

  // canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
  "whether others rely on a follow is asked under the reader's sight, and said where it can't be told": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    await follow(w, register, { project: TIPS });
    const relied = async (who: Who) => (await w.done(who, follows, ALL)).items.map(({ reliedOn }) => reliedOn);
    assert.deepEqual(await relied("ann"), [false]);
    let isBroken = false;
    const reliers = {
      relied: (ctx: Awaited<ReturnType<World["as"]>>, ids: readonly unknown[]) => {
        if (isBroken) throw new Error("it can't be read");
        return ids.map(() => ctx.caller === "bo");
      },
      asked: (_ctx: unknown, ids: readonly unknown[]) => ids.map(() => false),
    };
    assert.equal(registerReliers(w.following, reliers).ok, true);
    assert.deepEqual(registerReliers(w.following, reliers), { ok: false, code: "slot_filled" });
    assert.deepEqual([await relied("ann"), await relied("bo")], [[false], [true]]);
    isBroken = true;
    assert.deepEqual(await relied("ann"), [true]);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a copy put back has the day's upkeep done at once, and once": async (state, env) => {
    const w = world(state, env);
    await w.presents("ann");
    const one = await follow(w, register, { until: "2026-12-23" });
    const document = await captured(w, "https://city.example.gov/policies/12", "Vehicles stay at the yard.");
    await policy(w, document);
    w.clock.advance(3 * DAY);
    const { rebuild, tables } = followingRebuild(w.following);
    assert.deepEqual(tables, []);
    for (let i = 0; i < 2; i += 1) {
      for (let after = rebuild(null); after !== null; ) after = rebuild(after);
      assert.deepEqual(await did(w, one), ["made", "ended"]);
      const watches = await w.done("ann", policyWatches, { which: "all", policy: null, after: null, limit: 9 });
      assert.equal(watches.items.length, 1);
    }
  },
});
