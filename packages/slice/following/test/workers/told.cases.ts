// What members are told of what is followed: what changed, once and to whom; what waits for them; and what isn't read.
import assert from "node:assert/strict";
import { releaseHold, standingHolds } from "@civicsmith/intake-file-safety";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import {
  type FollowSettings,
  type FollowSubject,
  type InterestSource,
  readingsSettledAfter,
  registerInterestSource,
  rowsLeftOut,
} from "@civicsmith/slice-follow-readings";
import { pauseFetching } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changesUntold,
  FOLLOWING_PACKAGE,
  followSubject,
  registerReliers,
  stopFollow,
  takeOverFollow,
  toldOtherwise,
} from "../../contract.ts";
import { DAY, id, isGone, MINE, OPEN_DAILY, serves, TIPS, type Who, type World, world } from "./world.ts";

const PERMITS = "https://records.example.gov/permits";
const VENDORS = "https://data.example.gov/vendors.csv";
const LISTING = "https://policies.example.gov/list";
const register = { of: "register", address: PERMITS, about: null } as const;
const dataset = { of: "dataset", address: VENDORS, key: "id" } as const;
const portal = { of: "policy_portal", listings: [LISTING], under: ["https://policies.example.gov/p/"] } as const;
const page = (body: string) => `<html><head><title>City</title></head><body>${body}</body></html>`;
const listing = (names: readonly string[]) =>
  page(names.map((name) => `<p><a href="/p/${name}">Policy ${name}</a></p>`).join(""));
const serve = (w: World, address: string, html: string) =>
  void w.pages.set(address, { type: "text/html", body: new TextEncoder().encode(html) });
const BEGINNING = "2020-01-01T00:00:00.000Z" as Instant;

const follow = async (
  w: World,
  subject: FollowSubject,
  project: string | null = TIPS,
  who: Who = "ann",
  settings: Partial<FollowSettings> = {},
): Promise<string> =>
  (await w.done(who, followSubject, { subject, settings: { ...OPEN_DAILY, ...settings }, project, until: null })).follow
    .follow;
/** What a member is told now, by its kind, what it says, and what it offers. */
const told = async (w: World, who: Who = "ann") =>
  (await w.items(who, FOLLOWING_PACKAGE)).map(({ kind, summary, detail, subject, options, door, addressed }) => ({
    kind: kind.name,
    code: summary.code,
    detail: detail.code,
    of: subject.id,
    offers: [...(door === null || door === "general_resolve" ? [] : door), ...options].map(({ op }) => op.name),
    addressed,
  }));
const codesOf = async (w: World, who: Who = "ann") => (await told(w, who)).map(({ kind, code }) => `${kind} ${code}`);
/** Two readings of an address with other bytes on the second. */
async function changed(w: World, address: string, first: string, second: string) {
  serve(w, address, first);
  await w.settle();
  await w.pass(DAY);
  serve(w, address, second);
  await w.pass(2 * DAY);
}
const untold = async (w: World, who: Who, followed: string) =>
  changesUntold(w.following, await w.as(who), id(followed), BEGINNING).map(({ by }) => by);

