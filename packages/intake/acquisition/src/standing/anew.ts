// What becomes of a text that was read of bytes which were not those captured.
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { putBytes } from "../bytes.ts";
import { restOn } from "../calibrating/index.ts";
import { changeReading, documentRow, landedFirst, readingRow, writeComplete, writeStands } from "../documents.ts";
import { partsWait } from "../parts/index.ts";
import { disown, owe, type TaskKind } from "../queue.ts";
import { dropLadder } from "../reading/saved.ts";
import { ladderRow, stopRequest } from "../requests.ts";
import { runIn, type State } from "../state.ts";
import { READING, TOLD } from "../tables.ts";
import { searched } from "../units.ts";

const READS: readonly TaskKind[] = ["first", "again", "pictures", "transcription"];
/** Gives up what was read of bytes that were not those captured: nobody can tell which bytes a text was read from, so none
 *  of it is given again, and the document waits to be read from its start. Its past readings stay told, and what was drawn
 *  from it stays where it is held until the new reading ends. A reading begun after `since` was of the bytes as they were
 *  by then, and stands. */
export function startAnew(state: State, tx: Transaction, document: Id<string>, since: Instant): void {
  const row = documentRow(state, document);
  if (row === null) return;
  const ladder = ladderRow(state, document);
  const began = (row.reading === null ? null : readingRow(state, row.reading))?.began ?? ladder?.began ?? null;
  if (began === null || Date.parse(began) > Date.parse(since)) return;
  searched(state, tx, document, null);
  if (ladder !== null && ladder.reading !== row.reading)
    changeReading(state, tx, ladder.reading, { stands: "failed", body: null });
  for (const body of new Set([ladder?.body, row.body, ...landedFirst(state, document).map((one) => one.body)]))
    if (body !== undefined && body !== null) owe(state, tx, { document, kind: "clearing", about: `body:${body}` });
  dropLadder(tx, document);
  runIn(
    tx,
    sql`UPDATE ${READING} SET stands = 'past', complete_then = ${row.complete} WHERE document = ${document} AND stands = 'current'`,
  );
  // None of them is one that a reading of the bytes captured may keep pages of (`furthest`).
  runIn(tx, sql`UPDATE ${READING} SET body = NULL WHERE document = ${document}`);
  writeStands(tx, document, { state: "waiting", reading: null, body: null });
  writeComplete(tx, document, null);
  runIn(tx, sql`DELETE FROM ${TOLD} WHERE document = ${document}`);
  restOn(state, tx, document, null);
  for (const kind of READS) disown(state, tx, document, kind);
  stopRequest(state, tx, document);
  partsWait(state, tx, document);
}

/** Has altered bytes read again at once: file safety released the file anew. */
export function judgeAgain(state: State, tx: Transaction, document: Id<string>): void {
  putBytes(state, tx, document, { read: 0, hash: null });
  disown(state, tx, document, "bytes");
  owe(state, tx, { document, kind: "bytes" });
}
