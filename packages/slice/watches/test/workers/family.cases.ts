// What members follow, from end to end over the three packages that keep it: what is read, what is told of it, who relies
// on it, how it ends, and a team's copy put back in the midst of it.
import assert from "node:assert/strict";
import * as kernelStore from "@civicsmith/kernel-store";
import { followReadings } from "@civicsmith/slice-follow-readings";
import {
  expungeFollowWords,
  FOLLOWING_PACKAGE,
  followHistory,
  followSubject,
  follows,
  stopFollow,
  takeOverFollow,
} from "@civicsmith/slice-following";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  answerWatchQuestion,
  flagSecondLook,
  planWatches,
  secondLooks,
  WATCHES_PACKAGE,
  type WatchLink,
} from "../../contract.ts";
import { link, PLAN, plan } from "./linked.ts";
import { at, bytesOf, DAY, HOUR, TIPS, type World, world } from "./world.ts";

const ADDRESS = "https://court.example.gov/docket/1";
const EVERY = { which: "all", of: null, project: null, about: null, after: null, limit: 9 } as const;
const LAST_DAY = "2027-03-31";
const NOTE = "Entry 2 isn't what the clerk read out.";

/** The register of a proceeding with this many entries, as a national mirror of courts' registers writes it. */
const docket = (entries: number): Uint8Array =>
  bytesOf(`<!DOCTYPE html><html><body>
<h1 class="clearfix" data-type="search.Docket" data-id="1"><span class="select-all">A v. B</span></h1>
<p><span class="meta-data-header">Docket Number:</span> <span class="meta-data-value select-all">3:26-cv-00012</span></p>
<div id="docket-entry-table">${Array.from(
    { length: entries },
    (_, n) =>
      `<div class="row" id="entry-${n + 1}"><div class="col-xs-1">${n + 1}</div><div class="col-xs-3"><p title="January ${n + 5}, 2026">January ${n + 5}, 2026</p></div><div class="col-xs-8">ORDER ${n + 1}</div></div>`,
  ).join("")}</div></body></html>`);

/** Ann follows the register for a project, bo says that a plan needs it, and it is read a first time. */
async function begun(w: World): Promise<{ readonly follow: string; readonly made: WatchLink }> {
  plan(w, PLAN);
  w.pages.set(ADDRESS, docket(2));
  const { follow } = (
    await w.done("ann", followSubject, {
      subject: { of: "register", address: ADDRESS, about: null },
      settings: { every: "daily", page: "as_served", access: "open", archiveSave: "declined" },
      project: TIPS,
      until: null,
    })
  ).follow;
  const made = await link(w, "bo", { of: "follow", id: follow });
  await w.settle();
  return { follow, made };
}
/** What a reading found of rows added, the newest reading first; `null` for one that doesn't tell. */
const added = async (w: World, followed: string) =>
  (await w.done("bo", followReadings, { followed, after: null, limit: 9 })).items.map(({ rows }) =>
    rows !== null && "added" in rows ? rows.added : null,
  );
const flagsOn = async (w: World, follow: string) =>
  (await w.done("bo", secondLooks, { item: { kind: "follow", id: follow }, open: true, after: null, limit: 9 })).items;
const linked = async (w: World) => (await w.done("bo", planWatches, { plan: PLAN, after: null, limit: 9 })).items[0];
/** What bo is told of what is followed, and is asked: each item's code, and how many rows came. */
const told = async (w: World) =>
  [...(await w.items("bo", FOLLOWING_PACKAGE)), ...(await w.items("bo", WATCHES_PACKAGE))].map(({ summary }) => [
    summary.code,
    summary.values.added ?? null,
  ]);

