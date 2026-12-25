// Who read a draft's statement of what was left out.

import type { Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Draft, draftOf, entered, liveGrants, reach, saidBy } from "./drafts.ts";
import { byOf } from "./drawing.ts";
import { keepsVersions } from "./keeping.ts";
import { DRAFTS_PAGE_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { partsOf } from "./parts.ts";
import { afterIn, positionIn } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { Eyes, shownTo } from "./sight.ts";
import type { Shelf } from "./state.ts";
import { DRAFT, READING } from "./tables.ts";
import { json, limitOf } from "./values.ts";

/** The acknowledgments that stand: each of the statement at the stamp it has now, one for each member or reader. */
// canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
export function standingReadings(shelf: Shelf, draft: string, leftOut: C.DraftParts["left_out"]): readonly Row[] {
  if (leftOut.words === null) return [];
  const rows = shelf.rows(
    sql`SELECT * FROM ${READING} WHERE project = ${shelf.project} AND draft = ${draft} AND stamp = ${leftOut.stamp} ORDER BY n`,
  );
  const whose = (row: Row): string => String(row.member ?? row.grant_id);
  return rows.filter((row, at) => rows.findIndex((other) => whose(other) === whose(row)) === at);
}

// canon:mgt8j7 — A second person's check of the statement is disclosed, never enforced
export const readingsOf = (shelf: Shelf, draft: string, leftOut: C.DraftParts["left_out"]): C.StatementReadings => ({
  writer: leftOut.by,
  read: standingReadings(shelf, draft, leftOut).map((row) => ({
    by: byOf(shelf, row),
    words: saidBy(shelf, String(row.reading)),
    removed: row.removed === null ? null : json(row.removed),
    at: String(row.at) as Instant,
  })),
});
