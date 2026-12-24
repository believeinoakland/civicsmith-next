// The files: how bytes are put, held in pieces until they are one, read back, and given out raw.
import type { RangeSource } from "@civicsmith/found-formats-container";
import type { Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RangeMalformed, Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { FileKind } from "./kinds.ts";
import type { State } from "./state.ts";
import type { StoreWord } from "./tables.ts";
import { notWritten, untilWritten } from "./unwritten.ts";

// canon:57kkxv — An upload is one capture under the digest of the whole file
export const UPLOAD_PART_BYTES = 8_388_608;

/** Bytes that are held: their digest and size, and the spool whose pieces they still are, `null` once they are whole. */
export type Kept = { readonly digest: Sha256Hex; readonly bytes: number; readonly spool: string | null };

/** Writes, before their bytes are put, that these files are about to be named, so that none is cleared meanwhile. One
 *  just being cleared refuses. By a transaction of its own; an intent ends by itself, a day on. */
export const intend = (
  _state: State,
  _digests: readonly Sha256Hex[],
  _store: StoreWord = "captured",
): Outcome<true, C.FilesUnavailable> => notWritten("intend");
/** Ends the intents of files that the open transaction has named. */
export const intended = (_tx: Transaction, _digests: readonly Sha256Hex[], _store: StoreWord = "captured"): void =>
  notWritten("intended");
/** Puts bytes held in memory as one file, writing the intent first. */
export const putWhole = (
  _state: State,
  _bytes: Uint8Array,
  _store: StoreWord = "captured",
): Promise<Outcome<Kept, C.FilesUnavailable>> => notWritten("putWhole");

/** Begins a spool for bytes whose digest is known only at their end, and answers its id. `owner` is the id of what it
 *  is for. One nothing is added to for a day is dropped, an upload's after seven. */
export const openSpool = (_state: State, _owner: string): string => notWritten("openSpool");
/** Adds bytes to a spool, of any size, keeping each piece as it fills, and answers how many it holds. */
export const addToSpool = (
  _state: State,
  _spool: string,
  _bytes: Uint8Array,
): Promise<Outcome<number, C.FilesUnavailable>> => notWritten("addToSpool");
/** Ends a spool: what is small is put whole and its pieces let go, and what is large stays pieces until the alarm has
 *  made them one (`workFiles`). Asked again of one that ended, it answers the same. */
export const endSpool = (_state: State, _spool: string): Promise<Outcome<Kept, C.FilesUnavailable>> =>
  notWritten("endSpool");
/** Lets a spool and its pieces go. One that is gone is none. */
export const dropSpool = (_tx: Transaction, _state: State, _spool: string): void => notWritten("dropSpool");
/** Keeps a file as its bytes arrive, by a spool of its own. One of more than `most` bytes is stopped and let go, the
 *  detail saying how many had come. A stream that throws is let go, and throws. */
export const keepStream = (
  _state: State,
  _owner: string,
  _file: AsyncIterable<Uint8Array>,
  _most: number,
): Promise<Outcome<Kept, C.FilesUnavailable | "too_large", { readonly bytes?: number }>> => notWritten("keepStream");

/** The captured bytes as a source read by range, over the whole file or the pieces it still is; `null` for a digest
 *  that nothing here holds. What can't be reached throws, which the readers of files take as unreadable. */
export const sourceOf = (_state: State, _file: Kept | Sha256Hex): RangeSource | null => notWritten("sourceOf");
/** What kind a file is, by its bytes and then by its declared type; its name only tells a sheet's text from other text. */
export const kindOf = (
  _state: State,
  _kept: Kept,
  _mediaType: string | null,
  _name: string | null,
): Promise<Outcome<FileKind, C.FilesUnavailable>> => notWritten("kindOf");
/** A range of a captured file, one past the end cut there, whether or not it may be used. */
export const readBytes = (
  _state: State,
  _digest: Sha256Hex,
  _offset: number,
  _length: number,
): Promise<Outcome<Uint8Array, C.FileAbsent | RangeMalformed | C.FilesUnavailable>> => notWritten("readBytes");
export const rawFiles: typeof C.rawFiles = () => ({
  size: () => notWritten("rawFiles.size"),
  read: () => notWritten("rawFiles.read"),
});

/** Whether any row of this package's names a file: a document, a part, a copy or a file that waits, a request's load
 *  or fetch, an upload, a spool's piece, a companion, or an intent. */
export const namesStill = (_state: State, _digest: Sha256Hex, _store: StoreWord): boolean => notWritten("namesStill");
/** Says that a row named these files and names them no more: `capture-clear` removes each that no row names by then. */
export const letGo = (
  _tx: Transaction,
  _state: State,
  _digests: readonly Sha256Hex[],
  _store: StoreWord = "captured",
): void => notWritten("letGo");

/** When a file next waits to be made one of its pieces, read back, and told of. */
export const nextFiles = (_state: State, _now: Instant): Instant | null => untilWritten("nextFiles", null);
/** Makes files one of their pieces, reads each back and holds it to its digest, and lets the feed tell of it. */
export const workFiles = (_state: State, _ctx: CallContext, _until: number): Promise<boolean> =>
  notWritten("workFiles");
