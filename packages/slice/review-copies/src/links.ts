// A draft's links to readers outside the team, as their rows and the published record have them: which are live, and
// what ended each.
import { compareInstants, type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DraftHeld, DraftStands } from "@civicsmith/slice-case-drafts";
import { editionsOf } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { runIn, type Shelf } from "./state.ts";
import { GRANT, SAID, SECRET } from "./tables.ts";
import { json, keyOf, textOrNull } from "./values.ts";

/** A draft and the edition it stands for, by which its links and its evidence are judged. */
export type Standing = Pick<DraftHeld, "draft" | "stands">;

/** Words held by themselves: a reader's name, a comment, or what somebody said as they acknowledged. */
export const saidBy = (shelf: Shelf, id: string): string | null =>
  textOrNull(shelf.row(sql`SELECT words FROM ${SAID} WHERE project = ${shelf.project} AND said = ${id}`)?.words);

/** How a grant ended, whether it was ended by an act or by the day or the edition it was for, or `null` while it is
 *  live. What came first is what ended it. */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
export function endOf(shelf: Shelf, row: Row, stands: DraftStands): C.GrantEnded | null {
  if (row.ended !== null) return json<C.GrantEnded>(row.ended);
  const ends = [lapseOf(shelf, row), publishedOf(shelf, row, stands)].filter((one) => one !== null);
  return ends.sort((a, b) => compareInstants(a.at, b.at))[0] ?? null;
}
function lapseOf(shelf: Shelf, row: Row): (C.GrantEnded & { readonly at: Instant }) | null {
  if (row.ends_ms === null || Number(row.ends_ms) > shelf.state.now()) return null;
  return { how: "last_day_passed", at: instantAt(Number(row.ends_ms), "millisecond") };
}
function publishedOf(shelf: Shelf, row: Row, stands: DraftStands): C.GrantEnded | null {
  const [of, number] =
    row.case_id !== null
      ? [String(row.case_id) as Id<"CASE">, Number(row.edition)]
      : stands.as === "published"
        ? [stands.case, stands.edition]
        : [null, 0];
  const editions = of === null ? [] : editionsOf(shelf.state.given.publication, of);
  const edition = editions.find((one) => one.edition === number);
  return edition === undefined ? null : { how: "edition_published", at: edition.publishedAt };
}

const grantRows = (shelf: Shelf, draft: string): readonly Row[] =>
  shelf.rows(sql`SELECT * FROM ${GRANT} WHERE project = ${shelf.project} AND draft = ${draft} ORDER BY n DESC`);
/** How many of a draft's links are live. */
export const liveLinks = (shelf: Shelf, { draft, stands }: Standing): number =>
  grantRows(shelf, draft).filter((row) => endOf(shelf, row, stands) === null).length;

/** Ends one grant for good, and answers how it ended: as it already had, or as said. */
// canon:y3k3tk — The record says who was granted a read and when each grant was withdrawn, not that a file left
export function endGrant(
  tx: Transaction,
  shelf: Shelf,
  row: Row,
  stands: DraftStands,
  how: C.GrantEnded,
): C.GrantEnded {
  const ended = endOf(shelf, row, stands) ?? how;
  const id = row.grant_id ?? null;
  runIn(tx, sql`UPDATE ${GRANT} SET ended = ${keyOf(ended)} WHERE project = ${shelf.project} AND grant_id = ${id}`);
  runIn(tx, sql`DELETE FROM ${SECRET} WHERE project = ${shelf.project} AND grant_id = ${id}`);
  return ended;
}
/** Ends every link of a draft for good, and answers how many were live. */
export function endLinks(tx: Transaction, shelf: Shelf, of: Standing, how: C.GrantEnded): number {
  const live = liveLinks(shelf, of);
  for (const row of grantRows(shelf, of.draft)) endGrant(tx, shelf, row, of.stands, how);
  return live;
}
