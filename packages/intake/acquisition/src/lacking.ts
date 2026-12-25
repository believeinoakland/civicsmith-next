// What a later reading may do for a document that the last one could not, where `intake/text` does not say it to this
// package: that the file is encrypted, and whether a PDF worker was there to open it; and that its rest was lost to
// something that may pass. Nobody is told of either here.
import type { FinishedReading } from "@civicsmith/found-reading";
import type { BodyEnded } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { Beside } from "./saved.ts";
import { isFileNotGiven } from "./source.ts";
import { runIn, type State } from "./state.ts";
import { LACKING } from "./tables.ts";

type What = "pdf_worker" | "password" | "rest";
const note = (tx: Transaction, document: Id<string>, what: What): void =>
  void runIn(tx, sql`INSERT INTO ${LACKING} (document, what) VALUES (${document}, ${what}) ON CONFLICT DO NOTHING`);

/** Notes what a reading that ends still lacks; `null` in the place of what the ladder says of its end for one that was
 *  given up. */
export function noteLacks(
  tx: Transaction,
  document: Id<string>,
  finished: FinishedReading | null,
  { hasPdf, reads }: Beside,
  { took }: BodyEnded,
): void {
  // The same worker would ask for the password again.
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  if (finished?.stated?.why === "encrypted") note(tx, document, hasPdf ? "password" : "pdf_worker");
  if (!took || reads === "pages") return;
  runIn(tx, sql`DELETE FROM ${LACKING} WHERE document = ${document} AND what = 'rest'`);
  const cut = finished?.cut ?? null;
  if (finished === null || (cut?.why === "reader-failed" && isFileNotGiven(cut.code))) note(tx, document, "rest");
}
export const forgetLacks = (tx: Transaction, document: Id<string>): void =>
  void runIn(tx, sql`DELETE FROM ${LACKING} WHERE document = ${document}`);

/** What a document lacks: whether it is encrypted, and only a PDF worker may open it or none can without its password;
 *  and whether its rest may be read by a later reading. */
export function lacksOf(
  state: State,
  document: Id<string>,
): { readonly opener: "pdf_worker" | "password" | null; readonly isRestOwed: boolean } {
  const lacks = state.rows(sql`SELECT what FROM ${LACKING} WHERE document = ${document}`).map(({ what }) => what);
  const opener = lacks.includes("password") ? "password" : lacks.includes("pdf_worker") ? "pdf_worker" : null;
  return { opener, isRestOwed: lacks.includes("rest") };
}
