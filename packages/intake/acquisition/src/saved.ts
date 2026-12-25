// The ladder's state between two steps, and what this package has to know beside it, as they are kept while the work is.
import type { Detection } from "@civicsmith/found-formats";
import { type ReadingState, readState, stateJson } from "@civicsmith/found-reading";
import type { DocumentProfile } from "@civicsmith/intake-text";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { runIn, type State } from "./state.ts";
import { SAVED } from "./tables.ts";

/** `reads` is what the landing was begun as. `detected` is what the file's bytes were told to be. `judged` is what the
 *  document was last judged to be, and by which piece, `null` while none has landed. `checked` says that the file was
 *  held to its digest, by the worker that gave the pages of the piece in hand. `spent` says that a step was tried as
 *  often as one is, for the look at the end. `pdf` is how a PDF is read here: nothing is known of its opening yet, it
 *  opened, or its pages are cut out one by one, since it can't be opened. `silent` names what was waited for through
 *  every try of a step, a worker or what keeps the files, and has given nothing since. `took` is the milliseconds that
 *  the reading's steps took so far, but for what the OCR worker and a model did, whose pages are measured by themselves. */
export type Beside = {
  readonly reads: "first" | "whole" | "pages";
  readonly detected: Detection | null;
  readonly judged: { readonly n: number; readonly profile: DocumentProfile } | null;
  readonly checked: boolean;
  readonly spent: boolean;
  readonly pdf: "unopened" | "opens" | "by-page";
  readonly silent: readonly Waited[];
  readonly took: number;
};
export type Waited = "file" | "pdf-worker" | "ocr-worker" | "transcriber";

/** One value of the database holds two megabytes; a character takes four bytes at most. */
const PART = 400_000;
const BESIDE = -1;

/** Cuts a text into parts, none between the two halves of one character, which would be kept as neither. */
function* partsOf(text: string): Iterable<string> {
  for (let from = 0; from < text.length; ) {
    let to = Math.min(text.length, from + PART);
    const last = text.charCodeAt(to - 1);
    if (to < text.length && last >= 0xd800 && last <= 0xdbff) to -= 1;
    yield text.slice(from, to);
    from = to;
  }
}

const put = (tx: Transaction, document: Id<string>, part: number, held: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${SAVED} (document, part, held) VALUES (${document}, ${part}, ${held}) ON CONFLICT (document, part) DO UPDATE SET held = excluded.held`,
  );
export const saveBeside = (tx: Transaction, document: Id<string>, beside: Beside): void =>
  put(tx, document, BESIDE, JSON.stringify(beside));
export function saveLadder(tx: Transaction, document: Id<string>, ladder: ReadingState, beside: Beside): void {
  let part = 0;
  for (const held of partsOf(JSON.stringify(stateJson(ladder)))) {
    put(tx, document, part, held);
    part += 1;
  }
  runIn(tx, sql`DELETE FROM ${SAVED} WHERE document = ${document} AND part >= ${part}`);
  saveBeside(tx, document, beside);
}
export const dropSaved = (tx: Transaction, document: Id<string>): void =>
  void runIn(tx, sql`DELETE FROM ${SAVED} WHERE document = ${document}`);

/** What was saved of a document's reading; `null` where nothing is, or where it does not read any more, as after a
 *  change of this program. */
export function readSaved(
  state: State,
  document: Id<string>,
  capture: Sha256Hex,
): { readonly ladder: ReadingState; readonly beside: Beside } | null {
  const rows = state.rows(sql`SELECT part, held FROM ${SAVED} WHERE document = ${document} ORDER BY part`);
  const [first, ...parts] = rows;
  if (first === undefined || Number(first.part) !== BESIDE) return null;
  try {
    const ladder = readState(JSON.parse(parts.map(({ held }) => String(held)).join("")), capture as never);
    return ladder.ok ? { ladder: ladder.state, beside: JSON.parse(String(first.held)) as Beside } : null;
  } catch {
    return null;
  }
}
