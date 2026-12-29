// What sweeps does as a document is expunged, in that very transaction: each run that names it names it no longer nor keeps
// a word of it, it waits in no backlog, and why somebody proposed watching it, or set that aside, goes. Of one that stays
// and whose file alone goes, the words of the file go. That its address is closed is `slice/operations`' doing.
import type { DocumentForgetter } from "@civicsmith/intake-withholding";
import { sql } from "@civicsmith/kernel-store";
import { runIn, type SweepsState } from "./state.ts";
import { PROPOSAL, RUN_LINK, RUN_PAGE, SWEPT } from "./tables.ts";

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetterOf =
  (state: SweepsState): DocumentForgetter =>
  (open, document, _ground, _by, _hold, goes) => {
    const tx = state.join(open);
    runIn(
      tx,
      sql`UPDATE ${RUN_LINK} SET words = (SELECT json_group_array(json(one.value)) FROM json_each(${RUN_LINK}.words) one WHERE json_extract(one.value, '$[0]') NOT IN (SELECT address FROM ${RUN_PAGE} p WHERE p.sweep = ${RUN_LINK}.sweep AND p.n = ${RUN_LINK}.n AND p.document = ${document})) WHERE words IS NOT NULL AND (sweep, n) IN (SELECT sweep, n FROM ${RUN_PAGE} WHERE document = ${document})`,
    );
    runIn(tx, sql`UPDATE ${RUN_LINK} SET later = NULL WHERE document = ${document}`);
    if (goes === "file") return;
    // Either may quote what went, and nobody is told of the proposal from now on.
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET body = json_set(body, '$.why', ''), aside_reason = NULL WHERE document = ${document}`,
    );
    for (const table of [RUN_PAGE, RUN_LINK, SWEPT])
      runIn(tx, sql`UPDATE ${table} SET document = NULL WHERE document = ${document}`);
  };