export const Cases = casesObject({
  // canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a register followed for a plan is read, tells its change, is kept past its plan and then stopped, and its reason goes":
    async (state, env) => {
      const w = world(state, env);
      const { follow, made } = await begun(w);
      w.pages.set(ADDRESS, docket(3));
      await w.pass(DAY + HOUR);
      assert.deepEqual([(await added(w, follow))[0], await told(w)], [1, [["rows_changed", 1]]]);
      await w.done("bo", flagSecondLook, { item: { kind: "follow", id: follow }, note: NOTE });

      (w.plans.get(PLAN) ?? assert.fail()).closed = at(w.clock.now());
      assert.deepEqual(await told(w), [
        ["rows_changed", 1],
        ["plan_closed", null],
      ]);
      await w.done("bo", answerWatchQuestion, { link: made.link, answer: { keep: LAST_DAY } });
      assert.deepEqual(await told(w), [["rows_changed", 1]]);

      await w.done("bo", stopFollow, { follow, reason: "The clerk's daughter asked for it." });
      const stopped = await linked(w);
      assert.deepEqual([stopped?.ended, stopped?.until, stopped?.asked], [true, LAST_DAY, null]);
      const expunged = await w.done("ann", expungeFollowWords, {
        item: { follow },
        ground: { ground: "unlawful_to_hold" },
      });
      assert.deepEqual(expunged, { expunged: true, remains: null });
      assert.deepEqual(w.keeps(FOLLOWING_PACKAGE, "daughter"), []);
      const history = (await w.done("bo", followHistory, { followed: follow, after: null, limit: 9 })).items;
      assert.deepEqual(
        history.map((one) => [one.did, one.did === "stopped" ? one.reason : one.by]),
        [
          ["words_expunged", "ann"],
          ["stopped", null],
          ["end_set", "bo"],
          ["made", "ann"],
        ],
      );
      // What was read and what was flagged stay, and nothing is read any more.
      assert.deepEqual((await flagsOn(w, follow))[0]?.note, NOTE);
      const read = await added(w, follow);
      w.pages.set(ADDRESS, docket(4));
      await w.pass(3 * DAY);
      assert.deepEqual([await added(w, follow), await told(w)], [read, [["rows_changed", 1]]]);
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a copy put back in the midst of a reading reads on, tells the change once, and still asks what it asked": async (
    state,
    env,
  ) => {
    const old = world(state, env);
    const { follow, made } = await begun(old);
    await old.done("bo", flagSecondLook, { item: { kind: "follow", id: follow }, note: NOTE });
    // The register doesn't answer as its next turn comes, and the copy is taken while the reading waits for it.
    old.pages.delete(ADDRESS);
    await old.pass(DAY);
    const reading = async (w: World) =>
      (await w.done("bo", followReadings, { followed: follow, after: null, limit: 1 })).items[0];
    assert.deepEqual([(await reading(old))?.settled, await told(old)], [null, []]);
    const now = old.clock.now();

    const by = WATCHES_PACKAGE.name;
    const copy = takeCopy(kernelStore, state, old.store, by);
    await state.storage.deleteAll();
    const w = world(state, env);
    w.clock.advance(now - w.clock.now());
    putBack(kernelStore, w.store, by, copy);
    for (const each of w.rebuilds()) rebuilt(each);
    plan(w, PLAN, { closed: at(now) });
    w.pages.set(ADDRESS, docket(3));
    // No copy carries which browser a member uses, so a member puts themselves behind it, and it is read at once.
    const standing = async () => (await w.done("bo", follows, EVERY)).items[0]?.running;
    await w.settle();
    const before = await standing();
    assert.deepEqual([before?.next, before?.runs ? [] : before?.why], [at(now), ["browser_unread"]]);
    await w.done("bo", takeOverFollow, { followed: follow });
    await w.pass(HOUR);

    assert.equal((await added(w, follow)).filter((rows) => rows === 1).length, 1);
    assert.deepEqual(await told(w), [
      ["rows_changed", 1],
      ["plan_closed", null],
    ]);
    assert.equal((await flagsOn(w, follow))[0]?.note, NOTE);
    await w.done("bo", answerWatchQuestion, { link: made.link, answer: "stop" });
    const link = await linked(w);
    assert.deepEqual([link?.ended, link?.answer?.answer], [true, "stop"]);
    const after = await standing();
    assert.deepEqual([after?.next, after?.runs ? [] : after?.why], [null, ["stopped"]]);
  },
});
