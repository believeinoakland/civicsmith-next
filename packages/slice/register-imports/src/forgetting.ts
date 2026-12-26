// What becomes of readings, counts and plans as a document goes or a kept file of a part is removed, in that commit.

import type { DocumentForgetter } from "@civicsmith/intake-withholding";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { FileSaid } from "@civicsmith/slice-registers";
import { keptFileOf } from "@civicsmith/slice-registers";
import { lookAtLeaving } from "./reading.ts";
import { begunAnewIn, endedIn, fileInHand, underWay, workOf } from "./runs.ts";
import { runIn, type State } from "./state.ts";
import { COUNT, COUNT_FILE, PLAN } from "./tables.ts";
import { parsed } from "./values.ts";

const EXPUNGED = "document_unknown" as unknown as ForeignCode;
/** A file says nothing any more once its document is gone: its words were that document's. */
const wordless = (said: FileSaid): FileSaid => ({
  covers: null,
  dated: { dated: "undetermined" },
  standing: { ...said.standing, words: null, passage: null },
});
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetter =
  (state: State): DocumentForgetter =>
  (tx, document) => {
    for (const run of underWay(state, (row) => row.document === document)) {
      endedIn(state, tx, run, { why: "source", code: EXPUNGED });
    }
    for (const row of state.rows(sql`SELECT plan, files FROM ${PLAN} WHERE document = ${document}`)) {
      const files = parsed<readonly { said: FileSaid }[]>(row.files).map((file) => ({
        ...file,
        said: wordless(file.said),
      }));
      runIn(tx, sql`UPDATE ${PLAN} SET files = ${JSON.stringify(files)} WHERE plan = ${String(row.plan)}`);
    }
    for (const { run } of state.rows(sql`SELECT run FROM ${COUNT} WHERE document = ${document}`)) {
      runIn(tx, sql`UPDATE ${COUNT_FILE} SET said = NULL, dated = NULL, standing = NULL WHERE run = ${String(run)}`);
    }
    const kept = keptFileOf(state.given.registers, document)?.kept ?? null;
    if (kept !== null) partBegunAnew(state, tx, kept.register, kept.part);
  };
/** Has every run that reads a part begin its file anew, since what it set aside may hold what was removed. */
export function partBegunAnew(state: State, tx: Transaction, register: string, part: string): void {
  for (const run of underWay(state, (row) => row.register === register)) {
    if (fileInHand(run).part !== part) continue;
    const given = workOf(state, run.run)?.given ?? null;
    begunAnewIn(state, tx, run, (joined) => lookAtLeaving(state, joined, null, run, given));
  }
}
