// The files this package derives, its views of pages and its pictures: put under their digest, read back in pieces, and
// removed once no view names them.
import { type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import {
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

/** Says, before a derived file is put, that it is: so that one that no view comes to name is found and removed. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
function putting(state: ViewsState, digest: Sha256Hex): void {
  const from = state.now() + HOUR;
  state.write((tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${DERIVED} (digest, loose_from) VALUES (${digest}, ${from}) ON CONFLICT (digest) DO UPDATE SET loose_from = ${from}`,
    ),
  );
}

/** Whether a file put is there still, as far as is known: one put while it was being removed may have gone with that. */
export const isPut = (tx: Transaction, digest: Sha256Hex): boolean =>
  runIn(tx, sql`SELECT 1 AS put FROM ${DERIVED} WHERE digest = ${digest} AND loose_from > 0`).length > 0;

export async function putWhole(state: ViewsState, bytes: Uint8Array): Promise<Outcome<Sha256Hex, FilesUnavailable>> {
  const digest = sha256(bytes);
  putting(state, digest);
  const put = await putFile(state.given.derived, digest, bytes);
  if (put.ok) return accept(digest);
  if (put.code === "files_unavailable") return refuse(put.code);
  throw new TypeError(`safe views: a derived file was refused (${put.code})`);
}

/** Puts a stream whose digest is known, in parts, so that no more than one is held at once. */
export async function putStream(
  state: ViewsState,
  digest: Sha256Hex,
  stream: Streamed,
): Promise<Outcome<number, FilesUnavailable | Broken>> {
  putting(state, digest);
  const { derived } = state.given;
  const reader = stream.getReader();
  let pieces: readonly Uint8Array[] = [];
  let held = 0;
  let size = 0;
  let upload: FileUpload | FileHeld | null = null;

  /** Puts the first so many of the bytes held as the next part. */
  const put = async (length: number): Promise<FilesUnavailable | Broken | null> => {
    const whole = joined(pieces, held);
    pieces = [whole.subarray(length)];
    held -= length;
    if (upload === null) {
      const begun = await beginFile(derived, digest);
      if (!begun.ok) return begun.code;
      upload = begun.value;
    }
    if (upload === "held") return null;
    const done: Awaited<ReturnType<typeof putFilePart>> = await putFilePart(derived, upload, whole.subarray(0, length));
    if (!done.ok) return done.code === "files_unavailable" ? done.code : "broken";
    upload = done.value;
    return null;
  };

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value === undefined || value.length === 0) continue;
      pieces = [...pieces, value];
      held += value.length;
      size += value.length;
      while (held > PIECE) {
        const failed = await put(PIECE);
        if (failed === null) continue;
        await reader.cancel();
        return refuse(failed);
      }
    }
  } catch {
    return refuse("broken");
  }
  const isInParts = size > PIECE;
  if (isInParts && held > 0) {
    const failed = await put(held);
    if (failed !== null) return refuse(failed);
  }
  // What `put` left is not seen by the compiler, which takes the first value for the last.
  const last = upload as FileUpload | FileHeld | null;
  if (last === "held") return accept(size);
  const whole =
    last === null ? await putFile(derived, digest, joined(pieces, held)) : await completeFile(derived, last);
  return whole.ok ? accept(size) : refuse(whole.code === "files_unavailable" ? whole.code : "broken");
}

/** A file handed over in pieces, ending in an error where one can't be read, so that it is never short. */
export async function* inPieces(
  size: number,
  read: (offset: number, length: number) => Promise<Uint8Array>,
): AsyncGenerator<Uint8Array> {
  for (let offset = 0; offset < size; ) {
    const piece = await read(offset, Math.min(PIECE, size - offset));
    if (piece.length === 0) throw new Error("safe views: a file ended before its size");
    offset += piece.length;
    yield piece;
  }
}

export const derivedPieces = (state: ViewsState, digest: Sha256Hex, size: number): AsyncIterable<Uint8Array> =>
  inPieces(size, async (offset, length) => {
    const got = await readFile(state.given.derived, digest, { offset, length });
    if (!got.ok) throw new Error(`safe views: a derived file could not be read (${got.code})`);
    return got.value.bytes;
  });

// ---- removing those nothing names ----

const loose = () =>
  sql`SELECT digest, loose_from FROM ${DERIVED} d WHERE NOT EXISTS (SELECT 1 FROM ${VIEW} WHERE digest = d.digest) ORDER BY loose_from LIMIT 50`;

export function clearDue(state: ViewsState): number | null {
  const [first] = state.rows(loose());
  return first === undefined ? null : Number(first.loose_from);
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function clearLoose(state: ViewsState, until: number): Promise<boolean> {
  let did = false;
  for (const row of state.rows(loose())) {
    if (Number(row.loose_from) > state.now() || state.now() >= until) break;
    const digest = digestOf(row.digest);
    const gone = await deleteFile(state.given.derived, digest);
    if (!gone.ok) {
      state.write((tx) =>
        runIn(tx, sql`UPDATE ${DERIVED} SET loose_from = ${state.now() + 300_000} WHERE digest = ${digest}`),
      );
      continue;
    }
    // One that was put again while it was being removed is made again, since its bytes may have gone with it; one that no
    // row names yet is marked for whoever put it (`isPut`).
    state.write((tx) => {
      runIn(tx, sql`UPDATE ${VIEW} SET state = 'asked', digest = NULL, due = ${state.now()} WHERE digest = ${digest}`);
      runIn(tx, sql`DELETE FROM ${DERIVED} WHERE digest = ${digest} AND loose_from = ${Number(row.loose_from)}`);
      runIn(tx, sql`UPDATE ${DERIVED} SET loose_from = 0 WHERE digest = ${digest}`);
    });
    did = true;
  }
  return did;
}
