// What is removed of a document that is expunged: every row of it, a tombstone in the place of each table's.
import type { DocumentForgetter } from "@civicsmith/intake-withholding";
import { expunge } from "@civicsmith/kernel-store";
import type { State } from "./state.ts";
import { TABLES } from "./tables.ts";

export const forgetDocument =
  (state: State): DocumentForgetter =>
  (tx, document, ground, by, hold) => {
    const own = state.join(tx);
    for (const table of TABLES) {
      if (table.bundleColumn === null) continue;
      const left = expunge(own, table, { [table.bundleColumn]: document }, ground, by, hold);
      if (!left.ok && left.code !== "nothing_to_expunge")
        throw new TypeError(`interpretation: what is held of a document could not be removed (${left.code})`);
    }
  };
