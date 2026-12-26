// The rows of a signing's files, by the digest the text states: each moves by `FILE_MOVES` of `state.ts` and in no
// other way.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type FileUpload, parseFileUpload, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { FILE_MOVES, type FileEvent, type FileState, runIn, type State } from "./state.ts";
import { CARRIED } from "./tables.ts";
import { must } from "./values.ts";

/** Which signing a file is of. */
type Of = { readonly project: Id<string>; readonly place: number };
export type Carried = {
  readonly digest: Sha256Hex;
  readonly state: FileState;
  readonly size: number | null;
  readonly upload: FileUpload | null;
};
const carriedOf = (row: Row): Carried => ({
  digest: String(row.digest) as Sha256Hex,
  state: String(row.state) as FileState,
  size: row.size === null ? null : Number(row.size),
  upload: row.upload === null ? null : must(parseFileUpload(JSON.parse(String(row.upload))), "an upload that was kept"),
});

/** The files of a signing in the states given, `limit` at most. Those half put come first, whose place is kept. */
export const filesIn = (
  state: State,
  { project, place }: Of,
  states: readonly FileState[],
  limit: number,
): readonly Carried[] =>
  state
    .rows(
      project,
      sql`SELECT * FROM ${CARRIED} WHERE project = ${project} AND place = ${place} AND state IN (SELECT value FROM json_each(${JSON.stringify(states)})) ORDER BY state <> 'being_put', digest LIMIT ${limit}`,
    )
    .map(carriedOf);
export function fileNow(state: State, { project, place }: Of, digest: Sha256Hex): Carried | null {
  const [row] = state.rows(
    project,
    sql`SELECT * FROM ${CARRIED} WHERE project = ${project} AND place = ${place} AND digest = ${digest}`,
  );
  return row === undefined ? null : carriedOf(row);
}

/** Writes each file a new signing owes, once. */
export function oweFiles(tx: Transaction, { project, place }: Of, digests: readonly Sha256Hex[]): void {
  for (const digest of new Set(digests))
    runIn(
      tx,
      sql`INSERT INTO ${CARRIED} (project, place, digest, state) VALUES (${project}, ${place}, ${digest}, 'owed')`,
    );
}
/** Moves one file. One whose state the event doesn't move is left as it is, since another run was there first, and it
 *  answers `false`. */
export function moveFile(state: State, tx: Transaction, of: Of, digest: Sha256Hex, event: FileEvent): boolean {
  const { project, place } = of;
  const before = fileNow(state, of, digest);
  const to = before === null ? undefined : FILE_MOVES[before.state][event];
  if (to === undefined) return false;
  if (to === "gone")
    runIn(tx, sql`DELETE FROM ${CARRIED} WHERE project = ${project} AND place = ${place} AND digest = ${digest}`);
  else
    runIn(
      tx,
      event === "lost" || event === "stored"
        ? sql`UPDATE ${CARRIED} SET state = ${to}, upload = NULL WHERE project = ${project} AND place = ${place} AND digest = ${digest}`
        : sql`UPDATE ${CARRIED} SET state = ${to} WHERE project = ${project} AND place = ${place} AND digest = ${digest}`,
    );
  return true;
}
/** Moves every file of a signing that the event moves, and answers how many are then to be dropped. */
export function moveFilesOf(tx: Transaction, { project, place }: Of, event: "stopped" | "published"): number {
  for (const [from, moves] of Object.entries(FILE_MOVES)) {
    const to = moves[event];
    if (to === "gone")
      runIn(tx, sql`DELETE FROM ${CARRIED} WHERE project = ${project} AND place = ${place} AND state = ${from}`);
    else if (to !== undefined)
      runIn(
        tx,
        sql`UPDATE ${CARRIED} SET state = ${to} WHERE project = ${project} AND place = ${place} AND state = ${from}`,
      );
  }
  const [left] = runIn(tx, sql`SELECT count(*) AS n FROM ${CARRIED} WHERE project = ${project} AND place = ${place}`);
  return Number(left?.n ?? 0);
}
/** Keeps how far a file in parts has come, and answers whether it did: also where its signing ended meanwhile, so that its
 *  upload is known as it is dropped. */
export const keepPlace = (
  tx: Transaction,
  { project, place }: Of,
  digest: Sha256Hex,
  size: number,
  upload: FileUpload,
): boolean =>
  runIn(
    tx,
    sql`UPDATE ${CARRIED} SET size = ${size}, upload = ${JSON.stringify(upload)} WHERE project = ${project} AND place = ${place} AND digest = ${digest} AND state IN ('being_put', 'to_drop') RETURNING digest`,
  ).length > 0;
/** The other signings of the project that have a file among their own. */
export const othersWith = (state: State, { project, place }: Of, digest: Sha256Hex): readonly number[] =>
  state
    .rows(
      project,
      sql`SELECT place FROM ${CARRIED} WHERE project = ${project} AND digest = ${digest} AND place <> ${place} AND state <> 'to_drop'`,
    )
    .map((row) => Number(row.place));
