// The files this package derives, its safe copies: put under their digest, read back in pieces, and removed once
// nothing names them.
import { type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { deleteFile, type FilesUnavailable, putFile, readFile, sql, type Transaction } from "@civicsmith/kernel-store";
import { accept, refuse } from "./outcome.ts";
import { digestOf, putting, runIn, type SafetyState } from "./state.ts";
import { COPY, DERIVED } from "./tables.ts";

/** A stream as the scanner's client answers one. */
export type Streamed = {
  getReader(): {
    read(): Promise<{ readonly done: boolean; readonly value?: Uint8Array | undefined }>;
    cancel(reason?: unknown): Promise<void>;
  };
};

/** The most of a file held at once, and the size of the pieces one is put and handed over in. */
const PIECE = 8 * 1_048_576;

/** More bytes came than may be kept. */
export type TooMany = "too_large";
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

/** A stream read whole, up to the most bytes given. */
export async function wholeOf(stream: Streamed, most: number): Promise<Outcome<Uint8Array, TooMany | Broken>> {
  const reader = stream.getReader();
  const pieces: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return accept(joined(pieces, size));
      if (value === undefined) continue;
      size += value.length;
      if (size > most) {
        await reader.cancel();
        return refuse("too_large");
      }
      pieces.push(value);
    }
  } catch {
    return refuse("broken");
  }
}

export async function putWhole(state: SafetyState, bytes: Uint8Array): Promise<Outcome<Sha256Hex, FilesUnavailable>> {
  const digest = sha256(bytes);
  putting(state, digest);
  const put = await putFile(state.given.derived, digest, bytes);
  if (put.ok) return accept(digest);
  if (put.code === "files_unavailable") return refuse(put.code);
  throw new TypeError(`file safety: a derived file was refused (${put.code})`);
}

/** A file handed over in pieces, ending in an error where one can't be read, so that it is never short. */
export async function* inPieces(
  size: number,
  read: (offset: number, length: number) => Promise<Uint8Array>,
): AsyncGenerator<Uint8Array> {
  for (let offset = 0; offset < size; ) {
    const piece = await read(offset, Math.min(PIECE, size - offset));
    if (piece.length === 0) throw new Error("file safety: a file ended before its size");
    offset += piece.length;
    yield piece;
  }
}

export const derivedPieces = (state: SafetyState, digest: Sha256Hex, size: number): AsyncIterable<Uint8Array> =>
  inPieces(size, async (offset, length) => {
    const got = await readFile(state.given.derived, digest, { offset, length });
    if (!got.ok) throw new Error(`file safety: a derived file could not be read (${got.code})`);
    return got.value.bytes;
  });

/** Whether a file put is there still, as far as is known: one put while it was being removed may have gone with that. */
export const isPut = (tx: Transaction, digest: Sha256Hex): boolean =>
  runIn(tx, sql`SELECT 1 AS put FROM ${DERIVED} WHERE digest = ${digest} AND loose_from > 0`).length > 0;

// ---- removing those nothing names ----

const loose = () =>
  sql`SELECT digest, loose_from FROM ${DERIVED} d WHERE NOT EXISTS (SELECT 1 FROM ${COPY} WHERE digest = d.digest) ORDER BY loose_from LIMIT 50`;

export function clearDue(state: SafetyState): number | null {
  const [first] = state.rows(loose());
  return first === undefined ? null : Number(first.loose_from);
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function clearLoose(state: SafetyState, until: number): Promise<boolean> {
  let did = false;
  for (const row of state.rows(loose())) {
    if (Number(row.loose_from) > state.now() || state.now() >= until) break;
    const digest = digestOf(row.digest);
    const gone = await deleteFile(state.given.derived, digest);
    if (!gone.ok) {
      state.write(null, (tx) =>
        runIn(tx, sql`UPDATE ${DERIVED} SET loose_from = ${state.now() + 300_000} WHERE digest = ${digest}`),
      );
      continue;
    }
    // One that was put again while it was being removed is made again, since its bytes may have gone with it; one that no
    // row names yet is marked for whoever put it (`isPut`).
    state.write(null, (tx) => {
      runIn(
        tx,
        sql`UPDATE ${COPY} SET state = 'waiting', digest = NULL, due = ${state.now()} WHERE digest = ${digest}`,
      );
      runIn(tx, sql`DELETE FROM ${DERIVED} WHERE digest = ${digest} AND loose_from = ${Number(row.loose_from)}`);
      runIn(tx, sql`UPDATE ${DERIVED} SET loose_from = 0 WHERE digest = ${digest}`);
    });
    did = true;
  }
  return did;
}
