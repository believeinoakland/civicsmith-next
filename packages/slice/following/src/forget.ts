// What following does as a document is expunged, in that very transaction: what stays names it no longer. The address
// itself is closed by the package that watches addresses, which a follow then says.
import type { DocumentForgetter } from "@civicsmith/intake-capture";
import { expunge, sql } from "@civicsmith/kernel-store";
import type { Found } from "@civicsmith/slice-operations";
import { conclude } from "./settling.ts";
import { type FollowingState, runIn } from "./state.ts";
import { FLAG, HANDED, LEFT_OUT, LISTED, LOOK, MARK, MEETING, NAMED, STEP } from "./tables.ts";
import { written } from "./values.ts";

const GONE: Found = { found: "indeterminate", why: "version_removed" };

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetterOf =
  (state: FollowingState): DocumentForgetter =>
  (open, document, ground, by, hold) => {
    const tx = state.join(open);
    const waiting = runIn(
      tx,
      sql`UPDATE ${LOOK} SET word = 'indeterminate', found = ${written(GONE)}, settled = 1, check_ms = NULL WHERE document = ${document} AND settled = 0 RETURNING followed, reading, place`,
    );
    for (const { reading, place } of waiting)
      runIn(
        tx,
        sql`UPDATE ${STEP} SET state = 'failed' WHERE reading = ${reading ?? null} AND place = ${place ?? null} AND state = 'met'`,
      );
    runIn(tx, sql`UPDATE ${LOOK} SET document = NULL WHERE document = ${document}`);
    runIn(tx, sql`UPDATE ${LOOK} SET before = NULL WHERE before = ${document}`);
    runIn(tx, sql`UPDATE ${LISTED} SET document = NULL WHERE document = ${document}`);
    runIn(tx, sql`DELETE FROM ${HANDED} WHERE document = ${document}`);
    runIn(tx, sql`DELETE FROM ${LEFT_OUT} WHERE document = ${document}`);
    runIn(tx, sql`DELETE FROM ${MEETING} WHERE document = ${document}`);
    runIn(tx, sql`DELETE FROM ${MARK} WHERE kind = 'document' AND item = ${document}`);
    // What a member wrote of it goes with it.
    // canon:d5kpaf — An expunging leaves a tombstone, never the content
    for (const [table, key] of [
      [FLAG, { item: document }],
      [NAMED, { document }],
    ] as const) {
      const removed = expunge(tx, table, key, ground, by, hold);
      if (!removed.ok && removed.code !== "nothing_to_expunge")
        throw new TypeError(`following: a document's rows were not removed (${removed.code})`);
    }
    for (const { followed } of waiting) conclude(state, tx, String(followed));
  };
