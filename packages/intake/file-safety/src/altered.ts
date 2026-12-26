// Whether what the storage holds of a file is still the bytes captured, as the last to read it whole found. It is kept
// here for the scan, the weekly look, the daily look of a file held as altered, and `judgeBytes`, and nowhere else. What
// is held of a file's bytes, what moves it on, and what is then held:
//
//   held                    what happens                                       then held
//   whole                   a reading is asked for (`judgeBytes`)              whole, a reading owed
//   whole                   a scan, a tool, a size or a range tells of others  altered
//   whole                   the same, begun before it was last found whole     whole, being read at once
//   whole                   capture gives it as not sound                      altered, for capture to mend
//   whole, a reading owed   a call or `file-scan` takes it up                  whole, being read
//   being read              a piece is read, and more is left                  being read, further, for the next run
//   being read              its call dies                                      being read, as the last piece left it; its
//                                                                              claim ends, and `file-scan` goes on
//   being read              the storage does not answer                        the same, tried again later
//   being read              the storage has no such file                       as it was, and no reading owed; altered,
//                                                                              the next day's look
//   being read              it ends whole                                      whole; one asked for since it began is
//                                                                              owed another, after a rest where the
//                                                                              file is too large for one call
//   being read              it ends as other bytes                             altered
//   being read              a look begun no earlier reads it whole             whole; the reading ends unheard, and what
//                                                                              it read is let go
//   being read              others are found meanwhile, or it is given again   what that says; the reading ends unheard
//   altered                 a day passes                                       altered, being read
//   altered, being read     it ends as other bytes                             altered, looked at again in a day
//   altered, being read     it ends whole                                      whole, sound since now, and scanned next
//   altered, or being read  a scan or a tool, begun since, reads it whole      the same; the reading ends unheard
//   altered                 capture gives it again as sound                    altered, being read at once
//   altered, for capture    a day passes, or a look reads it whole             altered, for capture to mend
//   altered, for capture    capture gives it again as sound                    altered, being read at once
//   any                     its document is expunged                           nothing
//   any                     a team's copy is put back                          altered or whole and sound since when, as
//                                                                              the copy says; an altered one is read at once
import type { Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { alteredSince, type FileRow } from "./files.ts";
import { runIn, type SafetyState } from "./state.ts";
import { BYTES, FILE, NOTE, READING } from "./tables.ts";
import { at, DAY, msOf, textOrNull } from "./values.ts";

/** Which file of which document. */
export type Of = Pick<FileRow, "document" | "file">;

/** When a file's bytes were last found to be its own after they had been found altered, or `null`. */
export const soundAt = (state: SafetyState, { document, file }: Of): Instant | null =>
  textOrNull<Instant>(
    state.row(sql`SELECT sound_at FROM ${BYTES} WHERE document = ${document} AND file = ${file}`)?.sound_at,
  );

/** Has a file read whole at an instant and not before, giving up any reading of it under way. */
export const readAt = (tx: Transaction, { document, file }: Of, due: number): void =>
  void runIn(tx, sql`INSERT OR REPLACE INTO ${READING} (document, file, due) VALUES (${document}, ${file}, ${due})`);

/** Withdraws a file that a look begun at an instant found to be of other bytes, and has it looked at again each day. The
 *  word of a look begun before the last that found the file whole may be of what it held before then: it withdraws nothing,
 *  and has the file read at once. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export function foundAltered(state: SafetyState, tx: Transaction, { document, file }: Of, begun: number): void {
  const sound = soundAt(state, { document, file });
  // Whoever judged a file has read all of it.
  const [last] = runIn(
    tx,
    sql`SELECT max(coalesce((SELECT whole FROM ${READING} WHERE document = ${document} AND file = ${file}), 0), coalesce((SELECT max(asked) FROM ${NOTE} WHERE document = ${document} AND file = ${file} AND looked IN ('scan', 'sandbox') AND result <> 'not_scanned' AND carried_from IS NULL), 0)) AS whole`,
  );
  if (alteredSince(state, document, file) !== null) return;
  if ((sound !== null && begun <= msOf(sound)) || begun < Number(last?.whole)) {
    runIn(
      tx,
      sql`INSERT INTO ${READING} (document, file, due) VALUES (${document}, ${file}, ${state.now()}) ON CONFLICT (document, file) DO UPDATE SET due = ${state.now()}, claim = NULL, tries = 0, begun = NULL, at_byte = NULL, so_far = NULL`,
    );
    return;
  }
  runIn(
    tx,
    sql`INSERT INTO ${BYTES} (document, file, altered_at) VALUES (${document}, ${file}, ${state.instant()}) ON CONFLICT (document, file) DO UPDATE SET altered_at = excluded.altered_at`,
  );
  const day = state.now() + DAY;
  readAt(tx, { document, file }, day);
  runIn(tx, sql`UPDATE ${FILE} SET look_due = min(look_due, ${day}) WHERE document = ${document} AND file = ${file}`);
}

/** Withdraws a file that capture gives as not sound: it waits, unread and unscanned, until capture gives it again. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export function givenAltered(tx: Transaction, { document, file }: Of, since: string): void {
  runIn(
    tx,
    sql`INSERT INTO ${BYTES} (document, file, altered_at) VALUES (${document}, ${file}, ${since}) ON CONFLICT (document, file) DO UPDATE SET altered_at = coalesce(altered_at, ${since})`,
  );
  runIn(tx, sql`UPDATE ${FILE} SET due = NULL, claim = NULL WHERE document = ${document} AND file = ${file}`);
  runIn(tx, sql`DELETE FROM ${READING} WHERE document = ${document} AND file = ${file}`);
}

/** Has a file that capture gives as sound read at once where it was altered: it is in use again only once the bytes
 *  now held were found to be its own. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export function givenSound(state: SafetyState, tx: Transaction, { document, file }: Of): void {
  const [altered] = runIn(
    tx,
    sql`SELECT 1 AS altered FROM ${BYTES} WHERE document = ${document} AND file = ${file} AND altered_at IS NOT NULL`,
  );
  if (altered === undefined) return;
  readAt(tx, { document, file }, state.now());
  runIn(
    tx,
    sql`UPDATE ${FILE} SET due = ${state.now()}, claim = NULL, tries = 0 WHERE document = ${document} AND file = ${file}`,
  );
}

/** Keeps that a look begun at an instant read the file's own bytes whole, and takes back that they were altered where it
 *  was begun after others were found. It is then scanned next, since no scan was made meanwhile. One that capture gave
 *  as not sound waits until capture gives it again. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export function foundWhole(state: SafetyState, tx: Transaction, { document, file }: Of, begun: number): void {
  const lifted = runIn(
    tx,
    sql`UPDATE ${BYTES} SET altered_at = NULL, sound_at = ${state.instant()} WHERE document = ${document} AND file = ${file} AND altered_at < ${at(begun)} AND EXISTS (SELECT 1 FROM ${FILE} f WHERE f.document = ${document} AND f.file = ${file} AND f.due IS NOT NULL) RETURNING file`,
  );
  if (lifted.length > 0)
    runIn(
      tx,
      sql`UPDATE ${FILE} SET due = ${state.now()}, claim = NULL, tries = 0 WHERE document = ${document} AND file = ${file}`,
    );
  if (alteredSince(state, document, file) !== null) return;
  // It answers whoever waits for a reading begun no later. One begun no later than it is given up, with all it has read,
  // which may be of what the storage held before; and another is owed only to whoever waits for one begun since.
  runIn(
    tx,
    sql`UPDATE ${READING} SET whole = max(coalesce(whole, 0), ${begun}), wanted = iif(wanted <= ${begun}, NULL, wanted) WHERE document = ${document} AND file = ${file}`,
  );
  runIn(
    tx,
    sql`UPDATE ${READING} SET due = iif(wanted IS NULL, NULL, iif(claim IS NULL, due, max(${state.now()}, wanted))), claim = NULL, tries = 0, begun = NULL, at_byte = NULL, so_far = NULL WHERE document = ${document} AND file = ${file} AND coalesce(begun, 0) <= ${begun}`,
  );
}
