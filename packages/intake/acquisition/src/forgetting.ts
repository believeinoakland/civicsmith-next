// What is removed of a document that is expunged: its work and its requests, whom to tell of its readings, and what
// those rest on, a tombstone in the place of each table's.
import type { DocumentForgetter } from "@civicsmith/intake-withholding";
import { expunge, joinTransaction } from "@civicsmith/kernel-store";
import type { State } from "./state.ts";
import { TABLES } from "./tables.ts";

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const forgetDocument =
  (state: State): DocumentForgetter =>
  (tx, document, ground, by, hold) => {
    const own = joinTransaction(tx, state.given.store);
    for (const table of TABLES) {
      if (table.bundleColumn === null) continue;
      const left = expunge(own, table, { [table.bundleColumn]: document }, ground, by, hold);
      if (!left.ok && left.code !== "nothing_to_expunge")
        throw new TypeError(`acquisition: what is held of a document could not be removed (${left.code})`);
    }
  };
