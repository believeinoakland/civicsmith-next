// The files a bringing in puts in the store of imported cases, under its own mark, and reads back from there.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { startSha256 } from "@civicsmith/kernel-grammar";
import { type FileUpload, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type FilePut,
  IMPORT_LIMITS,
  keepCaseFiles,
  letGoCaseFiles,
  putCaseFile,
  readCaseFile,
} from "@civicsmith/slice-import-keeping";
import { joined, type ReadRange } from "./bytes.ts";
import type { ArrivalsState } from "./state.ts";
import { GIVEN_PIECE } from "./tables.ts";

const PART = IMPORT_LIMITS.pieceBytes;

/** The bucket failed: nothing is known of any file. It is thrown through readers that answer bytes alone. */
export class FilesDown extends Error {}
/** What befell a reading that others made, who take a file that can't be read for a damaged one: that the bucket failed,
 *  when what they then answer says nothing of the case; and which of the files sent are held no longer. */
export class Trouble {
  isDown = false;
  readonly gone = new Set<number>();
  /** Throws where the bucket failed. */
  check(): void {
    if (this.isDown) throw new FilesDown();
  }
}

// ---- reading ----

/** Reads a stored file by ranges; one held no longer reads as shorter than it is, and `missed` is told of it. */
export const storedFile =
  (state: ArrivalsState, sha: Sha256Hex, trouble: Trouble | null = null, missed: () => void = () => {}): ReadRange =>
  async (offset, length) => {
    const read = await readCaseFile(state.given.writing, sha, offset, length);
    if (read.ok) return read.value;
    if (read.code === "case_file_gone") {
      missed();
      return new Uint8Array(0);
    }
    if (trouble !== null) trouble.isDown = true;
    throw new FilesDown();
  };
/** A file a member sent, read by ranges out of its pieces. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export function piecedFile(state: ArrivalsState, bringing: string, file: number, trouble: Trouble): ReadRange {
  const missed = (): void => void trouble.gone.add(file);
  const pieces = piecesOf(state, bringing, file).map((sha) => storedFile(state, sha, trouble, missed));
  return async (offset, length) => {
    const parts: Uint8Array[] = [];
    for (let at = offset; at < offset + length; ) {
      const place = Math.floor(at / PART);
      const read = pieces[place];
      if (read === undefined) break;
      const part = await read(at - place * PART, Math.min(offset + length, (place + 1) * PART) - at);
      if (part.length === 0) break;
      parts.push(part);
      at += part.length;
    }
    return joined(...parts);
  };
}
/** The digests of the pieces a file was sent in, in order. */
export const piecesOf = (state: ArrivalsState, bringing: string, file: number): readonly Sha256Hex[] =>
  state
    .rows(sql`SELECT sha FROM ${GIVEN_PIECE} WHERE bringing = ${bringing} AND file = ${file} ORDER BY place`)
    .map((row) => String(row.sha) as Sha256Hex);
/** A file's bytes in order, a part at a time. */
export async function* streamed(read: ReadRange, bytes: number): AsyncGenerator<Uint8Array> {
  for (let at = 0; at < bytes; ) {
    const part = await read(at, Math.min(PART, bytes - at));
    if (part.length === 0) return;
    yield part;
    at += part.length;
  }
}
/** A stored file whole, `null` where it is held no longer. */
export async function wholeFile(state: ArrivalsState, sha: Sha256Hex, bytes: number): Promise<Uint8Array | null> {
  let isGone = false;
  const parts: Uint8Array[] = [];
  const read = storedFile(state, sha, null, () => {
    isGone = true;
  });
  for await (const part of streamed(read, bytes)) parts.push(part);
  const whole = joined(...parts);
  return isGone || whole.length !== bytes ? null : whole;
}
/** The digest of a file read by ranges. */
export async function digestOf(read: ReadRange, bytes: number): Promise<Sha256Hex> {
  const hash = startSha256();
  for await (const part of streamed(read, bytes)) hash.update(part);
  return hash.digest();
}

// ---- putting ----

export type Put = FilePut | { readonly put: "files_unavailable" };
type Resuming = { readonly from: FileUpload | null; readonly keep: (upload: FileUpload) => void };
/** Puts a file for an act under the digest its bytes are said to have. */
export async function putStream(
  state: ArrivalsState,
  act: Id<string>,
  sha: Sha256Hex,
  chunks: AsyncIterable<Uint8Array>,
  resuming: Resuming | null = null,
): Promise<Put> {
  const put = await putCaseFile(state.given.writing, act, sha, chunks, resuming);
  return put.ok ? put.value : { put: put.code };
}
export async function* one(bytes: Uint8Array): AsyncGenerator<Uint8Array> {
  yield bytes;
}

type ToKeep = Parameters<typeof keepCaseFiles>[3] extends Iterable<infer F> ? F : never;
/** Keeps files put for an act until it lets them go, answering whether each is kept: one that holds what was expunged
 *  since it was put is not. */
export const keepPut = (state: ArrivalsState, tx: Transaction, act: Id<string>, files: Iterable<ToKeep>): boolean =>
  keepCaseFiles(state.given.writing, tx, act, files).length === 0;
export const letGo = (
  state: ArrivalsState,
  tx: Transaction,
  act: Id<string>,
  digests: Iterable<Sha256Hex> | "all",
): void => letGoCaseFiles(state.given.writing, tx, act, digests);
