// What is known here of documents that were expunged, here or where they are filed: by which digests each is known, and
// that no edition holds or brings in a file of one again, but where a member gives it all the same.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import { readCaseFilePath } from "@civicsmith/slice-case-judging";
import { type HeldState, runIn, setReached } from "./state.ts";
import { FILE, FILED, GONE_FILE, HELD, MATERIAL } from "./tables.ts";

/** The count by which the digests expunged are ordered. */
const ORDER = "digests expunged";

/** The digests of which any says that a file holds a document or its text: its own, and the document's its path names.
 *  A file of the case itself, as its text or a signature, holds none. */
export function bearing(path: string, sha: string): readonly string[] {
  const entry = readCaseFilePath(path);
  // The original of what a case only names is held under its digest, which is no path of a case.
  if (entry === null) return [sha];
  switch (entry.is) {
    case "original":
    case "copy":
    case "extracted_text":
    case "container":
      return [entry.material, sha];
    case "calculation_input":
    case "workbook":
      return [sha];
    default:
      return [];
  }
}

/** Keeps by which digests a document filed from an edition is known. */
export function keepFiled(tx: Transaction, document: string, edition: string, n: number): void {
  const rows = runIn(
    tx,
    sql`SELECT sha FROM ${MATERIAL} WHERE edition = ${edition} AND n = ${n}
      UNION SELECT h.sha FROM ${MATERIAL} m JOIN ${HELD} h ON h.edition = m.edition AND h.path = m.path WHERE m.edition = ${edition} AND m.n = ${n}
      UNION SELECT f.sha FROM ${MATERIAL} m JOIN ${FILE} f ON f.edition = m.edition AND f.path = m.text_path WHERE m.edition = ${edition} AND m.n = ${n}`,
  );
  for (const { sha = null } of rows)
    runIn(tx, sql`INSERT OR IGNORE INTO ${FILED} (document, sha) VALUES (${document}, ${sha})`);
}
export const digestsOf = (state: HeldState, document: string): ReadonlySet<string> =>
  new Set(state.rows(sql`SELECT sha FROM ${FILED} WHERE document = ${document}`).map((row) => String(row.sha)));

/** The order of the digest expunged last, 0 for none. */
export const lastGone = (state: HeldState): number =>
  Math.max(state.reached(ORDER) ?? 0, Number(state.row(sql`SELECT max(n) AS last FROM ${GONE_FILE}`)?.last ?? 0));
/** The digests expunged after one that was the last. */
export const goneAfter = (state: HeldState, last: number): ReadonlySet<string> =>
  new Set(state.rows(sql`SELECT sha FROM ${GONE_FILE} WHERE n > ${last}`).map((row) => String(row.sha)));

/** Says of a document's digests that it was expunged, `isHere` or where it is filed. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function markGone(
  state: HeldState,
  tx: Transaction,
  digests: Iterable<string>,
  of: { readonly by: Actor; readonly at: Instant; readonly ground: ExpungeGround; readonly isHere: boolean },
): void {
  let n = lastGone(state);
  for (const sha of new Set(digests)) {
    n += 1;
    runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${GONE_FILE} (sha, n, by_actor, at, ground, here) VALUES (${sha}, ${n}, ${of.by}, ${of.at}, ${of.ground.ground}, ${of.isHere ? 1 : 0})`,
    );
  }
  setReached(tx, ORDER, n);
}
/** Whether a file is one of a document that was expunged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
export const isMarked = (state: HeldState, path: string, sha: string): boolean =>
  bearing(path, sha).some((digest) => state.has(sql`SELECT 1 AS gone FROM ${GONE_FILE} WHERE sha = ${digest}`));
/** Forgets that a file's document was expunged, since a member has given it all the same. */
export function unmark(tx: Transaction, path: string, sha: string): void {
  for (const digest of bearing(path, sha)) runIn(tx, sql`DELETE FROM ${GONE_FILE} WHERE sha = ${digest}`);
}
