// A member's note that may repeat a document goes the way that the document went: into a locked copy that is found by the
// document, and destroyed with its own.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { destroyLocked, registerLocks, type Transaction, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { REEVALUATION_PACKAGE } from "../../contract.ts";
import { value } from "./callers.ts";
import { asked, holding, looksAgain, onDocument, rest } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a note on a document that was locked is locked with it, waits for nothing, and is destroyed with its locked copy":
    async (state, env) => {
      const w = await world(state, env);
      const text = "The Board approved the lease.\n";
      const document = await w.read(text);
      const question = await asked(w, "Was it approved?");
      await rest(w, question, onDocument(document), { letter: "D" });
      await w.hold(text);
      await looksAgain(w, question, "It says that Marlow approved it.");
      assert.equal(holding(state, "Marlow").length, 1);
      const locked = () =>
        Number(
          state.storage.sql
            .exec("SELECT count(*) AS n FROM store__locked_values WHERE CAST(value AS TEXT) LIKE '%Marlow%'")
            .one().n,
        );

      value(registerLocks(w.store, async () => "locked"));
      const ground = { ground: "confidential" } as const;
      await w.done("ann", expungeDocument, { document, ground, reason: "It names a source." });
      await w.settle();
      assert.deepEqual([holding(state, "Marlow"), locked()], [[], 1]);

      const by = (await w.as("ann")).caller;
      const made = { producedBy: { component: REEVALUATION_PACKAGE.name, version: "0.1.0" }, actor: by };
      const destroys = (tx: Transaction) => {
        destroyLocked(tx, document, { ground: "unlawful_to_hold" }, by);
        return { ok: true, value: true } as const;
      };
      value(transact(w.holds(REEVALUATION_PACKAGE).store, made, destroys));
      assert.equal(locked(), 0);
    },
});
