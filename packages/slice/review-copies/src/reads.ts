// Who read a draft's statement of what was left out.

import type { Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { DraftHeld, PartStamp } from "@civicsmith/slice-case-drafts";
import type * as C from "../contract.ts";
import { saidBy } from "./links.ts";
import { byOf } from "./said.ts";
import type { Shelf } from "./state.ts";
import { READING } from "./tables.ts";
import { json } from "./values.ts";

/** The acknowledgments of the statement at a stamp, which stand while it is the one it has: one for each member or
 *  reader. */
// canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
export function standingReadings(shelf: Shelf, draft: string, stamp: PartStamp): readonly Row[] {
  const rows = shelf.rows(
    sql`SELECT * FROM ${READING} WHERE project = ${shelf.project} AND draft = ${draft} AND stamp = ${stamp} ORDER BY n`,
  );
  const whose = (row: Row): string => String(row.member ?? row.grant_id);
  return rows.filter((row, at) => rows.findIndex((other) => whose(other) === whose(row)) === at);
}

// canon:mgt8j7 — A second person's check of the statement is disclosed, never enforced
export const readingsOf = (shelf: Shelf, { draft, parts: { left_out } }: DraftHeld): C.StatementReadings => ({
  writer: left_out.by,
  read: standingReadings(shelf, draft, left_out.stamp).map((row) => ({
    by: byOf(shelf, row),
    words: saidBy(shelf, String(row.reading)),
    removed: row.removed === null ? null : json(row.removed),
    at: String(row.at) as Instant,
  })),
});
