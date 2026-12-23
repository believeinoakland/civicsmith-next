// Whether what the storage holds of a file is still its bytes, as the last to read it whole found.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type FileRow, fileOf } from "./files.ts";
import { changing } from "./judge.ts";
import { runIn, type SafetyState } from "./state.ts";
import { FILE } from "./tables.ts";
import { at, DAY } from "./values.ts";

/** Which file of which document. */
export type Of = Pick<FileRow, "document" | "file">;

/** Withdraws a file whose bytes were found to be others. The built-in scanner looks at it within a day, whoever found
 *  that. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export const foundAltered = (state: SafetyState, tx: Transaction, { document, file }: Of): void =>
  void runIn(
    tx,
    sql`UPDATE ${FILE} SET altered_at = ${state.instant()}, due = min(due, ${state.now() + DAY}) WHERE document = ${document} AND file = ${file} AND altered_at IS NULL`,
  );

/** Takes that back, by a look that read the file's own bytes whole and was begun after others were found. One that
 *  capture gave as not sound waits until capture gives it again. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export const foundWhole = (tx: Transaction, { document, file }: Of, begun: number): void =>
  void runIn(
    tx,
    sql`UPDATE ${FILE} SET altered_at = NULL WHERE document = ${document} AND file = ${file} AND altered_at < ${at(begun)} AND due IS NOT NULL`,
  );

/** Withdraws it in a transaction of its own, and does what follows. One no run has taken up yet is not in use, and
 *  one forgotten is no longer held. */
export function markAltered(state: SafetyState, ctx: CallContext, { document, file }: Of): void {
  const row = state.row(sql`SELECT * FROM ${FILE} WHERE document = ${document} AND file = ${file}`);
  if (row !== null && row.altered_at === null)
    state.write(null, (tx) => changing(state, tx, ctx, fileOf(row), () => foundAltered(state, tx, { document, file })));
}