export const Cases = casesObject({
  // canon:k96jgc — Following watches and captures, and never says what a change means
  // canon:m3nb22 — A count is a disclosure
  "a register's change is one item to all who see its project, or to the member behind a follow of none": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const ours = await follow(w, register);
    const own = await follow(w, register, null);
    const hidden = await follow(w, register, MINE);
    await changed(w, PERMITS, page("<p>One permit was given.</p>"), page("<p>Two permits were given, one late.</p>"));
    const items = await w.items("ann", FOLLOWING_PACKAGE);
    assert.deepEqual(new Set(items.map(({ subject }) => subject.id)), new Set([ours, own, hidden]));
    assert.deepEqual(
      items.map(({ kind, summary, basis }) => [
        kind.name,
        summary.code,
        basis.derivation?.shown === true && basis.derivation.how.code,
      ]),
      items.map(() => ["follow_changed", "reads_otherwise", "by_comparison"]),
    );
    const toBo = await w.items("bo", FOLLOWING_PACKAGE);
    assert.deepEqual(
      toBo.map(({ subject, case: about, addressed }) => [subject.id, about, addressed]),
      [[ours, { kind: "project", id: TIPS }, "all_who_see"]],
    );
    const { addressed } = items.find(({ subject }) => subject.id === own) ?? assert.fail("it isn't told");
    assert.deepEqual(addressed, [{ to: "member", member: "ann" }]);
    // What isn't told by an item is told by this, once, and nothing is told of a follow that isn't seen.
    assert.deepEqual([await untold(w, "ann", own), await untold(w, "bo", own)], [[], ["by_comparison"]]);
    assert.deepEqual([await untold(w, "bo", ours), await untold(w, "bo", hidden)], [[], []]);
    const [first] = items;
    const [, from, to] = first?.basis.rests.map((one) => id(one.id)) ?? [];
    const change = { from: from as never, to: to as never };
    assert.equal(toldOtherwise(w.following, await w.as("bo"), change), true);
    assert.equal(toldOtherwise(w.following, await w.as("dee"), change), false);
    assert.equal(toldOtherwise(w.following, await w.as("bo"), { ...change, to: null }), false);
  },

  // canon:k96jgc — Following watches and captures, and never says what a change means
  "a dataset's difference is no item and no change to be told of": async (state, env) => {
    const w = world(state, env);
    const one = await follow(w, dataset);
    serves(w, VENDORS, "id,name\n1,Acme\n");
    await w.settle();
    await w.pass(DAY);
    serves(w, VENDORS, "id,name\n1,Acme Inc\n");
    await w.pass(2 * DAY);
    assert.deepEqual(await told(w), []);
    assert.deepEqual(await untold(w, "ann", one), []);
    const [settled] = readingsSettledAfter(w.readings, await w.as("ann"), { id: id(one) }, null, 9).settled;
    const [found] = settled?.found ?? [];
    if (found?.found !== "changed") assert.fail("it hasn't changed");
    const { before: from, now: to } = found;
    assert.equal(toldOtherwise(w.following, await w.as("bo"), { from, to }), true);
    assert.equal(toldOtherwise(w.following, await w.as("dee"), { from, to }), false);
    isGone(w, VENDORS);
    await w.pass(3 * DAY);
    assert.deepEqual(await codesOf(w), ["follow_changed removed"]);
    assert.equal(toldOtherwise(w.following, await w.as("bo"), { from: to, to: null }), true);
  },

  // canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
  // canon:yhdy2t — One check across many instances is one item with many instances
  "a portal tells how many policies it newly lists, a page at a time and once each": async (state, env) => {
    const w = world(state, env);
    await follow(w, portal);
    await follow(w, register);
    serve(w, PERMITS, page("<p>One permit was given.</p>"));
    await changed(w, LISTING, listing(["a", "b"]), listing(["a", "b", "c"]));
    isGone(w, LISTING);
    isGone(w, PERMITS);
    await w.pass(3 * DAY);
    const items = await w.items("ann", FOLLOWING_PACKAGE);
    assert.deepEqual(
      items.map(({ summary }) => [summary.code, summary.values.entries ?? null]),
      [
        ["newly_listed", 2],
        ["newly_listed", 1],
        ["removed", null],
        ["removed", null],
      ],
    );
    assert.deepEqual(
      items[0]?.options.map(({ op }) => op.name),
      ["portal_entries"],
    );
    assert.deepEqual(await w.items("ann", FOLLOWING_PACKAGE, 1), items);
  },

  // canon:yjtmcf — Watch mark
  "a page that no longer lists a policy is told of though another newly lists one in the same reading": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const both = { ...portal, listings: [LISTING, `${LISTING}/2`] } as const;
    const one = await follow(w, both);
    serve(w, `${LISTING}/2`, listing(["x", "y"]));
    serve(w, LISTING, listing(["a"]));
    await w.settle();
    await w.pass(DAY);
    serve(w, `${LISTING}/2`, listing(["x"]));
    await changed(w, LISTING, listing(["a", "c"]), listing(["a", "c"]));
    const { settled } = readingsSettledAfter(w.readings, await w.as("ann"), { id: id(one) }, null, 9);
    const ctx = await w.as("ann");
    const isTold = settled.flatMap(({ found }) =>
      found.flatMap((of) =>
        of.found === "changed"
          ? [[of.address, toldOtherwise(w.following, ctx, { from: of.before, to: of.now })] as const]
          : [],
      ),
    );
    assert.deepEqual(
      new Map(isTold),
      new Map([
        [LISTING, true],
        [`${LISTING}/2`, false],
      ]),
    );
    assert.deepEqual(await untold(w, "ann", one), ["by_comparison"]);
  },

  // canon:a7gg5j — A hold is released by two different members, each with a reason
  "a file released after its reading was settled is an item of its own": async (state, env) => {
    const w = world(state, env);
    const late = listing(["x"]);
    w.suspected.add(sha256(new TextEncoder().encode(late)));
    await follow(w, { ...portal, listings: [LISTING, `${LISTING}/2`] });
    serve(w, LISTING, listing(["a"]));
    serve(w, `${LISTING}/2`, late);
    await w.settle();
    assert.equal((await w.items("ann", FOLLOWING_PACKAGE)).length, 1);
    const [held] = (await w.done("ann", standingHolds, { after: null, limit: 9 })).items;
    for (const who of ["ann", "bo"])
      await w.done(who, releaseHold, { hold: held?.hold ?? "", reason: "It is a list of links." });
    await w.pass(DAY);
    const items = await w.items("ann", FOLLOWING_PACKAGE);
    assert.deepEqual(
      items.map(({ summary }) => summary.code),
      ["newly_listed", "newly_listed"],
    );
    assert.equal(new Set(items.map((item) => item.id)).size, 2);
  },

  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  // canon:yg0twv — The member asks to be told when a named register changes for them
  "a stated interest that found a change tells its project, with the counts and the look that shows the rows": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const interest = "IMPORT-2026-0001" as Id<string>;
    const rows = { added: 2, changed: 0, gone: 1, notFound: 0 };
    const behind = { member: "ann", since: BEGINNING, active: true } as never;
    registerInterestSource(w.readings, {
      standing: (after) =>
        after === null ? [{ interest, project: MINE, behind, every: "weekly", until: null, addresses: [PERMITS] }] : [],
      read: async () => ({ came: "read", reading: "r1", rows }),
      covers: () => true,
      rowsOf: rowsLeftOut,
    } satisfies InterestSource);
    await w.settle();
    const items = await w.items("ann", FOLLOWING_PACKAGE);
    assert.deepEqual(
      items.map(({ summary, subject, case: about }) => [summary.code, subject.id, about]),
      [["rows_changed", interest, { kind: "project", id: MINE }]],
    );
    assert.deepEqual(items[0]?.summary.values, { added: 2, changed: 0, removed: 1, undetermined: 0, address: null });
    assert.deepEqual(
      items[0]?.options.map(({ op }) => op.name),
      [rowsLeftOut.description.name],
    );
    assert.deepEqual(await told(w, "bo"), []);
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "a follow whose member left asks its project's owners, and whoever may take it over sees it": async (state, env) => {
    const w = world(state, env);
    const [ours, open] = [await follow(w, register, TIPS, "bo"), await follow(w, register, null, "bo")];
    serve(w, PERMITS, page("<p>One permit.</p>"));
    await w.settle();
    w.here.members.get("bo")!.active = false;
    const one = {
      kind: "follow_paused",
      code: "follow",
      detail: "member_gone",
      offers: ["take_over_follow", "stop_follow"],
    };
    const [toOwners, toAnyone] = [
      { ...one, of: ours, addressed: [{ to: "owners", project: TIPS }] },
      { ...one, of: open, addressed: "nobody_yet" },
    ];
    const inOrder = (all: readonly { readonly of: string }[]) => [...all].sort((a, b) => (a.of < b.of ? -1 : 1));
    assert.deepEqual(await told(w), inOrder([toOwners, toAnyone]));
    assert.deepEqual(await told(w, "cy"), [toAnyone]);
    w.here.members.get("cy")!.contributes = false;
    assert.deepEqual(await told(w, "cy"), []);
    await w.done("ann", takeOverFollow, { followed: ours });
    await w.done("ann", stopFollow, { follow: open, reason: null });
    assert.deepEqual(
      (await told(w)).filter(({ kind }) => kind === "follow_paused"),
      [],
    );
  },

  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  "a new copy that is due of an address behind an account or a fee is told to the member behind it alone": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const paid = await follow(w, register, TIPS, "bo", { access: "fee" });
    await w.pass(3 * DAY);
    assert.deepEqual(await told(w, "bo"), [
      {
        kind: "copy_due",
        code: "copy_due",
        detail: "fee",
        of: paid,
        offers: ["capture_address", "give_reading", "set_follow_end"],
        addressed: [{ to: "member", member: "bo" }],
      },
    ]);
    assert.deepEqual(await told(w), []);
  },

  // canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
  // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
  "what isn't read says why and what can be done, but not while fetching is paused or whoever is asked about it":
    async (state, env) => {
      const w = world(state, env);
      await follow(w, register);
      await w.pass(3 * DAY);
      const [unread] = await w.items("bo", FOLLOWING_PACKAGE);
      assert.deepEqual([unread?.kind.name, unread?.summary.code], ["follow_unread", "unreachable"]);
      assert.equal(unread?.raised.at, unread?.summary.values.since);
      assert.deepEqual(await told(w, "dee"), []);
      const asked = registerReliers(w.following, {
        relied: (_ctx, ids) => ids.map(() => false),
        asked: (ctx, ids) => ids.map(() => ctx.caller === "ann"),
      });
      assert.equal(asked.ok, true);
      assert.deepEqual([(await told(w)).length, (await told(w, "bo")).length], [0, 1]);
      await w.done("ann", pauseFetching, { reason: null });
      assert.deepEqual(await told(w, "bo"), []);
    },
});
