// A discarded knock that was cleared under a hold, or that a member removed: it is for those alone who may see that hold,
// and nobody else can notice that a copy stayed, nor that there is a hold.
import assert from "node:assert/strict";
import { discardItems, expungeItem, inboxItem } from "@civicsmith/intake-inbox";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, DAY, MINE, TIPS, value, type Who, type World } from "@civicsmith/world";
import { knocks } from "@civicsmith/world/intake-sources";
import { makeMyLawyersFile } from "../../contract.ts";
import { downloaded, expunged, given, heldByAnn, offeredTo, ownOf, toldOwn } from "./own.ts";
import { lockOf, ownPartFor, partFor, read, world } from "./world.ts";

const WORDS = "The harbor master is paid in cash.\n";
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

export const Cases = casesObject({
  // canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a cleared knock is told and given, with its file, to who may see the hold alone, and is counted in the team's file":
    async (state, env) => {
      const w = world(state, env);
      const hold = await heldByAnn(w);
      const receipt = await cleared(w);
      const { part } = await downloaded(w, hold);
      const team = await read(part.entries);
      for (const secret of [receipt, WORDS.trim(), sha256(WORDS)])
        assert.ok(!team.all.includes(secret), `the team's file tells ${secret}`);
      assert.ok((team.left[0]?.counts?.stayedOut ?? 0) > 0);

      assert.deepEqual(await toldOwn(w, "ann"), ["own_file_offered"]);
      // Dee discarded it, and eve agreed to the file.
      for (const who of ["bo", "cy", "dee", "eve"] as const)
        assert.deepEqual([await ownOf(w, who), await toldOwn(w, who)], [[], []]);

      const own = await read(value(await ownPartFor(w, "ann", await made(w, "ann"))).entries);
      assert.deepEqual(own.copies.map(({ table, row }) => [table, row.item]).sort(), [
        ["intake-inbox/content", receipt],
        ["intake-inbox/item", receipt],
      ]);
      assert.deepEqual([...own.files], [[sha256(bytesOf(WORDS)), WORDS]]);
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  "a member's file has a cleared knock only while they may see the hold, and what they were told stays as it was":
    async (state, env) => {
      const w = world(state, env);
      const tip = await given(w, "They keep two sets of books.\n", [TIPS]);
      const hold = await heldByAnn(w);
      const receipt = await cleared(w);
      await expunged(w, [tip]);
      const { taking } = await downloaded(w, hold);

      // Bo was told for the tip, and can't see the hold.
      assert.equal((await offeredTo(w, "bo")).hold, null);
      const file = await made(w, "bo");
      const has = async () => {
        const { all, left } = await read(value(await ownPartFor(w, "bo", file)).entries);
        assert.equal(left[0]?.counts, null);
        return [all.includes(tip.document), all.includes(receipt)];
      };
      assert.deepEqual(await has(), [true, false]);
      mine(w).add("bo");
      assert.deepEqual(await has(), [true, true]);
      const under = value(await ownPartFor(w, "bo", file));
      mine(w).delete("bo");
      await assert.rejects(read(under.entries), /what the member may see changed/);
      assert.deepEqual(await has(), [true, false]);

      // Cy is told for the knock alone, by the download at which they may see the hold, and then may see it no more.
      mine(w).add("cy");
      assert.deepEqual(await ownOf(w, "cy"), []);
      value(await partFor(w, "ann", taking));
      const offered = await offeredTo(w, "cy");
      assert.equal(offered.hold, hold);
      mine(w).delete("cy");
      assert.deepEqual(await offeredTo(w, "cy"), { ...offered, hold: null });
      assert.deepEqual(await toldOwn(w, "cy"), ["own_file_offered"]);
      const empty = await read(value(await ownPartFor(w, "cy", await made(w, "cy"))).entries);
      assert.deepEqual(
        [empty.copies, empty.files.size, empty.left],
        [[], 0, [{ is: "left", files: [], counts: null }]],
      );
      for (const who of ["dee", "eve"] as const)
        assert.deepEqual([await ownOf(w, who), await toldOwn(w, who)], [[], []]);
    },

  // canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a discarded knock that a member removed is told and given to who may see the hold alone, though its empty item stands for all":
    async (state, env) => {
      const w = world(state, env);
      const hold = await heldByAnn(w);
      const receipt = await discarded(w);
      await w.done("dee", expungeItem, {
        item: receipt,
        ground: { ground: "confidential" },
        reason: "It was given in confidence.",
      });
      await w.settle();
      assert.equal((await w.done("bo", inboxItem, { item: receipt })).status, "expunged");
      await downloaded(w, hold);

      for (const who of ["bo", "cy", "dee", "eve"] as const)
        assert.deepEqual([await ownOf(w, who), await toldOwn(w, who)], [[], []]);
      const { copies, files } = await read(value(await ownPartFor(w, "ann", await made(w, "ann"))).entries);
      assert.deepEqual(copies.map(({ table, row }) => [table, row.item]).sort(), [
        ["intake-inbox/content", receipt],
        ["intake-inbox/item", receipt],
      ]);
      assert.deepEqual([...files], [[sha256(bytesOf(WORDS)), WORDS]]);
    },
});
