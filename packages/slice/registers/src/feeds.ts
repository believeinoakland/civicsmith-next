// The two feeds that other packages read on in. Neither applies a sight or gives a cell.
import type { InformationId } from "@civicsmith/intake-capture";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type ExpungeGround, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { State, textOrNull } from "./state.ts";
import { MOVED, ORIGIN_GONE, REMOVED, UNDER_HOLD } from "./tables.ts";

const PAGE_MAX = 1000;
const limitedTo = (limit: number): number => Math.max(1, Math.min(Math.trunc(limit) || 1, PAGE_MAX));

/** By which act what a line of the feed tells of was expunged, as the removal of the row, or the line of its own, has it. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const expungedBy = ({ gone_on: ground, gone_by: by }: Row) =>
  by === null || (ground !== "confidential" && ground !== "unlawful_to_hold")
    ? null
    : { ground: { ground }, by: String(by) as Actor };

// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const rowsMovedAfter: typeof C.rowsMovedAfter = (registers, after, limit) => {
  const rows = State.of(registers)
    .rows(
      sql`SELECT m.*, coalesce(o.ground, json_extract(r.ground, '$.ground')) AS gone_on, coalesce(o.by_actor, r.by_actor) AS gone_by FROM ${MOVED} m LEFT JOIN ${ORIGIN_GONE} o ON o.position = m.position LEFT JOIN ${REMOVED} r ON m.did = 'removed' AND r.row = m.row WHERE m.position > ${after ?? 0} ORDER BY m.position LIMIT ${limitedTo(limit)}`,
    )
    .map(
      (row) =>
        ({
          position: Number(row.position),
          register: String(row.register),
          at: String(row.at) as Instant,
          row: textOrNull(row.row),
          did: String(row.did),
          ...(row.did === "removed" || row.did === "origin_changed" ? { act: expungedBy(row) } : {}),
        }) as unknown as C.RowMoved,
    );
  // With nothing more to tell, the position given is given back.
  return { moved: rows, next: rows.at(-1)?.position ?? after };
};

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const rowsRemovedUnderHold: typeof C.rowsRemovedUnderHold = (registers, after, limit) => {
  const rows = State.of(registers)
    .rows(sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitedTo(limit)}`)
    .map((row) => ({
      position: Number(row.position) as C.RowRemovalPosition,
      row: String(row.row) as C.RowId,
      over: String(row.over) as InformationId,
      ground: String(row.ground) as ExpungeGround["ground"],
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { removed: rows, next: rows.at(-1)?.position ?? after };
};
