// The policies the team holds from public addresses: watched with no member's act, told to whoever sees the policy, and
// the versions of their published copies.
import assert from "node:assert/strict";
import { expungeDocument, registerSentLetters, removePassage } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changeFollow,
  expungeFollowWords,
  FOLLOWING_PACKAGE,
  followHistory,
  followSeen,
  policyVersions,
  policyWatches,
  setFollowEnd,
  stopFollow,
  takeOverFollow,
  watchStands,
} from "../../contract.ts";
import { value } from "./kernel.ts";
import {
  captured,
  DAY,
  given,
  HOUR,
  isGone,
  MINE,
  MINUTE,
  OPEN_DAILY,
  policy,
  serves,
  WEEK,
  type Who,
  type World,
  world,
} from "./world.ts";

const COPY = "https://city.example.gov/policies/12";
const FIRST = "Vehicles stay at the yard overnight.";
const ALL = { which: "all", policy: null, after: null, limit: 20 } as const;
const watched = async (w: World, of: string | null, who: Who = "ann") =>
  w.done(who, policyWatches, { ...ALL, policy: of });
const watchOf = async (w: World, of: string) => (await watched(w, of)).items[0] ?? assert.fail("it has no watch");
const did = async (w: World, followed: string) =>
  (await w.done("ann", followHistory, { followed, after: null, limit: 20 })).items.map((one) => one.did).reverse();
const versionsOf = async (w: World, of: string) =>
  (await w.done("ann", policyVersions, { policy: of, after: null, limit: 9 })).items;

