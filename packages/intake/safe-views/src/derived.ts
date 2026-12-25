// The files this package derives, its views of pages and its pictures: put under their digest, read back in pieces, and
// removed once no view names them.
import type { Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  abandonFile,
  beginFile,
  completeFile,
  deleteFile,
  type FileHeld,
  type FilesUnavailable,
  type FileUpload,
  putFile,
  putFilePart,
  readFile,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import { type Claimed, ifMine } from "./claims.ts";
import { accept, refuse } from "./outcome.ts";
import { digestOf, runIn, type ViewsState } from "./state.ts";
import { DERIVED, VIEW } from "./tables.ts";
import { HOUR } from "./values.ts";

/** A stream as the scanner's client answers one. */
export type Streamed = {
  getReader(): {
    read(): Promise<{ readonly done: boolean; readonly value?: Uint8Array | undefined }>;
    cancel(reason?: unknown): Promise<void>;
  };
};

/** The most of a file held at once, and the size of the pieces one is put and handed over in. */
const PIECE = 8 * 1_048_576;

/** The stream broke off, or its bytes are not those it was said to be. */
export type Broken = "broken";

const joined = (pieces: readonly Uint8Array[], size: number): Uint8Array => {
  const whole = new Uint8Array(size);
  let at = 0;
  for (const piece of pieces) {
    whole.set(piece, at);
    at += piece.length;
  }
  return whole;
};

/** A making that puts a file: the view claimed for it, and whether that view, and its file, are still there. */
export type Making = { readonly claimed: Claimed; readonly isStill: () => boolean };

/** The view, or its file, went while it was made: nothing was put, or what was is let go. */
export type Gone = "gone";

/** Names a file in the view it is made for, before it is put, so that it is not removed while it is, is let go with the
 *  view where that is forgotten, and is found where nothing comes to name it; or answers that there is no such view any
 *  more, for which nothing is put. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function putting(state: ViewsState, { claimed, isStill }: Making, digest: Sha256Hex): boolean {
  if (!isStill()) return false;
  const until = state.now() + HOUR;
  return ifMine(state, claimed, (tx, no) => {
    runIn(tx, sql`UPDATE ${VIEW} SET digest = ${digest} WHERE view_no = ${no}`);
    runIn(
      tx,
      sql`INSERT INTO ${DERIVED} (digest, loose_from, put_until) VALUES (${digest}, ${until}, ${until}) ON CONFLICT (digest) DO UPDATE SET loose_from = ${until}, put_until = ${until}`,
    );
  });
}

/** Lets a file go at the next run, unless a view names it then. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function letGo(state: ViewsState, tx: Transaction, digest: Sha256Hex): void {
  const now = state.now();
  runIn(
    tx,
    sql`INSERT INTO ${DERIVED} (digest, loose_from, put_until) VALUES (${digest}, ${now}, ${now}) ON CONFLICT (digest) DO UPDATE SET loose_from = ${now}`,
  );
}

export async function putWhole(
  state: ViewsState,
  making: Making,
  digest: Sha256Hex,
  bytes: Uint8Array,
): Promise<Outcome<number, FilesUnavailable | Gone>> {
  if (!putting(state, making, digest)) return refuse("gone");
  const put = await putFile(state.given.derived, digest, bytes);
  if (put.ok) return accept(bytes.length);
  if (put.code === "files_unavailable") return refuse(put.code);
  throw new TypeError(`safe views: a derived file was refused (${put.code})`);
}

/** Puts a stream whose digest is known, in parts, so that no more than one is held at once. An upload that comes to no
 *  file is abandoned, so that none of its parts stay. */
export async function putStream(
  state: ViewsState,
  making: Making,
  digest: Sha256Hex,
  stream: Streamed,
): Promise<Outcome<number, FilesUnavailable | Broken | Gone>> {
  const { derived } = state.given;
  const reader = stream.getReader();
  const open: { upload: FileUpload | FileHeld | null } = { upload: null };
  const put = await pour(state, making, digest, reader, open).catch(() => refuse("broken"));
  if (put.ok) return put;
  await reader.cancel().catch(() => undefined);
  if (open.upload !== null && open.upload !== "held") await abandonFile(derived, open.upload);
  return put;
}

async function pour(
  state: ViewsState,
  making: Making,
  digest: Sha256Hex,
  reader: ReturnType<Streamed["getReader"]>,
  open: { upload: FileUpload | FileHeld | null },
): Promise<Outcome<number, FilesUnavailable | Broken | Gone>> {
  const { derived } = state.given;
  let pieces: readonly Uint8Array[] = [];
  let held = 0;
  let size = 0;

  /** Puts the first so many of the bytes held as the next part. */
  const put = async (length: number): Promise<FilesUnavailable | Broken | Gone | null> => {
    const whole = joined(pieces, held);
    pieces = [whole.subarray(length)];
    held -= length;
    if (open.upload === null) {
      // It may be held already, and then this alone keeps it from being removed meanwhile.
      if (!putting(state, making, digest)) return "gone";
      const begun = await beginFile(derived, digest);
      if (!begun.ok) return begun.code;
      open.upload = begun.value;
    }
    if (!making.isStill()) return "gone";
    if (open.upload === "held") return null;
    const done = await putFilePart(derived, open.upload, whole.subarray(0, length));
    if (!done.ok) return done.code === "files_unavailable" ? done.code : "broken";
    open.upload = done.value;
    return null;
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value === undefined || value.length === 0) continue;
    pieces = [...pieces, value];
    held += value.length;
    size += value.length;
    while (held > PIECE) {
      const failed = await put(PIECE);
      if (failed !== null) return refuse(failed);
    }
  }
  if (open.upload === null) {
    if (!putting(state, making, digest)) return refuse("gone");
    const whole = await putFile(derived, digest, joined(pieces, held));
    return whole.ok ? accept(size) : refuse(whole.code === "files_unavailable" ? whole.code : "broken");
  }
  if (held > 0) {
    const failed = await put(held);
    if (failed !== null) return refuse(failed);
  }
  if (open.upload === "held") return accept(size);
  // Named once more, since the stream may have taken long: what is put is found for an hour from here.
  if (!putting(state, making, digest)) return refuse("gone");
  const whole = await completeFile(derived, open.upload);
  return whole.ok ? accept(size) : refuse(whole.code === "files_unavailable" ? whole.code : "broken");
}

