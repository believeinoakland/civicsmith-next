// The feed of files taken in, for the package that judges them. A file's row is written as the file is filed, and is
// given its position only once the whole is held and known to be its digest's bytes, or known not to be.
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { insert, rowOf, runIn } from "./rows.ts";
import { nextNumber, State } from "./state.ts";
import { FILE, FILE_GIVEN, type FileGivenRow } from "./tables.ts";
import { limitOf } from "./values.ts";

/** A file as it is given to the feed. */
export type Given = Pick<C.FileArrived, "is" | "document" | "capture" | "bytes" | "name" | "mediaType" | "fetched"> & {
  /** From when it is said to be waiting. */
  readonly at: Instant;
};

/** Puts a file in the feed in the transaction whose row names it, told of once its whole is known to be sound. One the
 *  feed already holds for that document is not put twice. Answers whether the file is held: `false`, with nothing
 *  written, for one that is just being cleared, or was, and then no row may name it either. */
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
export function giveFile(tx: Transaction, state: State, given: Given): boolean {
  const { document, capture } = given;
  const [file] = state.rows(sql`SELECT state FROM ${FILE} WHERE digest = ${capture} AND store = 'captured'`);
  if (file === undefined || file.state === "arriving" || file.state === "clearing") return false;
  const [held] = state.rows(
    sql`SELECT 1 AS held FROM ${FILE_GIVEN} WHERE document = ${document} AND capture = ${capture}`,
  );
  if (held !== undefined) return true;
  const ready = file.state === "whole" || file.state === "unsound";
  insert(tx, FILE_GIVEN, {
    position: ready ? nextNumber<C.CaptureFeedPosition>(tx, "file_given") : null,
    at: given.at,
    capture,
    bytes: given.bytes,
    is_what: given.is,
    document,
    name: given.name,
    media_type: given.mediaType,
    fetched: given.fetched,
    sound: file.state !== "unsound",
    ready,
  });
  return true;
}
/** Says of a file whether what is held is its digest's bytes, in the row of each document that has it: one that waited
 *  is given now, and one that was given as the other is given again, at a new position. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export function settleGiven(tx: Transaction, state: State, capture: Sha256Hex, sound: boolean): void {
  const rows = state
    .rows(sql`SELECT * FROM ${FILE_GIVEN} WHERE capture = ${capture}`)
    .map((row) => rowOf(FILE_GIVEN, row))
    .filter((row) => !row.ready || row.sound !== sound);
  for (const { document } of rows)
    runIn(
      tx,
      sql`UPDATE ${FILE_GIVEN} SET position = ${nextNumber(tx, "file_given")}, ready = 1, sound = ${Number(sound)}
          WHERE document = ${document} AND capture = ${capture}`,
    );
}

const asGiven = (row: FileGivenRow): C.FileArrived => ({
  position: row.position as C.CaptureFeedPosition,
  at: row.at,
  capture: row.capture,
  bytes: row.bytes,
  is: row.is_what,
  document: row.document,
  name: row.name,
  mediaType: row.media_type,
  fetched: row.fetched,
  sound: row.sound,
});
// canon:57kkxv — An upload is one capture under the digest of the whole file
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
// canon:1a42tc — The intake package keeps a capture as evidence at once, and releases it to use only after a verdict
// canon:vpss8v — Capture is unconditional: the bytes are hashed, stored and receipted at once
export const filesArrived: typeof C.filesArrived = (capturing, after, limit) => {
  const files = State.of(capturing)
    .rows(
      sql`SELECT * FROM ${FILE_GIVEN} WHERE position > ${after ?? 0} AND ready = 1
          ORDER BY position LIMIT ${limitOf(limit)}`,
    )
    .map((row) => asGiven(rowOf(FILE_GIVEN, row)));
  return { files, next: files.at(-1)?.position ?? after };
};
