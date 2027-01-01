// What sources remove once a judge of locks is registered.
import assert from "node:assert/strict";
import { discardItems } from "@civicsmith/intake-inbox";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { type LockAsked, type LockJudged, registerLocks } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { expungeDetail, recordShownGenuine } from "../../contract.ts";
import { DAY, kept, refusedWith, value, type World, world } from "./support.ts";

const CONFIDENTIAL = { ground: "confidential" } as const;
/** Whether the store keeps a text among the rows of a table that it locked. */
const isCopied = (w: World, table: string, text: string): boolean =>
  w.state.storage.sql
    .exec(
      "SELECT 1 FROM store__locked_rows r JOIN store__locked_values v ON v.copied = r.n WHERE r.table_name LIKE ? AND v.value = ?",
      `%__${table}`,
      text,
    )
    .toArray().length > 0;

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "under a hold what was said of a document goes with it, and a sender after their last item, each leaving a locked copy":
    async (state, env) => {
      const w = await world(state, env);
      value(registerLocks(w.store, async () => "locked"));
      const document = await w.bring("ann", "a letter");
      const shown = { by: "public_copy", who: "the clerk", how: "it reads the same" } as const;
      await w.done("ann", recordShownGenuine, { document, shown, reason: "I compared them" });
      await w.done("ann", expungeDocument, { document, ground: CONFIDENTIAL, reason: "promised" });
      await w.settle();
      assert.equal(kept(w).includes("I compared them"), false);
      assert.equal(isCopied(w, "genuine_words", "I compared them"), true);

      const { receipt } = await w.knocked("a scrap");
      const sender = await w.sourceBy(receipt);
      await w.done("bo", discardItems, { items: [receipt], reason: "nothing in it" });
      await w.wait(7 * DAY);
      assert.deepEqual(await w.items("cy"), []);
      assert.equal(kept(w).includes(sender), false);
      assert.equal(isCopied(w, "source", sender), true);
    },

  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a detail that its writer alone could read is asked of as theirs, and one with another reader isn't": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const one = await w.sourceBy((await w.knocked("a memo")).receipt);
    const [own, read] = [
      await w.disclosed("bo", one, { readers: ["bo"] }),
      await w.disclosed("bo", one, { readers: ["bo", "ann"], revealed: { kind: "name", value: "Sam Reed" } }),
    ];
    const asked: LockAsked[] = [];
    let says: LockJudged = "unknown";
    value(
      registerLocks(w.store, async (given) => {
        asked.push(given);
        return says;
      }),
    );
    const removing = (entry: string) => ({ source: one, entry, ground: CONFIDENTIAL, reason: "she asked" });
    refusedWith(await w.ask("bo", expungeDetail, removing(own.entry)), "hold_unknown");
    says = "free";
    await w.done("bo", expungeDetail, removing(own.entry));
    says = "locked";
    await w.done("bo", expungeDetail, removing(read.entry));
    const theirs = { member: "bo", thing: own.entry };
    assert.deepEqual(
      asked.map((given) => given.own),
      [theirs, theirs, null],
    );
  },
});
