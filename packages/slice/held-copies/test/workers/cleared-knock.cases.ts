// A discarded knock that was cleared under a hold, or that a member removed: every member is told that a file was made for a
// lawyer, and can hand the knock over. Whoever can't see the hold learns by it that there is a legal dispute, and no more.
import assert from "node:assert/strict";
import { discardItems, expungeItem, inboxItem } from "@civicsmith/intake-inbox";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, DAY, HOUR, MINE, member, TIPS, value, type Who, type World } from "@civicsmith/world";
import { knocks } from "@civicsmith/world/intake-sources";
import { HELD_COPIES_PACKAGE, makeMyLawyersFile } from "../../contract.ts";
import { downloaded, expunged, given, heldByAnn, offeredTo, ownOf, toldOwn } from "./own.ts";
import { began, lockOf, ownPartFor, read, release, world } from "./world.ts";

const WORDS = "The harbor master is paid in cash.\n";
const ALL = ["ann", "bo", "cy", "dee", "eve"] as const;
/** Has a stranger knock, and dee discard it. */
async function discarded(w: World): Promise<string> {
  const { receipt } = await knocks(w, WORDS);
  const [done] = await w.done("dee", discardItems, { items: [receipt], reason: "There is nothing in it." });
  assert.ok(done?.outcome.ok);
  return receipt;
}
/** The same, once the days have passed after which it is cleared. */
async function cleared(w: World): Promise<string> {
  const receipt = await discarded(w);
  await w.pass(7 * DAY);
  await w.settle();
  assert.equal(await w.refused("dee", inboxItem, { item: receipt }), "item_unknown");
  return receipt;
}
const mine = (w: World) => (w.here.projects.get(MINE) ?? assert.fail()).joined;
/** Has a member make their own file, and lets its day pass. */
async function made(w: World, who: Who) {
  const { file } = await offeredTo(w, who);
  await w.done(who, makeMyLawyersFile, { file, lock: await lockOf(w) });
  w.clock.advance(DAY);
  return file;
}
/** A member's own file read whole, with what it says of itself. */
async function had(w: World, who: Who, file: string) {
  const part = value(await ownPartFor(w, who, file));
  return { about: part.about, ...(await read(part.entries)) };
}
const KNOCK = ["intake-inbox/content", "intake-inbox/item"];

