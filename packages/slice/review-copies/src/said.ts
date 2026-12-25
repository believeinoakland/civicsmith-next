// What was said of a draft and joined its copy, as members see it: each comment, and who made one or acknowledged.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { CommentId, DraftHeld, DraftPart } from "@civicsmith/slice-case-drafts";
import type * as C from "../contract.ts";
import { saidBy } from "./links.ts";
import type { Shelf } from "./state.ts";
import { COMMENT } from "./tables.ts";
import { json, textOrNull } from "./values.ts";

/** A comment as members see it; `carried` are those the case is to carry. */
// canon:nehpw2 — A grant is scoped to one case and edition, revocable, read-and-comment only, and attributed
export function commentShown(shelf: Shelf, row: Row, carried: ReadonlySet<string>): C.CommentShown {
  const id = String(row.comment) as CommentId;
  return {
    comment: id,
    text: saidBy(shelf, id),
    removed: row.removed === null ? null : json(row.removed),
    on: textOrNull<DraftPart>(row.on_part),
    by: byOf(shelf, row),
    at: String(row.at) as Instant,
    joined: String(row.joined) as Instant,
    included: carried.has(id),
  };
}
/** Who made a comment or an acknowledgment: a member, or a reader through the grant it came by. */
export const byOf = (shelf: Shelf, row: Row): C.CommentShown["by"] =>
  row.member !== null
    ? { member: String(row.member) as Actor }
    : {
        recipient: saidBy(shelf, String(row.grant_id)),
        grant: String(row.grant_id) as C.GrantId,
        recordedBy: String(row.recorded_by) as Actor,
      };

/** The comments the case is to carry, in the order they were chosen. */
export function carriedComments(shelf: Shelf, { draft, parts }: DraftHeld): readonly C.CommentShown[] {
  const chosen = parts.comments.words ?? [];
  if (chosen.length === 0) return [];
  const rows = new Map(
    shelf
      .rows(sql`SELECT * FROM ${COMMENT} WHERE project = ${shelf.project} AND draft = ${draft}`)
      .map((row) => [String(row.comment), row] as const),
  );
  const all = new Set<string>(chosen);
  return chosen.flatMap((id) => {
    const row = rows.get(id);
    return row === undefined ? [] : [commentShown(shelf, row, all)];
  });
}
