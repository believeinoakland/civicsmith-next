// What follows from a reading: the feed of what was found, whether an address was watched, and what goes, or keeps a
// document open, as a document is taken away or limited.
import assert from "node:assert/strict";
import { keepBrowser } from "@civicsmith/intake-fetch";
import { releaseHold, standingHolds } from "@civicsmith/intake-file-safety";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { holding } from "@civicsmith/workers-test/copies";
import {
  type FollowedId,
  type FollowLook,
  followLooks,
  followsResting,
  portalEntries,
  publisherRoutes,
  type ReadingFound,
  readingsSettledAfter,
  type SettledPosition,
  watchedReader,
} from "../../contract.ts";
import {
  at,
  captured,
  DAY,
  follow,
  handed,
  MINE,
  type Page,
  policy,
  registerOf,
  START,
  TIPS,
  type World,
  world,
} from "./world.ts";

const one = follow(1);
const addressOf = (id: FollowedId) => `https://records.example.org/${id}`;

async function begun(state: DurableObjectState, env: Parameters<typeof world>[1]): Promise<World> {
  const w = world(state, env);
  w.fill();
  for (const who of ["ann", "bo", "dee"]) keepBrowser(w.fetching, await w.as(who));
  return w;
}
/** Lets a day pass, at the end of which an address answers so, and answers the look then made. */
async function after(w: World, answers: Page, address = addressOf(one)): Promise<FollowLook> {
  w.here.pages.set(address, answers);
  w.clock.advance(DAY);
  await w.settle();
  // A file in which a threat was found comes into no use, so it is asked of again a little later.
  w.clock.advance(2 * 60_000);
  await w.settle();
  return (await looks(w))[0] ?? assert.fail("nothing was looked at");
}
const looks = async (w: World): Promise<readonly FollowLook[]> =>
  (await w.done("ann", followLooks, { followed: one, reading: null, after: null, limit: 100 })).items;

type Of = Parameters<typeof readingsSettledAfter>[2];
/** What each entry of the feed tells a member, from its start. */
const told = async (w: World, who: string, of: Of = null) =>
  readingsSettledAfter(w.readings, await w.as(who), of, null, 100).settled;
const inWords = (found: readonly ReadingFound[]): readonly string[] =>
  found.map((each) =>
    each.found === "changed" ? each.judged : each.found === "listed" ? `${each.entries} listed` : each.found,
  );