export const Cases = casesObject({
  // canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a cleared knock is told and given to every member, with its file, and tells nothing else of the dispute to who can't see the hold":
    async (state, env) => {
      const w = world(state, env);
      const hold = await heldByAnn(w);
      const receipt = await cleared(w);
      const { taking, part } = await downloaded(w, hold);
      const team = await read(part.entries);
      for (const secret of [receipt, WORDS.trim(), sha256(WORDS)])
        assert.ok(!team.all.includes(secret), `the team's file tells ${secret}`);
      assert.ok((team.left[0]?.counts?.stayedOut ?? 0) > 0);

      for (const who of ALL) assert.deepEqual(await toldOwn(w, who), ["own_file_offered"]);
      for (const who of ["bo", "cy", "dee"] as const) {
        const items = JSON.stringify(await w.items(who, HELD_COPIES_PACKAGE));
        for (const secret of [hold, taking, receipt, MINE, JSON.stringify("ann"), JSON.stringify("eve")])
          assert.ok(!items.includes(secret), `an item tells ${secret}`);
        assert.equal((await offeredTo(w, who)).hold, null);
      }

      const hers = await had(w, "ann", await made(w, "ann"));
      const theirs = await had(w, "bo", await made(w, "bo"));
      for (const { copies, files } of [hers, theirs]) {
        assert.deepEqual(copies.map(({ table }) => table).sort(), KNOCK);
        assert.ok(copies.every(({ row }) => row.item === receipt));
        assert.deepEqual([...files], [[sha256(bytesOf(WORDS)), WORDS]]);
      }
      // That the hold stood on the day it was cleared is for ann alone.
      assert.ok(hers.copies.every(({ day }) => day !== null));
      assert.ok(theirs.copies.every(({ day }) => day === null));
      assert.deepEqual([theirs.about.dispute, theirs.left], [null, [{ is: "left", files: [], counts: null }]]);
    },

  // canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "one that a member removed goes the same way, its day last and untold until they may see the hold": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const tip = await given(w, "They keep two sets of books.\n", [TIPS]);
    const hold = await heldByAnn(w);
    const receipt = await discarded(w);
    await w.done("dee", expungeItem, {
      item: receipt,
      ground: { ground: "confidential" },
      reason: "It was given in confidence.",
    });
    await w.settle();
    assert.equal((await w.done("cy", inboxItem, { item: receipt })).status, "expunged");
    await expunged(w, [tip]);
    await downloaded(w, hold);
    for (const who of ALL) assert.deepEqual(await toldOwn(w, who), ["own_file_offered"]);

    // Bo sees the tip too, which went after the knock. Cy doesn't, and their file says nothing of it.
    const file = await made(w, "bo");
    const days = async () => {
      const { copies } = await had(w, "bo", file);
      const knock = copies.map(({ table }) => KNOCK.includes(table));
      assert.ok(knock.includes(false));
      return { ofKnock: copies.filter((_, at) => knock[at]).map(({ day }) => day !== null), isLast: knock.at(-1) };
    };
    assert.deepEqual(await days(), { ofKnock: [false, false], isLast: true });
    const under = value(await ownPartFor(w, "bo", file));
    mine(w).add("bo");
    await assert.rejects(read(under.entries), /what the member may see changed/);
    assert.deepEqual(await days(), { ofKnock: [true, true], isLast: false });

    const { copies, all } = await had(w, "cy", await made(w, "cy"));
    assert.deepEqual(copies.map(({ table }) => table).sort(), KNOCK);
    for (const secret of [tip.document, tip.source, tip.text.trim()])
      assert.ok(!all.includes(secret), `cy's file tells ${secret}`);
  },

  // canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
  "who joined only after something went is told nothing of it, and their own file has nothing of it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const hold = await heldByAnn(w);
    const receipt = await cleared(w);
    const before = await given(w, "They keep two sets of books.\n", [TIPS]);
    await expunged(w, [before]);
    for (const who of ["bo", "cy"]) began(w, who, w.clock.now());
    w.clock.advance(HOUR);
    const since = await given(w, "The pier was never leased.\n", [TIPS]);
    await expunged(w, [since]);
    await downloaded(w, hold);
    assert.deepEqual(
      [await toldOwn(w, "dee"), await toldOwn(w, "cy"), await ownOf(w, "cy")],
      [["own_file_offered"], [], []],
    );

    // Bo is told for what went since alone.
    const { files, left, all } = await had(w, "bo", await made(w, "bo"));
    assert.deepEqual([...files.values()], [since.text]);
    assert.deepEqual(left, [{ is: "left", files: [], counts: null }]);
    for (const secret of [receipt, WORDS.trim(), before.document, before.source, before.text.trim()])
      assert.ok(!all.includes(secret), `bo's file tells ${secret}`);
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "who can't see the hold isn't told that whoever asked or agreed is gone, and its release still ends their file":
    async (state, env) => {
      const w = world(state, env);
      const on = (name: string, over: Parameters<typeof member>[0]) => w.here.members.set(name, member(over));
      const stands = async (who: Who) => (await offeredTo(w, who)).stands;
      const hold = await heldByAnn(w);
      await cleared(w);
      await downloaded(w, hold);
      mine(w).add("cy");

      // Eve, who agreed, administers no more.
      on("eve", {});
      assert.deepEqual([await stands("cy"), await stands("dee")], ["suspended", "offered"]);
      const file = await made(w, "dee");
      // Ann, who asked, has left. Cy still sees the hold.
      on("ann", { active: false });
      assert.equal(await stands("dee"), "ready");
      assert.equal((await had(w, "dee", file)).copies.length, 2);
      // Where nobody can tell of its release, a file is over.
      mine(w).delete("cy");
      assert.equal(await stands("dee"), "over");
      mine(w).add("cy");
      const under = value(await ownPartFor(w, "dee", file));
      await release(w, hold, "cy");
      await assert.rejects(read(under.entries), /is over/);
      assert.deepEqual([await stands("cy"), await stands("dee")], ["over", "over"]);
    },
});