export const Cases = casesObject({
  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  // canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
  "a policy from a public address is watched within a day, weekly, as whoever declared it; one without says why":
    async (state, env) => {
      const w = world(state, env);
      const document = await captured(w, COPY, FIRST, "bo");
      const public12 = await policy(w, document, { who: "bo" });
      const byHand = await policy(w, await given(w, "Handed over at a meeting."), { citation: "Policy 13" });
      const none = async (of: string) => (await watched(w, of)).none;
      assert.deepEqual([await none(public12), await none(byHand)], ["not_yet_made", "no_public_address"]);
      await w.pass(2 * DAY);
      const watch = await watchOf(w, public12);
      assert.deepEqual(
        [watch.policy, watch.address, watch.text, watch.behind.member, watch.versions, watch.running.runs],
        [public12, COPY, document, "bo", 1, true],
      );
      assert.equal(Date.parse(watch.running.next ?? "") - Date.parse(watch.last?.began ?? ""), WEEK);
      assert.deepEqual([await none(public12), await none(byHand)], [null, "no_public_address"]);
      assert.deepEqual(await did(w, watch.watch), ["made"]);
      assert.equal(await w.refused("ann", policyWatches, { ...ALL, policy: "STD-2026-0001" }), "policy_unknown");
    },

  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  "no member stops or changes a policy's watch, and one whose member left is taken over": async (state, env) => {
    const w = world(state, env);
    const { watch } = await watchFor(w, await policy(w, await captured(w, COPY, FIRST), { who: "bo" }));
    const settings = { ...OPEN_DAILY, every: "monthly" } as const;
    const subject = { of: "register", address: COPY, about: null } as const;
    assert.equal(await w.refused("ann", stopFollow, { follow: watch, reason: null }), "policy_stands");
    assert.equal(await w.refused("ann", setFollowEnd, { follow: watch, until: null }), "policy_stands");
    assert.equal(
      await w.refused("ann", changeFollow, { follow: watch, version: "1", subject, settings }),
      "policy_stands",
    );
    const words = { item: { follow: watch }, ground: { ground: "confidential" } } as const;
    assert.equal(await w.refused("ann", expungeFollowWords, words), "nothing_to_expunge");
    w.here.members.get("bo")!.active = false;
    const [item] = (await w.items("cy", FOLLOWING_PACKAGE)).filter(({ kind }) => kind.name === "follow_paused");
    assert.deepEqual([item?.summary.code, item?.addressed], ["policy_watch", "nobody_yet"]);
    const door = item?.door ?? [];
    assert.deepEqual(door === "general_resolve" ? [] : door.map(({ op }) => op.name), ["take_over_follow"]);
    const taken = await w.done("cy", takeOverFollow, { followed: watch });
    assert.equal(taken.behind.member, "cy");
    assert.deepEqual(await did(w, watch), ["made", "taken_over"]);
  },

  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  "a watch is over once its policy has ended, told so at once, recorded once, and goes on if it stands again": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    // Days end first in Kiritimati, 25 hours before they do in Pago Pago, and the upkeep runs at a quarter past ten.
    w.here.zone = "Pacific/Kiritimati";
    w.clock.advance(45 * MINUTE);
    const until = "2026-12-27";
    const { watch } = await watchFor(w, await policy(w, await captured(w, COPY, FIRST), { until }));
    await w.pass(Date.UTC(2026, 11, 27, 10, 1) - w.clock.now());
    assert.equal(watchStands(w.following, watch as never)?.state, "over");
    assert.deepEqual(await did(w, watch), ["made"]);
    await w.pass(HOUR);
    assert.deepEqual(await did(w, watch), ["made", "ended"]);
    const { running } = (await watched(w, null)).items[0] ?? assert.fail("it isn't listed");
    assert.deepEqual(running.runs ? null : [running.next, running.why], [null, ["policy_over"]]);
    assert.equal(await w.refused("ann", takeOverFollow, { followed: watch }), "follow_standing");
    w.here.zone = "Pacific/Pago_Pago";
    await w.pass(DAY);
    assert.deepEqual(await did(w, watch), ["made", "ended", "set_going"]);
  },

  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  // canon:m3nb22 — A count is a disclosure
  "a policy superseded ends the watch until the successor ends, but for one that somebody may not see": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const old = await policy(w, await captured(w, COPY, FIRST));
    const other = await policy(w, await captured(w, `${COPY}b`, "Fuel is bought on the card."), {
      citation: "Policy 14",
    });
    const [{ watch }, { watch: fuel }] = [await watchFor(w, old), await watchFor(w, other)];
    const next = await captured(w, `${COPY}c`, "Vehicles go home with the chief.");
    await policy(w, next, { citation: "Policy 12A", supersedes: old, until: "2026-12-29" });
    await policy(w, await given(w, "Fuel is free.", [MINE]), { citation: "Policy 14A", supersedes: other, in: [MINE] });
    await w.pass(2 * DAY);
    assert.deepEqual(await did(w, watch), ["made", "ended"]);
    assert.deepEqual(await did(w, fuel), ["made"]);
    assert.equal(watchStands(w.following, fuel as never)?.state, "standing");
    await w.pass(3 * DAY);
    assert.deepEqual(await did(w, watch), ["made", "ended", "set_going"]);
  },

  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  "a policy whose watched text is expunged is watched by another of its texts that is from a public address": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const first = await captured(w, COPY, FIRST);
    const second = await captured(w, `${COPY}b`, "Fuel is bought on the card.");
    const { watch } = await watchFor(w, await policy(w, first, { also: second }));
    await w.done("ann", expungeDocument, {
      document: first,
      ground: { ground: "unlawful_to_hold" },
      reason: "Nobody may hold it.",
    });
    await w.pass(2 * DAY);
    const [now] = (await watched(w, null)).items;
    assert.deepEqual([now?.watch, now?.address, now?.text, now?.running.runs], [watch, `${COPY}b`, second, true]);
    assert.deepEqual(await did(w, watch), ["made", "ended", "set_going"]);
  },

  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  // canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
  "a watch whose member's browser was never read says so, not since when, and is read once they take it over": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { watch } = await watchFor(w, await policy(w, await captured(w, COPY, FIRST), { who: "bo" }));
    const [item] = await w.items("ann", FOLLOWING_PACKAGE);
    assert.deepEqual(
      [item?.kind.name, item?.summary.code, item?.raised, item?.options.map(({ op }) => op.name)],
      [
        "follow_unread",
        "browser_unread",
        { at: null, why: "browser_unread" },
        ["take_over_follow", "read_follow_now", "follow_looks"],
      ],
    );
    await w.done("bo", takeOverFollow, { followed: watch });
    await w.settle();
    const [now] = (await watched(w, null)).items;
    assert.deepEqual([now?.behind.member, now?.running.runs, now?.lastReached !== null], ["bo", true, true]);
    assert.deepEqual(await w.items("ann", FOLLOWING_PACKAGE), []);
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:ksnvxc — Each held policy's published copy is watched on a schedule, and a change is shown "Noticed" for a member to review
  "a limited policy, its watch and what changed of it are told to those who see it, and to nobody else": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const told = async (who: Who) =>
      JSON.stringify([await watched(w, null, who), await w.items(who, FOLLOWING_PACKAGE)]);
    const before = await told("bo");
    const document = await captured(w, COPY, FIRST);
    const mine = await policy(w, document, { in: [MINE] });
    const { watch } = await watchFor(w, mine);
    serves(w, COPY, "Vehicles go home with the chief.");
    await w.pass(8 * DAY);
    assert.equal(await told("bo"), before);
    assert.equal(followSeen(w.following, await w.as("bo"), watch as never), false);
    assert.equal(followSeen(w.following, await w.as("ann"), watch as never), true);
    assert.deepEqual(watchStands(w.following, watch as never)?.seenBy, [MINE]);
    assert.equal(await w.refused("bo", policyWatches, { ...ALL, policy: mine }), "policy_unknown");
    assert.equal(await w.refused("bo", policyVersions, { policy: mine, after: null, limit: 9 }), "policy_unknown");
    assert.equal(await w.refused("bo", followHistory, { followed: watch, after: null, limit: 9 }), "follow_unknown");
    const [item] = await w.items("ann", FOLLOWING_PACKAGE);
    assert.deepEqual(
      [item?.kind.name, item?.subject.id, item?.subject.title, item?.addressed],
      ["policy_changed", mine, "Vehicle Policy 12", "all_who_see"],
    );
    assert.deepEqual(
      item?.options.map(({ op }) => op.name),
      ["compare_captures", "declare_norm", "policy_versions"],
    );
  },

  // canon:aqwmm5 — A policy's history is rebuilt from captures and productions, and a changed text between two captures of one address is a version
  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  "each version served stands beside the one before, with whether the team holds the change; a removal is told": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const document = await captured(w, COPY, FIRST);
    const old = await policy(w, document);
    await watchFor(w, old);
    assert.deepEqual(await versionsOf(w, old), []);
    serves(w, COPY, "Vehicles go home with the chief.");
    await w.pass(8 * DAY);
    const [one] = await versionsOf(w, old);
    assert.deepEqual([one?.before.document, one?.heldChange], [document, false]);
    assert.equal((await watchOf(w, old)).versions, 2);
    const now = one?.now.document ?? assert.fail("no version was served");
    isGone(w, COPY);
    await w.pass(15 * DAY);
    const told = (await w.items("bo", FOLLOWING_PACKAGE)).filter(({ kind }) => kind.name === "policy_changed");
    const how = told.map(({ summary, basis }) => [
      summary.code,
      basis.derivation?.shown === true ? basis.derivation.how.code : null,
    ]);
    assert.deepEqual(how, [
      ["policy_reads_otherwise", "by_comparison"],
      ["removed", "by_two_looks"],
    ]);
    // What takes the policy's place counts by the day it begins on, and one whose day isn't stated leaves that open.
    const next = await policy(w, now, { citation: "Policy 12A", supersedes: old });
    assert.equal((await versionsOf(w, old))[0]?.heldChange, null);
    await policy(w, now, { citation: "Policy 12B", supersedes: next, from: "2026-12-27" });
    assert.equal((await versionsOf(w, old))[0]?.heldChange, true);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "where what a letter's old file said of a later version went, each version served says so": async (state, env) => {
    const w = world(state, env);
    const { withholding } = w.capture;
    value(registerSentLetters(withholding, () => true));
    const source = await given(w, "Policy 12A begins on the day after Christmas.");
    const letter = await given(w, "To the chief: Policy 12A begins on the day after Christmas.");
    const old = await policy(w, await captured(w, COPY, FIRST));
    await watchFor(w, old);
    serves(w, COPY, "Vehicles go home with the chief.");
    await w.pass(8 * DAY);
    await policy(w, letter, { citation: "Policy 12A", supersedes: old, from: "2026-12-27" });
    const told = async () => (await versionsOf(w, old)).map(({ heldChange, removed }) => ({ heldChange, removed }));
    assert.deepEqual(await told(), [{ heldChange: true, removed: [] }]);

    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document: source, ground, reason: "Nobody may hold it." });
    const words = ["To the chief: ", { of: source as never }];
    value(await removePassage(withholding, await w.as("ann"), { document: letter as never, words }));
    const on = new Date(w.clock.now()).toISOString().slice(0, 10);
    const left = [{ heldChange: null, removed: [{ went: "passage", document: letter, on }] }];
    assert.deepEqual(await told(), left);
    await w.settle();
    assert.deepEqual(await told(), left);
  },
});

/** Has the day's upkeep make a policy's watch, and answers it. */
async function watchFor(w: World, of: string) {
  await w.pass(2 * DAY);
  return watchOf(w, of);
}
