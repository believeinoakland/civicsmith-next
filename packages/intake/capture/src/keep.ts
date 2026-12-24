// The files: how bytes are put, held in pieces until they are one, read back, and given out raw. Every file is in the
// ledger (`FILE`) before its bytes are put, since the store can't list what it holds. Bytes are put before any row
// names them; meanwhile an intent does, so that `capture-clear` leaves them alone.
import { detectFormat } from "@civicsmith/found-formats";
import type { RangeSource } from "@civicsmith/found-formats-container";
import { type Instant, type Outcome, type Sha256Hex, sha256, startSha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  abandonFile,
  beginFile,
  completeFile,
  deleteFile,
  type FileStore,
  type FileUpload,
  putFile,
  putFilePart,
  type RangeMalformed,
  readFile,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { settleGiven } from "./feed.ts";
import { type FileKind, kindFrom } from "./kinds.ts";
import { insert, remove, rowOf, runIn, update } from "./rows.ts";
import { claim, keep, nextNumber, release, State } from "./state.ts";
import {
  COMPANION,
  DOCUMENT,
  FILE,
  type FileRow,
  INTENT,
  LOAD,
  PART,
  PIECE,
  type PieceRow,
  REDACTION,
  REQUEST,
  SPOOL,
  type SpoolRow,
  type StoreWord,
  WAITING,
} from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

// canon:57kkxv — An upload is one capture under the digest of the whole file
export const UPLOAD_PART_BYTES = 8_388_608;

const DAY = 86_400_000;
const MINUTE = 60_000;
/** Longer than a run can last, since a claim is never renewed. */
export const RUN_CLAIM = 20 * MINUTE;

/** Bytes that are held: their digest and size, and the spool whose pieces they still are, `null` once they are whole. */
export type Kept = { readonly digest: Sha256Hex; readonly bytes: number; readonly spool: string | null };
/** The spool is not there: it was dropped, or nothing was added to it for its whole term. */
type SpoolGone = "spool_gone";

export const storeOf = (state: State, store: StoreWord): FileStore =>
  store === "captured" ? state.given.files : state.given.derived;
/** A file's row in the ledger. */
export function fileRow(state: State, digest: Sha256Hex, store: StoreWord = "captured"): FileRow | null {
  const [row] = state.rows(sql`SELECT * FROM ${FILE} WHERE digest = ${digest} AND store = ${store}`);
  return row === undefined ? null : rowOf(FILE, row);
}
/** In what form a file is held now: `none`, as one that is on its way or is being cleared; `pieces`, which a purge of the
 *  whole store takes, so that whoever must keep it longer has it made whole first (`outOfPieces`); `whole`; or `unsound`,
 *  what is held under the digest being other bytes. */
export type FileStands = "none" | "pieces" | "whole" | "unsound";
const STANDS: Readonly<Record<FileRow["state"], FileStands>> = {
  arriving: "none",
  pieces: "pieces",
  assembling: "pieces",
  whole: "whole",
  unsound: "unsound",
  clearing: "none",
};
export function fileStands(state: State, digest: Sha256Hex, store: StoreWord = "captured"): FileStands {
  const row = fileRow(state, digest, store);
  return row === null ? "none" : STANDS[row.state];
}
/** Whether a row may name these captured bytes now, in whatever form: asked in the transaction that writes it, since a
 *  file may have been cleared since it was put or last seen. */
export const isHeld = (state: State, digest: Sha256Hex): boolean => fileStands(state, digest) !== "none";

// ---- putting ----

/** Writes, before their bytes are put, that these files are about to be named, so that none is cleared meanwhile. One
 *  just being cleared refuses. By a transaction of its own; an intent ends by itself, a day on. */
// canon:rmtktn — The consequences of a change are written before the record of the change
export const intend = (
  state: State,
  digests: readonly Sha256Hex[],
  store: StoreWord = "captured",
): Outcome<true, C.FilesUnavailable> =>
  state.transact(null, (tx) => {
    for (const digest of digests) {
      const held = fileRow(state, digest, store);
      if (held?.state === "clearing") return refuse("files_unavailable");
      if (held === null) insert(tx, FILE, newFile(state, digest, store, "arriving"));
      insert(tx, INTENT, { n: nextNumber(tx, "intent"), digest, store, until_at: state.later(DAY) });
    }
    return accept(true);
  });
const newFile = (state: State, digest: Sha256Hex, store: StoreWord, is: FileRow["state"]) =>
  ({ digest, store, state: is, done: 0, tries: 0, touched: state.instant() }) as const;

/** Ends one intent of each of these files, which the open transaction has named: another's stands. */
export function intended(tx: Transaction, digests: readonly Sha256Hex[], store: StoreWord = "captured"): void {
  for (const digest of digests)
    runIn(
      tx,
      sql`DELETE FROM ${INTENT} WHERE n = (SELECT MIN(n) FROM ${INTENT} WHERE digest = ${digest} AND store = ${store})`,
    );
}
/** Lets go of bytes that were kept and are not to be filed after all: else they would stay for a day. */
export const giveUp = (state: State, { digest }: Kept, store: StoreWord = "captured"): void =>
  void state.transact(null, (tx) => {
    intended(tx, [digest], store);
    return accept(letGo(tx, state, [digest], store));
  });

/** Puts bytes held in memory as one file, writing the intent first. What is known to be unsound under the digest is
 *  taken away before, since the store looks at nothing it holds already. */
export async function putWhole(
  state: State,
  bytes: Uint8Array,
  store: StoreWord = "captured",
): Promise<Outcome<Kept, C.FilesUnavailable>> {
  const digest = sha256(bytes);
  const going = intend(state, [digest], store);
  if (!going.ok) return going;
  const stands = fileStands(state, digest, store);
  if (stands === "whole" || stands === "pieces")
    return accept({
      digest,
      bytes: bytes.length,
      spool: stands === "whole" ? null : (fileRow(state, digest, store)?.spool ?? null),
    });
  const files = storeOf(state, store);
  if (stands === "unsound") {
    const gone = await takeAway(state, digest, store);
    if (!gone.ok) return gone;
  }
  const put = await putFile(files, digest, bytes);
  if (!put.ok) return unavailable(put);
  state.transact(null, (tx) => accept(becameWhole(tx, state, digest, store, bytes.length)));
  return accept({ digest, bytes: bytes.length, spool: null });
}
/** Takes away what is known to be unsound, so that the file can be put again. It is marked as being cleared meanwhile,
 *  so that nobody puts it before it is gone and loses that; a run that is cut off here leaves the rest to
 *  `capture-clear`, once it is surely over. */
async function takeAway(
  state: State,
  digest: Sha256Hex,
  store: StoreWord = "captured",
): Promise<Outcome<true, C.FilesUnavailable>> {
  const became = (from: FileRow["state"], to: FileRow["state"], loose: Instant | null) =>
    state.transact(null, (tx) => {
      if (fileRow(state, digest, store)?.state !== from) return refuse("files_unavailable");
      update(tx, FILE, { digest, store }, { state: to, loose });
      return accept(true as const);
    });
  const marked = became("unsound", "clearing", state.later(RUN_CLAIM));
  if (!marked.ok) return marked;
  const gone = await deleteFile(storeOf(state, store), digest);
  if (gone.ok) return became("clearing", "arriving", null);
  became("clearing", "unsound", null);
  return unavailable(gone);
}
/** A refusal of the store's: that it can't be reached is an answer, and any other is a defect here. */
const unavailable = (refused: { readonly ok: false; readonly code: string }) => {
  if (refused.code !== "files_unavailable") must(refused, "a file");
  return refuse("files_unavailable");
};

/** The whole is held and is its digest's bytes: its pieces go, and the feed may tell of it. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function becameWhole(tx: Transaction, state: State, digest: Sha256Hex, store: StoreWord, bytes: number): void {
  const row = fileRow(state, digest, store);
  if (row === null) insert(tx, FILE, newFile(state, digest, store, "arriving"));
  update(tx, FILE, { digest, store }, { state: "whole", bytes, ...NOT_BEING_MADE, touched: state.instant() });
  if (row?.spool) releasePieces(tx, state, row.spool);
  if (store === "captured") settleGiven(tx, state, digest, true);
}
const NOT_BEING_MADE = { spool: null, upload_json: null, done: 0, hash: null, tries: 0 } as const;

// ---- spools ----

const spoolRow = (state: State, spool: string): SpoolRow | null => {
  const [row] = state.rows(sql`SELECT * FROM ${SPOOL} WHERE spool = ${spool}`);
  return row === undefined ? null : rowOf(SPOOL, row);
};
const piecesOf = (state: State, spool: string): readonly PieceRow[] =>
  state.rows(sql`SELECT * FROM ${PIECE} WHERE spool = ${spool} ORDER BY idx`).map((row) => rowOf(PIECE, row));

/** Begins a spool for bytes whose digest is known only at their end, and answers its id. `owner` is the id of what it
 *  is for. It is dropped when nothing was added to it for its term, a day unless stated. */
function openSpool(state: State, owner: string, term: number = DAY): string {
  const spool = state.word();
  state.transact(null, (tx) => accept(openSpoolIn(tx, state, spool, owner, term)));
  return spool;
}
/** Begins one under an id the caller drew, in the transaction that writes the row it is for. */
export const openSpoolIn = (tx: Transaction, state: State, spool: string, owner: string, term: number): void =>
  insert(tx, SPOOL, {
    spool,
    owner,
    bytes: 0,
    hash: startSha256().snapshot(),
    term,
    until_at: state.later(term),
  });
/** Adds a spool's next piece, by its place from 0, and answers how many it holds. Each piece is of `UPLOAD_PART_BYTES`
 *  but the last, which is shorter; the piece last kept may be given again, and changes nothing. */
export async function addToSpool(
  state: State,
  spool: string,
  index: number,
  bytes: Uint8Array,
): Promise<Outcome<number, C.FilesUnavailable | C.PartMalformed | SpoolGone>> {
  const digest = sha256(bytes);
  /** How many it holds, where nothing is to be added; the spool, where this piece is its next. */
  const judged = (): Outcome<number | SpoolRow, C.PartMalformed | SpoolGone> => {
    const row = spoolRow(state, spool);
    if (row === null || row.until_at === null) return refuse("spool_gone");
    const held = piecesOf(state, spool);
    const last = held.at(-1);
    if (last?.idx === index && last.digest === digest) return accept(held.length);
    const follows = index === held.length && (last === undefined || last.bytes === UPLOAD_PART_BYTES);
    const fits = bytes.length > 0 && bytes.length <= UPLOAD_PART_BYTES && row.digest === null;
    return follows && fits ? accept(row) : refuse("part_malformed");
  };
  const first = judged();
  if (!first.ok) return first;
  if (typeof first.value === "number") return accept(first.value);
  const kept = await putWhole(state, bytes);
  if (!kept.ok) return kept;
  const added = state.transact(null, (tx): Outcome<number, C.FilesUnavailable | C.PartMalformed | SpoolGone> => {
    // The spool may have gone meanwhile, or this place in it been taken.
    const now = judged();
    if (!now.ok) return now;
    if (typeof now.value === "number") {
      intended(tx, [digest]);
      return accept(now.value);
    }
    if (!isHeld(state, digest)) return refuse("files_unavailable");
    const row = now.value;
    insert(tx, PIECE, { spool, idx: index, digest, bytes: bytes.length });
    intended(tx, [digest]);
    const hash = startSha256(row.hash);
    hash.update(bytes);
    const to = { bytes: row.bytes + bytes.length, hash: hash.snapshot(), until_at: state.later(row.term) };
    update(tx, SPOOL, { spool }, to);
    return accept(index + 1);
  });
  if (!added.ok) giveUp(state, kept.value);
  return added;
}
/** Ends a spool, and answers what it came to: one of a single piece is a whole file at once, and one of more stays
 *  pieces until the alarm has made them one (`workFiles`). An intent names the file from then on. Asked again it
 *  answers the same. The spool is still its owner's, who drops it (`dropSpool`) as the file is filed or given up. */
export async function endSpool(state: State, spool: string): Promise<Outcome<Kept, C.FilesUnavailable | SpoolGone>> {
  const row = spoolRow(state, spool);
  if (row === null || row.until_at === null) return refuse("spool_gone");
  if (row.bytes === 0) return putWhole(state, new Uint8Array());
  const digest = row.digest ?? startSha256(row.hash).digest();
  const going = intend(state, [digest]);
  if (!going.ok) return going;
  const before = fileRow(state, digest);
  const [only, ...rest] = piecesOf(state, spool);
  if (only === undefined && before?.state !== "whole") return refuse("spool_gone");
  if (rest.length > 0 && before?.state === "unsound") {
    const gone = await takeAway(state, digest);
    if (!gone.ok) return gone;
  }
  return state.transact(null, (tx) => {
    if (spoolRow(state, spool) === null) return refuse("spool_gone");
    update(tx, SPOOL, { spool }, { digest, until_at: state.later(row.term) });
    const held = fileRow(state, digest);
    if (held === null || held.state === "clearing") return refuse("files_unavailable");
    if (held.state === "arriving" || held.state === "unsound") {
      if (held.spool !== null && held.spool !== spool) releasePieces(tx, state, held.spool);
      const to = { ...NOT_BEING_MADE, spool, state: "pieces", bytes: row.bytes, touched: state.instant() } as const;
      update(tx, FILE, { digest, store: "captured" }, to);
    }
    const now = fileRow(state, digest);
    return accept({ digest, bytes: row.bytes, spool: now?.state === "whole" ? null : (now?.spool ?? null) });
  });
}
/** Lets a spool go for its owner. Its pieces go with it, but where they are all there is yet of a file: then they stay
 *  until that is whole, or is cleared. One that is gone is none. */
export function dropSpool(tx: Transaction, state: State, spool: string): void {
  const row = spoolRow(state, spool);
  if (row === null) return;
  const [file] = state.rows(sql`SELECT digest FROM ${FILE} WHERE spool = ${spool}`);
  if (file === undefined) dropPieces(tx, state, spool);
  else update(tx, SPOOL, { spool }, { until_at: null });
  if (row.digest !== null) letGo(tx, state, [row.digest]);
}
/** Ends a file's need of a spool's pieces. An owner who still has the spool keeps the row, which says how it ended. */
export function releasePieces(tx: Transaction, state: State, spool: string): void {
  if (spoolRow(state, spool)?.until_at === null) return dropPieces(tx, state, spool);
  letPiecesGo(tx, state, spool);
}
function dropPieces(tx: Transaction, state: State, spool: string): void {
  letPiecesGo(tx, state, spool);
  remove(tx, SPOOL, { spool });
}
function letPiecesGo(tx: Transaction, state: State, spool: string): void {
  const digests = piecesOf(state, spool).map((piece) => piece.digest);
  remove(tx, PIECE, { spool });
  letGo(tx, state, digests);
}

/** Keeps a file as its bytes arrive, by a spool of its own, which is gone again as this answers. One of more than
 *  `most` bytes is stopped and let go, the detail saying how many had come. A stream that throws is let go, and
 *  throws. Whoever then files nothing gives it up (`giveUp`). */
export async function keepStream(
  state: State,
  owner: string,
  file: AsyncIterable<Uint8Array>,
  most: number,
): Promise<Outcome<Kept, C.FilesUnavailable | "too_large", { readonly bytes?: number }>> {
  const buffer = new Uint8Array(Math.min(UPLOAD_PART_BYTES, most));
  let filled = 0;
  let came = 0;
  let pieces = 0;
  let spool: string | null = null;
  const add = async (): Promise<Outcome<number, C.FilesUnavailable>> => {
    spool ??= openSpool(state, owner);
    const added = await addToSpool(state, spool, pieces, buffer.slice(0, filled));
    if (!added.ok) return unavailable(added);
    pieces = added.value;
    filled = 0;
    return added;
  };
  try {
    // Leaving the loop, by whichever way, ends the stream at its source.
    for await (const chunk of file) {
      came += chunk.length;
      if (came > most) return refuse("too_large", { bytes: came });
      for (let at = 0; at < chunk.length; ) {
        if (filled === buffer.length) {
          const added = await add();
          if (!added.ok) return added;
        }
        const taken = chunk.subarray(at, at + buffer.length - filled);
        buffer.set(taken, filled);
        filled += taken.length;
        at += taken.length;
      }
    }
    if (spool === null) return await putWhole(state, buffer.slice(0, filled));
    if (filled > 0) {
      const added = await add();
      if (!added.ok) return added;
    }
    const ended = await endSpool(state, spool);
    return ended.ok ? ended : unavailable(ended);
  } finally {
    const mine: string | null = spool;
    if (mine !== null) state.transact(null, (tx) => accept(dropSpool(tx, state, mine)));
  }
}

// ---- reading ----

/** The captured bytes as a source read by range, over the whole file or the pieces it still is; `null` for a digest
 *  that nothing here holds. What can't be reached throws, which the readers of files take as unreadable. */
export function sourceOf(state: State, file: Kept | Sha256Hex): RangeSource | null {
  const digest = typeof file === "string" ? file : file.digest;
  const row = isHeld(state, digest) ? fileRow(state, digest) : null;
  if (row?.bytes == null) return null;
  return {
    size: row.bytes,
    async read(offset, length) {
      const read = await readBytes(state, digest, offset, length);
      if (!read.ok) throw new Error(`capture: a file could not be read (${read.code})`);
      return read.value;
    },
  };
}
/** What kind a file is, by its bytes and then by its declared type; its name only tells a sheet's text from other text. */
export async function kindOf(
  state: State,
  kept: Kept,
  mediaType: string | null,
  name: string | null,
): Promise<Outcome<FileKind, C.FilesUnavailable>> {
  const source = sourceOf(state, kept);
  const kind = source === null ? null : kindFrom(await detectFormat(source, mediaType), mediaType, name);
  return kind === null ? refuse("files_unavailable") : accept(kind);
}
/** A range of a captured file, one past the end cut there, whether or not it may be used. */
export async function readBytes(
  state: State,
  digest: Sha256Hex,
  offset: number,
  length: number,
): Promise<Outcome<Uint8Array, C.FileAbsent | RangeMalformed | C.FilesUnavailable>> {
  if (![offset, length].every((n) => Number.isSafeInteger(n) && n >= 0)) return refuse("range_malformed");
  const row = isHeld(state, digest) ? fileRow(state, digest) : null;
  if (row?.bytes == null) return refuse("file_absent");
  const end = Math.min(offset + length, row.bytes);
  if (offset >= end) return accept(new Uint8Array());
  if (row.spool === null) {
    const read = await readFile(state.given.files, digest, { offset, length: end - offset });
    return read.ok ? accept(read.value.bytes) : read;
  }
  const found = new Uint8Array(end - offset);
  let start = 0;
  for (const piece of piecesOf(state, row.spool)) {
    const from = Math.max(offset, start);
    const to = Math.min(end, start + piece.bytes);
    if (from < to) {
      const read = await readFile(state.given.files, piece.digest, { offset: from - start, length: to - from });
      if (!read.ok) {
        // The pieces may have become one meanwhile, and are read no more.
        return fileRow(state, digest)?.spool === row.spool ? read : readBytes(state, digest, offset, length);
      }
      found.set(read.value.bytes, from - offset);
    }
    start += piece.bytes;
  }
  // A purge takes the pieces of what the team was putting in, and leaves the file's row.
  if (start < end) return refuse("file_absent");
  return accept(found);
}
export const rawFiles: typeof C.rawFiles = (capturing) => {
  const state = State.of(capturing);
  /** Bytes that are no file of the record's yet, as of an upload, are none for whoever reads by digest. */
  const row = (digest: Sha256Hex) =>
    isHeld(state, digest) && isRecords(state, digest) ? fileRow(state, digest) : null;
  return {
    async size(capture) {
      const bytes = row(capture)?.bytes ?? null;
      return bytes === null ? refuse("file_absent") : accept(bytes);
    },
    async read(capture, offset, length) {
      const bytes = row(capture)?.bytes ?? null;
      if (bytes === null) return refuse("file_absent");
      // As the store reads a file that is whole: a range begins at a byte the file holds, and takes one or more.
      if (offset >= bytes || length < 1) return refuse("range_malformed");
      return readBytes(state, capture, offset, length);
    },
  };
};

// ---- what names a file ----

const any = (state: State, statements: readonly ReturnType<typeof sql>[]): boolean =>
  statements.some((statement) => state.rows(statement).length > 0);
/** Whether the record took the file in, or it waits: a document's, a part's, or that of a copy or a file that waits. */
const isRecords = (state: State, digest: Sha256Hex): boolean =>
  any(state, [
    sql`SELECT 1 AS named FROM ${DOCUMENT} WHERE capture = ${digest} LIMIT 1`,
    sql`SELECT 1 AS named FROM ${PART} WHERE capture = ${digest} LIMIT 1`,
    sql`SELECT 1 AS named FROM ${REDACTION} WHERE copy = ${digest} LIMIT 1`,
    sql`SELECT 1 AS named FROM ${WAITING} WHERE digest = ${digest} LIMIT 1`,
  ]);
/** Whether any row of this package's names a file: a document, a part, a copy or a file that waits, a request's load
 *  or fetch, a spool or a piece of one, a companion, or an intent. An archive's entry names none: the archive's own
 *  bytes hold it. */
export const namesStill = (state: State, digest: Sha256Hex, store: StoreWord): boolean =>
  any(state, [sql`SELECT 1 AS named FROM ${INTENT} WHERE digest = ${digest} AND store = ${store} LIMIT 1`]) ||
  (store === "derived"
    ? any(state, [sql`SELECT 1 AS named FROM ${COMPANION} WHERE digest = ${digest} LIMIT 1`])
    : isRecords(state, digest) ||
      any(state, [
        sql`SELECT 1 AS named FROM ${PIECE} WHERE digest = ${digest} LIMIT 1`,
        sql`SELECT 1 AS named FROM ${SPOOL} WHERE digest = ${digest} AND until_at IS NOT NULL LIMIT 1`,
        sql`SELECT 1 AS named FROM ${LOAD} WHERE capture = ${digest} LIMIT 1`,
        sql`SELECT 1 AS named FROM ${REQUEST} WHERE json_extract(served, '$.digest') = ${digest}
            OR json_extract(served, '$.rendered.digest') = ${digest} LIMIT 1`,
      ]));
/** The captured files a document's own rows name: its capture, its page's parts, and redacted copies that wait. */
export const filesNamedBy = (state: State, document: C.InformationId): readonly Sha256Hex[] =>
  state
    .rows(
      sql`SELECT capture AS digest FROM ${DOCUMENT} WHERE document = ${document} AND capture IS NOT NULL
          UNION SELECT capture AS digest FROM ${PART} WHERE document = ${document} AND capture IS NOT NULL
          UNION SELECT copy AS digest FROM ${REDACTION} WHERE document = ${document} AND copy IS NOT NULL`,
    )
    .map((row) => row.digest as Sha256Hex);
/** Says that a row named these files and names them no more: `capture-clear` removes each that no row names by then. */
export function letGo(
  tx: Transaction,
  state: State,
  digests: readonly Sha256Hex[],
  store: StoreWord = "captured",
): void {
  for (const digest of digests) update(tx, FILE, { digest, store }, { loose: state.instant() });
}

// ---- the whole of what came in parts ----

/** A step's own word that it can do nothing before an instant: the store can't be reached, or another run is at it. */
export const wait = (state: State, step: string): void =>
  void state.transact(null, (tx) => accept(keep(tx, `${step} waits`, state.later(MINUTE))));
/** When a step may begin, given when it wants to. */
export const waited = (state: State, step: string, next: Instant | null): Instant | null => {
  const until = state.kept(`${step} waits`) as Instant | null;
  return next !== null && until !== null && Date.parse(until) > Date.parse(next) ? until : next;
};

const FILES_STEP = "files";
/** The most pieces put or ranges read back in one run, whatever the clock says: an alarm has only so much processor. */
const MOST_PIECES = 24;
const TRIES = 3;

const waiting = (state: State): FileRow | null => {
  const [row] = state.rows(
    sql`SELECT * FROM ${FILE} WHERE state IN ('pieces', 'assembling') ORDER BY touched, digest LIMIT 1`,
  );
  return row === undefined ? null : rowOf(FILE, row);
};
/** When a file next waits to be made one of its pieces, read back, and told of. */
export const nextFiles = (state: State, _now: Instant): Instant | null =>
  waited(state, FILES_STEP, waiting(state)?.touched ?? null);
/** Makes files one of their pieces, reads each back and holds it to its digest, and lets the feed tell of it. Each
 *  piece is noted as it is put, so a run that is cut off is gone on with by the next. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export async function workFiles(state: State, _ctx: CallContext, until: number): Promise<boolean> {
  const held = claim(state, "files-made-whole", RUN_CLAIM);
  if (held === null) {
    wait(state, FILES_STEP);
    return false;
  }
  let moved = false;
  try {
    for (let done = 0; done < MOST_PIECES && state.now() < until; done += 1) {
      const row = waiting(state);
      if (row === null) break;
      if (!(await stepOf(state, row))) {
        wait(state, FILES_STEP);
        break;
      }
      moved = true;
    }
  } finally {
    release(state, held);
  }
  return moved;
}

/** Whether a captured file needs no pieces any more, those it is still read from made one now: for what is to outlast them.
 *  `false` where that can't be done now, the store being away or another run at it. */
export async function outOfPieces(state: State, digest: Sha256Hex): Promise<boolean> {
  const inPieces = (): FileRow | null => {
    const row = fileRow(state, digest);
    return row?.spool != null && fileStands(state, digest) === "pieces" ? row : null;
  };
  if (inPieces() === null) return true;
  const held = claim(state, "files-made-whole", RUN_CLAIM);
  if (held === null) return false;
  try {
    for (let row = inPieces(); row !== null; row = inPieces()) if (!(await stepOf(state, row))) return false;
    return true;
  } finally {
    release(state, held);
  }
}

/** Does one step of a file's putting together; `false` where the store can't be reached. */
async function stepOf(state: State, row: FileRow): Promise<boolean> {
  const { digest, spool } = row;
  const files = state.given.files;
  const pieces = spool === null ? [] : piecesOf(state, spool);
  const to = (change: Partial<FileRow>) =>
    void state.transact(null, (tx) =>
      accept(update(tx, FILE, { digest, store: "captured", state: row.state }, change)),
    );
  const readingBack = { state: "assembling", upload_json: null, done: 0, hash: null } as const;

  if (row.state === "pieces") {
    if (pieces.length === 0) return unsound(state, row);
    const [only] = pieces;
    // One piece is the whole: it was put under this very digest, and in one, which the store holds to it.
    if (pieces.length === 1 && only?.digest === digest) {
      state.transact(null, (tx) => accept(becameWhole(tx, state, digest, "captured", only.bytes)));
      return true;
    }
    const begun = await beginFile(files, digest);
    if (!begun.ok) return false;
    to(begun.value === "held" ? readingBack : { state: "assembling", upload_json: begun.value, done: 0, hash: null });
    return true;
  }
  const upload: FileUpload | null = row.upload_json;
  if (upload !== null && row.done < pieces.length) {
    const piece = pieces[row.done] as PieceRow;
    const read = await readFile(files, piece.digest, { offset: 0, length: piece.bytes });
    if (!read.ok && read.code === "files_unavailable") return false;
    if (!read.ok || sha256(read.value.bytes) !== piece.digest) {
      const left = await abandonFile(files, upload);
      if (!left.ok) return false;
      // The piece is said to be so too, so that the next arrival puts it again and doesn't take it as held.
      const its = fileRow(state, piece.digest);
      if (its?.state === "whole") unsound(state, its);
      return unsound(state, row);
    }
    const put = await putFilePart(files, upload, read.value.bytes);
    if (put.ok) to({ upload_json: put.value, done: row.done + 1 });
    else if (put.code === "upload_lost") to({ state: "pieces", upload_json: null, done: 0 });
    else if (put.code === "files_unavailable") return false;
    else must(put, "a file's part");
    return true;
  }
  if (upload !== null) {
    const made = await completeFile(files, upload);
    if (made.ok) to(readingBack);
    else if (made.code === "upload_lost") to({ state: "pieces", upload_json: null, done: 0 });
    else if (made.code === "files_unavailable") return false;
    else return unsound(state, row);
    return true;
  }
  return readBack(state, row, pieces.length > 0);
}

/** Reads one range of the whole back; at its end, holds it to its digest. */
// canon:57kkxv — An upload is one capture under the digest of the whole file
async function readBack(state: State, row: FileRow, again: boolean): Promise<boolean> {
  const { digest, bytes } = row;
  const files = state.given.files;
  const read = await readFile(files, digest, { offset: row.done, length: UPLOAD_PART_BYTES });
  if (!read.ok && read.code === "files_unavailable") return false;
  if (read.ok && read.value.size === bytes && read.value.bytes.length > 0) {
    const hash = row.hash === null ? startSha256() : startSha256(row.hash);
    hash.update(read.value.bytes);
    const done = row.done + read.value.bytes.length;
    const found = done >= read.value.size ? hash.digest() : null;
    if (found === null || found === digest) {
      state.transact(null, (tx) => {
        // One put anew meanwhile isn't this run's to speak of.
        if (fileRow(state, digest)?.state !== "assembling") return accept(undefined);
        if (found !== null) return accept(becameWhole(tx, state, digest, "captured", done));
        return accept(update(tx, FILE, { digest, store: "captured" }, { done, hash: hash.snapshot() }));
      });
      return true;
    }
  }
  if (!again || row.tries + 1 >= TRIES) return unsound(state, row);
  const gone = await deleteFile(files, digest);
  if (!gone.ok) return false;
  const anew = { state: "pieces", done: 0, hash: null, tries: row.tries + 1 } as const;
  state.transact(null, (tx) => accept(update(tx, FILE, { digest, store: "captured", state: "assembling" }, anew)));
  return true;
}
/** Says for good that what is held is not the digest's bytes, so that the document says so and doesn't wait. What there
 *  is stays as it is, and the next arrival of the same bytes puts the file again. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
function unsound(state: State, { digest, state: was }: FileRow): true {
  state.transact(null, (tx) => {
    if (fileRow(state, digest)?.state !== was) return accept(undefined);
    const to = { state: "unsound", upload_json: null, done: 0, hash: null, touched: state.instant() } as const;
    update(tx, FILE, { digest, store: "captured" }, to);
    return accept(settleGiven(tx, state, digest, false));
  });
  return true;
}

/** Has the whole of a captured file read back anew, since whoever read it from the store found it missing or to be other
 *  bytes. The word of neither is taken: the reading says whether it is sound. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export const readAnew = (state: State, digest: Sha256Hex): void =>
  void state.transact(null, (tx) => {
    const to = { ...NOT_BEING_MADE, state: "assembling", touched: state.instant() } as const;
    return accept(update(tx, FILE, { digest, store: "captured", state: "whole" }, to));
  });

/** Enters a file in the ledger that a team's copy put back holds already, for the rebuild, which reads no file. One
 *  that may have been put in parts is read back before anything tells of it, since the copy doesn't say whether it was. */
export function enterHeld(
  tx: Transaction,
  state: State,
  digest: Sha256Hex,
  bytes: number,
  store: StoreWord = "captured",
): void {
  if (fileRow(state, digest, store) !== null) return;
  const parts = store === "captured" && bytes > UPLOAD_PART_BYTES;
  insert(tx, FILE, { ...newFile(state, digest, store, parts ? "assembling" : "whole"), bytes });
}
