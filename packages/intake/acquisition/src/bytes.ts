// Whether what the storage holds for a document are still the bytes captured, which a worker of the fleet may say they are
// not: the one place that keeps the answer. `intake/file-safety` finds it too, at its next scan, and nothing tells it
// before; so until then this package holds back the text it read of them. Who judges is `standing/altered.ts`, by reading
// the file whole; `standing` and `isReleased` (`standing.ts`) ask here, and everything else asks those.
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
import type { Instant, Sha256Snapshot } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { failTry, type Held, owe, putOff } from "./queue.ts";
import { asFlag, flagIn, runIn, type State, textIn } from "./state.ts";
import { BYTES } from "./tables.ts";

/** What is held of a document whose bytes were ever doubted. `doubted`: a worker said that they are not those captured,
 *  and that is still to be judged. `altered`: since when they are known not to be. `mended`: when they were last found to
 *  be those captured again. `read` and `hash`: how far the reading that judges has come. */
export type BytesRow = {
  readonly doubted: boolean;
  readonly altered: Instant | null;
  readonly mended: Instant | null;
  readonly read: number;
  readonly hash: Sha256Snapshot | null;
};
const NEVER: BytesRow = { doubted: false, altered: null, mended: null, read: 0, hash: null };
const bytesIn = (row: Row): BytesRow => ({
  doubted: flagIn(row.doubted),
  altered: textIn(row.altered) as Instant | null,
  mended: textIn(row.mended) as Instant | null,
  read: Number(row.read),
  hash: textIn(row.hash) as Sha256Snapshot | null,
});
export function bytesOf(state: State, document: string): BytesRow {
  const row = state.row(sql`SELECT * FROM ${BYTES} WHERE document = ${document}`);
  return row === null ? NEVER : bytesIn(row);
}
/** Changes the fields given, and leaves the others. */
export function putBytes(state: State, tx: Transaction, document: string, to: Partial<BytesRow>): void {
  const { doubted, altered, mended, read, hash } = { ...bytesOf(state, document), ...to };
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${BYTES} (document, doubted, altered, mended, read, hash) VALUES (${document}, ${asFlag(doubted)}, ${altered}, ${mended}, ${read}, ${hash})`,
  );
}

/** What a worker answers that found a file's bytes to be others than its digest says. */
export const NOT_CAPTURED = "digest-mismatch";
/** The codes of a worker that, once a step is spent on them, hold for every step left. */
export const HOLDS_FOR_ALL: readonly string[] = ["worker-unreachable", NOT_CAPTURED];
/** As `failTry`, for a step of a worker's. Where the worker said that the bytes are not those captured, that is to be
 *  judged first: the row waits for it, after its last try too, and only then is the step tried again or spent. */
export function failAsked(
  state: State,
  tx: Transaction,
  held: Held,
  step: string,
  code: string,
): ReturnType<typeof failTry> {
  const next = failTry(state, tx, held, step, code);
  if (code !== NOT_CAPTURED) return next;
  if (!bytesOf(state, held.document).doubted) {
    putBytes(state, tx, held.document, { doubted: true, read: 0, hash: null });
    owe(state, tx, { document: held.document, kind: "bytes" });
  }
  if (next === "spent") putOff(state, tx, held, null, code);
  return "again";
}