export const Cases = casesObject({
  // canon:vxyv0j — Detecting change is mechanical, what a change means is not, and a change raises a flag for a member
  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  "each thing found is told once, by the reading that settled it": async (state, env) => {
    const w = await begun(state, env);
    const [a, b, bad] = ["Opened.", "A hearing is set for March.", "The register, with something in it."];
    const unread = { body: "\u0000\u0001 The docket.", type: "application/octet-stream" };
    w.here.threats.set(sha256(bad), ["Win.Test.EICAR_HDB-1"]);
    w.here.pages.set(addressOf(one), { body: a });
    w.moves("made", registerOf(one, { project: TIPS }));
    await w.settle();
    // A first version, and the same again, are nothing to tell of.
    await after(w, { body: a });
    assert.deepEqual(await told(w, "bo"), []);
    const changed = await after(w, { body: b });
    const gone: FollowLook[] = [];
    for (const status of [404, 410, 404]) gone.push(await after(w, { status }));
    const held = await after(w, { body: bad });
    const late = await after(w, unread);
    // Of a version that can't be read, each look asks anew; it is told once.
    await after(w, unread);

    const all = await told(w, "bo");
    assert.deepEqual(
      all.map(({ found }) => inWords(found)),
      [["changed"], ["removed"], ["undetermined"]],
    );
    const [first, second, third] = all;
    const [found] = first?.found ?? [];
    assert.ok(found?.found === "changed");
    assert.deepEqual(
      [found.before, found.now, first?.of, first?.project],
      [changed.before, changed.document, one, TIPS],
    );
    assert.deepEqual(second?.found, [
      { found: "removed", address: addressOf(one), document: changed.document, looks: [gone[0]?.at, gone[1]?.at] },
    ]);

    // A file released after its reading was settled is told then, by an entry of its own, and so is the version after it,
    // which was judged against another meanwhile.
    const [hold] = (await w.done("ann", standingHolds, { after: null, limit: 1 })).items;
    for (const who of ["ann", "bo"])
      await w.done(who, releaseHold, { hold: hold?.hold ?? "", reason: "It is the clerk's own macro." });
    await w.settle();
    const ctx = await w.as("bo");
    const after_ = (position: SettledPosition | null, limit = 100) =>
      readingsSettledAfter(w.readings, ctx, null, position, limit);
    const { settled: more, next } = after_(third?.position ?? null);
    assert.deepEqual(
      more.map(({ found: [each] }) => each?.found === "changed" && [each.before, each.now, each.judged]),
      [
        [changed.document, held.document, "changed"],
        [held.document, late.document, "undetermined"],
      ],
    );
    assert.deepEqual([after_(null, 1).next, after_(next).next, after_(next).settled], [first?.position, next, []]);

    // By what it is of, and by each document that a reading met, before or after.
    const of = async (what: Of) => (await told(w, "bo", what)).map(({ position }) => position);
    const [p1, p2] = all.map(({ position }) => position);
    const own = more.map(({ position }) => position);
    assert.deepEqual(await of({ id: one }), [p1, p2, ...own]);
    assert.deepEqual(await of({ id: follow(2) }), []);
    assert.deepEqual(await of({ document: changed.before ?? one }), [p1]);
    assert.deepEqual(await of({ document: held.document ?? one }), own);
    // Whoever doesn't see the project is told nothing, and no position tells that something was passed over.
    assert.deepEqual(readingsSettledAfter(w.readings, await w.as("dee"), null, null, 100), { settled: [], next: null });
  },

  // canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
  // canon:m3nb22 — A count is a disclosure
  "a portal tells how many it newly lists of which the reader sees no copy": async (state, env) => {
    const w = await begun(state, env);
    const page = (...names: readonly string[]): Page => ({
      type: "text/html",
      body: `<html><body>${names.map((name) => `<a href="/policies/${name}">${name}</a>`).join("")}</body></html>`,
    });
    const under = "https://records.example.org/policies/";
    await captured(w, `${under}a`, "The first policy.");
    w.here.pages.set(addressOf(one), page("a", "b", "c"));
    w.moves("made", registerOf(one, { reads: { of: "policy_portal", listings: [addressOf(one)], under: [under] } }));
    await w.settle();
    const said = async () => (await told(w, "bo")).map(({ found }) => inWords(found));
    assert.deepEqual(await said(), [["2 listed"]]);
    // One brought in since is told no more.
    await captured(w, `${under}b`, "The second policy.");
    assert.deepEqual(await said(), [["1 listed"]]);
    await after(w, page("a", "b", "c", "d"));
    assert.deepEqual((await said()).at(-1), ["routine", "1 listed"]);
    // What it lists goes with the document that listed it.
    const [entry] = (await w.done("bo", portalEntries, { follow: one, which: "listed", after: null, limit: 1 })).items;
    const listing = entry?.listing ?? assert.fail();
    const drawn = () =>
      Object.entries(holding(state)).filter(
        ([table, rows]) =>
          /follow_readings__(portal|record|left_out)$/.test(table) && rows.some((row) => row.includes(listing)),
      );
    assert.equal(drawn().length, 1);
    await w.done("ann", expungeDocument, {
      document: listing,
      ground: { ground: "unlawful_to_hold" },
      reason: "It names a child.",
    } as never);
    assert.deepEqual(drawn(), []);
  },

  // canon:c3bj1m — Contemporaneity is established by four routes, strongest first
  "an address was watched only where each look of the span reached its source and found it unchanged": async (
    state,
    env,
  ) => {
    const w = await begun(state, env);
    const watched = watchedReader(w.readings);
    const day = (n: number) => at(START + n * DAY + 60 * 60_000);
    const theirs = follow(2);
    for (const id of [one, theirs]) w.here.pages.set(addressOf(id), { body: "Opened." });
    w.moves("made", registerOf(one), registerOf(theirs, { project: TIPS }));
    await w.settle();
    // Days 1 and 2 find it unchanged, day 3 leads elsewhere, 4 and 5 find it unchanged, and day 6 finds another version.
    await after(w, { body: "Opened." });
    await after(w, { body: "Opened." });
    await after(w, { status: 302, to: "https://elsewhere.example.org/r" });
    w.here.pages.set(addressOf(one), { body: "Opened." });
    await after(w, { body: "Opened." });
    await after(w, { body: "Opened." });
    await after(w, { body: "Closed." });
    const asked = (from: number, to: number, address = addressOf(one)) => watched(address, day(from), day(to));
    assert.deepEqual(
      [asked(1, 1.9), asked(4, 4.9), asked(1, 4), asked(0, 1), asked(4, 5.9), asked(6, 7), asked(-1, 1)],
      [true, true, null, null, false, null, null],
    );
    assert.equal(asked(1, 1.9, addressOf(one).replace("https:", "http:")), true);
    // What a project follows would show by the verdict.
    assert.equal(asked(1, 1.9, addressOf(theirs)), null);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "whatever met a document, or rests on it, is named where others than those of the projects see it": async (
    state,
    env,
  ) => {
    const w = await begun(state, env);
    for (const n of [1, 2, 3]) w.here.pages.set(addressOf(follow(n)), { body: "One text." });
    w.moves(
      "made",
      registerOf(one),
      registerOf(follow(2), { project: TIPS }),
      registerOf(follow(3), { project: MINE }),
    );
    await w.settle();
    const met = (await looks(w))[0]?.document ?? assert.fail();
    const resting = followsResting(w.readings);
    const asked = (document: Id<string>, ...within: readonly Id<string>[]) =>
      resting([document], within, [TIPS, MINE])?.toSorted();
    // The same bytes at three addresses are one document, met by all three.
    assert.deepEqual(
      [asked(met, TIPS, MINE), asked(met, TIPS), asked(met, MINE)],
      [[one], [one, follow(3)], [one, follow(2)]],
    );
    // No look has met the copy that a policy's text rests on.
    const text = await handed(w, "ann", null, "A member files a statement.");
    const reads = {
      of: "policy",
      policy: "NORM-2026-0001" as never,
      address: "https://a.example.org/p",
      text,
    } as never;
    w.moves("over", registerOf(policy(1), { reads, stands: "over", seenBy: [TIPS] }));
    assert.deepEqual([asked(text, TIPS), asked(text, MINE)], [[], [policy(1)]]);
    // Where it can't be told who sees something, that is said: a throw reads as untold.
    w.faulty.add(one);
    assert.throws(() => asked(met, TIPS));
  },

  // canon:0k1v7p — The public sources of any jurisdiction are reached with no setup by a member or administrator
  "a publisher's other routes are the other hosts its profile names for that one system": () => {
    const systems = [
      { hosts: ["a.example.org", "b.example.org", "c.example.org"], path: { re: "^\\/town(\\/|$)", flags: "i" } },
      { hosts: ["a.example.org", "d.example.org"], path: { re: "^\\/county\\/" } },
      { hosts: ["e.example.org"] },
    ];
    const routes = publisherRoutes(() => ({ systems }) as never);
    assert.deepEqual(routes("https://a.example.org/Town/5?x=1" as never), [
      "https://b.example.org/Town/5?x=1",
      "https://c.example.org/Town/5?x=1",
    ]);
    for (const alone of ["https://a.example.org/other", "https://e.example.org/", "https://f.example.org/town/"])
      assert.deepEqual(routes(alone as never), []);
  },
});