/** A file handed over in pieces, ending in an error where one can't be read, or where whoever reads it may no longer
 *  have it once one was read, so that it is never short. */
async function* inPieces(
  size: number,
  mayHave: () => boolean,
  read: (offset: number, length: number) => Promise<Uint8Array>,
): AsyncGenerator<Uint8Array> {
  for (let offset = 0; offset < size; ) {
    const piece = await read(offset, Math.min(PIECE, size - offset));
    if (!mayHave()) throw new Error("safe views: a file being read may no longer be seen");
    if (piece.length === 0) throw new Error("safe views: a file ended before its size");
    offset += piece.length;
    yield piece;
  }
}

export const derivedPieces = (
  state: ViewsState,
  digest: Sha256Hex,
  size: number,
  mayHave: () => boolean,
): AsyncIterable<Uint8Array> =>
  inPieces(size, mayHave, async (offset, length) => {
    const got = await readFile(state.given.derived, digest, { offset, length });
    if (!got.ok) throw new Error(`safe views: a derived file could not be read (${got.code})`);
    return got.value.bytes;
  });

// ---- removing those nothing names ----

const loose = (state: ViewsState) =>
  state.row(
    sql`SELECT digest, loose_from FROM ${DERIVED} d WHERE NOT EXISTS (SELECT 1 FROM ${VIEW} WHERE digest = d.digest) ORDER BY loose_from LIMIT 1`,
  );

export function clearDue(state: ViewsState): number | null {
  const first = loose(state);
  return first === null ? null : Number(first.loose_from);
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function clearLoose(state: ViewsState, until: number): Promise<boolean> {
  let did = false;
  while (state.now() < until) {
    const row = loose(state);
    if (row === null || Number(row.loose_from) > state.now()) break;
    const digest = digestOf(row.digest);
    const gone = await deleteFile(state.given.derived, digest);
    const now = state.now();
    if (!gone.ok) {
      state.write((tx) => runIn(tx, sql`UPDATE ${DERIVED} SET loose_from = ${now + 300_000} WHERE digest = ${digest}`));
      continue;
    }
    state.write((tx) => {
      // A view that came to name it while it was being removed may have lost its bytes: one made is made again, and one
      // being made finds its file named no more as it ends.
      runIn(
        tx,
        sql`UPDATE ${VIEW} SET digest = NULL, due = iif(state = 'made', ${now}, due), state = iif(state = 'made', 'asked', state) WHERE digest = ${digest}`,
      );
      // Where a making may still put it, it is removed once more when none can.
      runIn(tx, sql`DELETE FROM ${DERIVED} WHERE digest = ${digest} AND put_until <= ${now}`);
      runIn(tx, sql`UPDATE ${DERIVED} SET loose_from = put_until WHERE digest = ${digest}`);
    });
    did = true;
  }
  return did;
}
