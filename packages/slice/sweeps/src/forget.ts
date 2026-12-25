// What sweeps does as a document is expunged, in that very transaction: each run that names it names it no longer nor keeps
// a word of it, and it waits in no backlog. That its address is closed is `slice/operations`' doing.
import type { DocumentForgetter } from "@civicsmith/intake-withholding";
import { sql } from "@civicsmith/kernel-store";
import { runIn, type SweepsState } from "./state.ts";
import { RUN_LINK, RUN_PAGE, SWEPT } from "./tables.ts";

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetterOf =
  (state: SweepsState): DocumentForgetter =>
  (open, document) => {
    const tx = state.join(open);
    runIn(
      tx,
      sql`UPDATE ${RUN_LINK} SET words = NULL WHERE words IS NOT NULL AND (sweep, n, page) IN (SELECT sweep, n, address FROM ${RUN_PAGE} WHERE document = ${document})`,
    );
    runIn(tx, sql`UPDATE ${RUN_LINK} SET later = NULL WHERE document = ${document}`);
    for (const table of [RUN_PAGE, RUN_LINK, SWEPT])
      runIn(tx, sql`UPDATE ${table} SET document = NULL WHERE document = ${document}`);
  };
