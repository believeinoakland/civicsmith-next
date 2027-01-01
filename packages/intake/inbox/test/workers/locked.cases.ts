// What becomes of what a sender gave once a judge of locks is registered.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { isLocked, registerLocks, releaseLocked } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { discardItems } from "../../contract.ts";
import { DAY, HOUR, kept, value, type World, world } from "./support.ts";

/** Whether the store keeps a text among the rows it locked. */
const isCopied = (w: World, text: string): boolean =>
  w.state.storage.sql.exec("SELECT 1 FROM store__locked_values WHERE value = ?", text).toArray().length > 0;

export const Cases = casesObject({
  // canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "under a hold a discard goes on its day, and what a sender gave with a document goes with that, each leaving a locked copy":
    async (state, env) => {
      const w = await world(state, env);
      value(registerLocks(w.store, async () => "locked"));
      const scrap = await w.knocked("a scrap", { note: "worth nothing" });
      const pulled = await w.knocked("a list", { note: "from my desk" });
      const document = await w.pulled("bo", pulled.receipt);
      await w.done("ann", expungeDocument, { document, ground: { ground: "confidential" }, reason: "promised" });
      await w.settle();
      assert.equal((await w.itemOf("cy", pulled.receipt)).words, null);
      await w.done("bo", discardItems, { items: [scrap.receipt], reason: "nothing in it" });
      await w.wait(7 * DAY);
      await w.wait(2 * HOUR);
      assert.deepEqual(
        (await w.items("cy")).map(({ item }) => item),
        [pulled.receipt],
      );
      for (const given of ["worth nothing", "from my desk"])
        assert.deepEqual([kept(w).includes(given), isCopied(w, given)], [false, true], given);
      // The file of a discard is named by nothing but its copy, and keeps its bytes as long as that.
      assert.deepEqual([isLocked(w.start.store, scrap.sha256), await w.isHeld(scrap.sha256)], [true, true]);
      assert.equal(await releaseLocked(w.start.store, 1000), false);
      assert.equal(isCopied(w, "worth nothing"), false);
      await w.fire();
      assert.equal(await w.isHeld(scrap.sha256), false);
    },
});
