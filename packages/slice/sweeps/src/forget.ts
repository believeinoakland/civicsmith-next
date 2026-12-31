// What sweeps does as a document is expunged, in that very transaction: each run that names it names it no longer nor keeps
// a word of it, it waits in no backlog, and why somebody proposed watching it, or set that aside, goes; but for what an
// AI's run wrote, which a hold elsewhere may cover (`settleExpunged`). Of one that stays and whose file alone goes, the
// words of the file go. That its address is closed is `slice/operations`' doing.
import type { DocumentForgetter } from "@civicsmith/intake-withholding";
import { sql } from "@civicsmith/kernel-store";
import { runsAlone, withoutRuns } from "./free-words.ts";
import { expungedMark, runIn, type SweepsState, setReached } from "./state.ts";
import { PROPOSAL, RUN_LINK, RUN_PAGE, SWEPT } from "./tables.ts";

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetterOf =
  (state: SweepsState): DocumentForgetter =>
  (open, document, ground, by, _hold, goes) => {
    const tx = state.join(open);
    runIn(
      tx,
      sql`UPDATE ${RUN_LINK} SET words = (SELECT json_group_array(json(one.value)) FROM json_each(${RUN_LINK}.words) one WHERE json_extract(one.value, '$[0]') NOT IN (SELECT address FROM ${RUN_PAGE} p WHERE p.sweep = ${RUN_LINK}.sweep AND p.n = ${RUN_LINK}.n AND p.document = ${document})) WHERE words IS NOT NULL AND (sweep, n) IN (SELECT sweep, n FROM ${RUN_PAGE} WHERE document = ${document})`,
    );
    runIn(tx, sql`UPDATE ${RUN_LINK} SET later = NULL WHERE document = ${document}`);
    if (goes === "file") return;
    // An AI's words rest on all that its run had read, so the hold on the document doesn't answer for them, and no other
    // can be asked in here. What is confidential of them stays until it was, a moment later.
    const resting = runIn(tx, sql`SELECT * FROM ${PROPOSAL} WHERE document = ${document} AND machine = 1`).filter(
      (row) => withoutRuns(row) !== row,
    );
    // Either may quote what went, and nobody is told of the proposal from now on.
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET body = json_set(body, '$.why', ''), aside_reason = NULL WHERE document = ${document}`,
    );
    if (ground.ground === "confidential")
      for (const row of resting) {
        const { id = null, body = null, aside_reason: reason = null } = runsAlone(row, by);
        runIn(tx, sql`UPDATE ${PROPOSAL} SET body = ${body}, aside_reason = ${reason} WHERE id = ${id}`);
      }
    if (resting.length > 0) setReached(tx, expungedMark(document), state.now());
    for (const table of [RUN_PAGE, RUN_LINK, SWEPT])
      runIn(tx, sql`UPDATE ${table} SET document = NULL WHERE document = ${document}`);
  };
