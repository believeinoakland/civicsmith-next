// What is known here of documents that were expunged, here or where they are filed: by which digests each is known, and
// that no edition holds or brings in a file of one again, but where a member gives it all the same.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import { readCaseFilePath } from "@civicsmith/slice-case-judging";
import { type HeldState, runIn, setReached } from "./state.ts";
import { FILE, FILED, GONE_FILE, HELD, MATERIAL } from "./tables.ts";
import { bit, written } from "./values.ts";

/** The count by which the digests expunged are ordered. */
const ORDER = "digests expunged";

/** Why a file is not here that was expunged from here, as it is written. */
export const REMOVED = written({ why: "removed_here" });

/** The document or observation that a file of a case is of, by the fingerprint the case states: its original, the copy in
 *  its place, its text, or a container it came in; `null` for any other file. */
export function documentAt(path: string): string | null {
  const entry = readCaseFilePath(path);
  switch (entry?.is) {
    case "original":
    case "copy":
    case "extracted_text":
    case "container":
      return entry.material;
    default:
      return null;
  }
}
/** The digests of which any says that a file holds a document or its text: its own, and the document's its path names.
 *  A file of the case itself, as its text or a signature, holds none. */
export function bearing(path: string, sha: string): readonly string[] {
  const document = documentAt(path);
  if (document !== null) return [document, sha];
  const is = readCaseFilePath(path)?.is;
  // The original of what a case only names is held under its digest, which is no path of a case.
  return is === undefined || is === "calculation_input" || is === "workbook" ? [sha] : [];
}

/** The digests by which a document or observation is known from every edition held that states it, by the fingerprint
 *  stated: that itself, and those of each file that holds a copy or a text of it, as listed and as it came. One that
 *  came altered is known by its path; its own digest counts too, unless a case lists that of something else. */
export function formsOf(state: HeldState, material: string): ReadonlySet<string> {
  const forms = new Set([material]);
  const rows = state.rows(
    sql`SELECT f.path, f.sha, h.sha AS now FROM ${FILE} f LEFT JOIN ${HELD} h ON h.edition = f.edition AND h.path = f.path WHERE f.edition IN (SELECT edition FROM ${MATERIAL} WHERE sha = ${material})`,
  );
  for (const { path, sha, now } of rows) {
    if (documentAt(String(path)) !== material) continue;
    forms.add(String(sha));
    if (now != null && now !== sha && !isListed(state, String(now))) forms.add(String(now));
  }
  return forms;
}
const isListed = (state: HeldState, sha: string): boolean =>
  state.has(
    sql`SELECT 1 AS listed FROM ${MATERIAL} WHERE sha = ${sha} UNION ALL SELECT 1 FROM ${FILE} WHERE sha = ${sha} LIMIT 1`,
  );

/** Keeps by which digests a document filed from an edition is known: its own, and those of its other forms. */
export function keepFiled(state: HeldState, tx: Transaction, document: string, own: string): void {
  for (const sha of formsOf(state, own))
    runIn(
      tx,
      sql`INSERT INTO ${FILED} (document, sha, own) VALUES (${document}, ${sha}, ${sha === own ? 1 : 0}) ON CONFLICT (document, sha) DO UPDATE SET own = max(own, excluded.own)`,
    );
}
/** The digests by which a filed document is known: those kept of it, and those of whatever is held of it now. */
export function digestsOf(state: HeldState, document: string): ReadonlySet<string> {
  const kept = state.rows(sql`SELECT sha, own FROM ${FILED} WHERE document = ${document}`);
  return new Set(kept.flatMap(({ sha, own }) => (bit(own) ? [...formsOf(state, String(sha))] : [String(sha)])));
}

/** The order of the digest expunged last, 0 for none. */
export const lastGone = (state: HeldState): number =>
  Math.max(state.reached(ORDER) ?? 0, Number(state.row(sql`SELECT max(n) AS last FROM ${GONE_FILE}`)?.last ?? 0));
/** The digests expunged after one that was the last. */
export const goneAfter = (state: HeldState, last: number): ReadonlySet<string> =>
  new Set(state.rows(sql`SELECT sha FROM ${GONE_FILE} WHERE n > ${last}`).map((row) => String(row.sha)));

/** Says of a document's digests that it was expunged, `isHere` or where it is filed. One known already as expunged keeps
 *  who did that first, but for a member's act here, which is told whole. */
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
      sql`INSERT INTO ${GONE_FILE} (sha, n, by_actor, at, ground, here) VALUES (${sha}, ${n}, ${of.by}, ${of.at}, ${of.ground.ground}, ${of.isHere ? 1 : 0})
        ON CONFLICT (sha) DO UPDATE SET n = excluded.n, here = max(here, excluded.here),
          by_actor = CASE WHEN excluded.here > here THEN excluded.by_actor ELSE by_actor END,
          at = CASE WHEN excluded.here > here THEN excluded.at ELSE at END,
          ground = CASE WHEN excluded.here > here THEN excluded.ground ELSE ground END`,
    );
  }
  setReached(tx, ORDER, n);
}
/** When a document was expunged, on what ground and by whom, `null` where that was not here. */
export type Removed = {
  readonly by: Actor | null;
  readonly at: Instant;
  readonly ground: ExpungeGround["ground"];
};
/** What is known of the expunging of a file's document, `null` where it was not expunged. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function removedAt(state: HeldState, path: string, sha: string): Removed | null {
  for (const digest of bearing(path, sha)) {
    const row = state.row(sql`SELECT * FROM ${GONE_FILE} WHERE sha = ${digest}`);
    if (row === null) continue;
    return {
      by: bit(row.here) ? (String(row.by_actor) as Actor) : null,
      at: String(row.at) as Instant,
      ground: String(row.ground) as Removed["ground"],
    };
  }
  return null;
}
/** Whether a file is one of a document that was expunged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
export const isMarked = (state: HeldState, path: string, sha: string): boolean => removedAt(state, path, sha) !== null;
/** Forgets that a file's document was expunged, since a member has given it all the same. */
export function unmark(tx: Transaction, path: string, sha: string): void {
  for (const digest of bearing(path, sha)) runIn(tx, sql`DELETE FROM ${GONE_FILE} WHERE sha = ${digest}`);
}
