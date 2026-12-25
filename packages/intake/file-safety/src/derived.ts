// The files this package derives, its safe copies: put under their digest, read back in pieces, and removed once
// nothing names them.
import { type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { deleteFile, type FilesUnavailable, putFile, readFile, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Claimed } from "./claims.ts";
import { accept, refuse } from "./outcome.ts";
import { digestOf, runIn, type SafetyState } from "./state.ts";
import { COPY, DERIVED } from "./tables.ts";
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

/** Whether a copy is still there to be made or scanned, by the claim given. */
export const isStill = (tx: Transaction, { row, mark }: Claimed): boolean =>
  runIn(tx, sql`SELECT 1 AS held FROM ${COPY} WHERE copy_no = ${Number(row.copy_no)} AND claim = ${mark}`).length > 0;

/** The copy, or its file, went while it was made: nothing was put. */
export type Gone = "gone";

/** Puts a file for the copy claimed, which names it from before it is put: so that it is not removed meanwhile, is let
 *  go with the copy where that is forgotten, and is found where nothing comes to name it. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function putWhole(
  state: SafetyState,
  claimed: Claimed,
  bytes: Uint8Array,
): Promise<Outcome<Sha256Hex, FilesUnavailable | Gone>> {
  const digest = sha256(bytes);
  const until = state.now() + HOUR;
  const isNamed = state.write(null, (tx) => {
    if (!isStill(tx, claimed)) return false;
    runIn(tx, sql`UPDATE ${COPY} SET digest = ${digest} WHERE copy_no = ${Number(claimed.row.copy_no)}`);
    runIn(
      tx,
      sql`INSERT INTO ${DERIVED} (digest, loose_from, put_until) VALUES (${digest}, ${until}, ${until}) ON CONFLICT (digest) DO UPDATE SET loose_from = ${until}, put_until = ${until}`,
    );
    return true;
  });
  if (!isNamed) return refuse("gone");
  const put = await putFile(state.given.derived, digest, bytes);
  if (put.ok) return accept(digest);
  if (put.code !== "files_unavailable") throw new TypeError(`file safety: a derived file was refused (${put.code})`);
  // It may have arrived all the same, and the copy have gone meanwhile.
  state.write(null, (tx) => letGo(state, tx, digest));
  return refuse(put.code);
}

/** Lets a file go at the next run, unless a copy names it then. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function letGo(state: SafetyState, tx: Transaction, digest: Sha256Hex): void {
  const now = state.now();
  runIn(
    tx,
    sql`INSERT INTO ${DERIVED} (digest, loose_from, put_until) VALUES (${digest}, ${now}, ${now}) ON CONFLICT (digest) DO UPDATE SET loose_from = ${now}`,
  );
}

/** A file handed over in pieces, ending in an error where one can't be read, or where whoever reads it may no longer
 *  have it once one was read, so that it is never short. */
export async function* inPieces(
  size: number,
  mayHave: () => boolean,
  read: (offset: number, length: number) => Promise<Uint8Array>,
): AsyncGenerator<Uint8Array> {
  for (let offset = 0; offset < size; ) {
    const piece = await read(offset, Math.min(PIECE, size - offset));
    if (!mayHave()) throw new Error("file safety: a file being read may no longer be seen");
    if (piece.length === 0) throw new Error("file safety: a file ended before its size");
    offset += piece.length;
    yield piece;
  }
}

export const derivedPieces = (
  state: SafetyState,
  digest: Sha256Hex,
  size: number,
  mayHave: () => boolean,
): AsyncIterable<Uint8Array> =>
  inPieces(size, mayHave, async (offset, length) => {
    const got = await readFile(state.given.derived, digest, { offset, length });
    if (!got.ok) throw new Error(`file safety: a derived file could not be read (${got.code})`);
    return got.value.bytes;
  });

// ---- removing those nothing names ----

const loose = (state: SafetyState) =>
  state.row(
    sql`SELECT digest, loose_from FROM ${DERIVED} d WHERE NOT EXISTS (SELECT 1 FROM ${COPY} WHERE digest = d.digest) ORDER BY loose_from LIMIT 1`,
  );

export function clearDue(state: SafetyState): number | null {
  const first = loose(state);
  return first === null ? null : Number(first.loose_from);
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function clearLoose(state: SafetyState, until: number): Promise<boolean> {
  let did = false;
  while (state.now() < until) {
    const row = loose(state);
    if (row === null || Number(row.loose_from) > state.now()) break;
    const digest = digestOf(row.digest);
    const gone = await deleteFile(state.given.derived, digest);
    const now = state.now();
    if (!gone.ok) {
      state.write(null, (tx) =>
        runIn(tx, sql`UPDATE ${DERIVED} SET loose_from = ${now + 300_000} WHERE digest = ${digest}`),
      );
      continue;
    }
    state.write(null, (tx) => {
      // A copy that came to name it while it was being removed may have lost its bytes: one made is made again, and one
      // being made finds its file named no more as it ends.
      runIn(
        tx,
        sql`UPDATE ${COPY} SET digest = NULL, due = iif(state = 'made', ${now}, due), state = iif(state = 'made', 'waiting', state) WHERE digest = ${digest}`,
      );
      // Where a making may still put it, it is removed once more when none can.
      runIn(tx, sql`DELETE FROM ${DERIVED} WHERE digest = ${digest} AND put_until <= ${now}`);
      runIn(tx, sql`UPDATE ${DERIVED} SET loose_from = put_until WHERE digest = ${digest}`);
    });
    did = true;
  }
  return did;
}
