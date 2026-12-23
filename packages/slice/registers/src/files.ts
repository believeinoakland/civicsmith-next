// The files made here from captured ones, held in this package's own space: the indexes of rows, and what a reading sets
// aside until it ends. None is ever taken for a capture. One nothing names any longer is let go of by the daily upkeep.
import { type Outcome, type Sha256Hex, sha256, startSha256 } from "@civicsmith/kernel-grammar";
import {
  beginFile,
  completeFile,
  deleteFile,
  putFile,
  putFilePart,
  readFile,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import { accept, refuse } from "./outcome.ts";
import { joined } from "./segment.ts";
import { type RegistersState, runIn } from "./state.ts";
import { BARRING, COUNTING, INDEX, LOOSE_FILE, PIECE, READING } from "./tables.ts";
import { HOUR } from "./values.ts";

/** The bucket cannot be reached: nothing is known, and the work is tried again. */
export class FilesAway extends Error {}

/** Holds a file, and answers its digest. It is noted as let go of before it is put, so that one whose work stops before
 *  a row names it is found all the same. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
export async function hold(state: RegistersState, bytes: Uint8Array): Promise<Sha256Hex> {
  const digest = sha256(bytes);
  state.write(null, (tx) => letGo(state, tx, digest));
  const put = await putFile(state.given.derived, digest, bytes);
  if (!put.ok) throw new FilesAway(put.code);
  return digest;
}

/** The size of a part of a file put in parts. */
const PART = 8_388_608;

/** Holds a file given in the pieces that make it up, without ever having the whole of it in one place. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export async function holdPieces(state: RegistersState, pieces: readonly Uint8Array[]): Promise<Sha256Hex> {
  const size = pieces.reduce((sum, { length }) => sum + length, 0);
  if (size <= PART) return await hold(state, joined(pieces, size));
  const hash = startSha256();
  for (const piece of pieces) hash.update(piece);
  const digest = hash.digest();
  state.write(null, (tx) => letGo(state, tx, digest));
  const { derived } = state.given;
  const begun = await beginFile(derived, digest);
  if (!begun.ok) throw new FilesAway(begun.code);
  if (begun.value === "held") return digest;
  let upload = begun.value;
  const put = async (part: Uint8Array): Promise<void> => {
    const done = await putFilePart(derived, upload, part);
    if (!done.ok) throw new FilesAway(done.code);
    upload = done.value;
  };
  let part = new Uint8Array(Math.min(PART, size));
  let filled = 0;
  let left = size;
  for (const piece of pieces)
    for (let at = 0; at < piece.length; ) {
      const some = piece.subarray(at, at + part.length - filled);
      part.set(some, filled);
      filled += some.length;
      at += some.length;
      if (filled < part.length) continue;
      await put(part);
      left -= filled;
      filled = 0;
      part = new Uint8Array(Math.min(PART, left));
      if (left === 0) break;
    }
  const whole = await completeFile(derived, upload);
  if (!whole.ok) throw new FilesAway(whole.code);
  return digest;
}

/** Notes that a file is to be let go of, unless something names it still by then. */
export const letGo = (state: RegistersState, tx: Transaction, digest: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${LOOSE_FILE} (digest, since) VALUES (${digest}, ${state.now()}) ON CONFLICT (digest) DO UPDATE SET since = excluded.since`,
  );

/** Reads a stretch of a file made here. */
export async function readHeld(
  state: RegistersState,
  digest: string,
  offset: number,
  length: number,
): Promise<Uint8Array> {
  if (length === 0) return new Uint8Array(0);
  const read = await readFile(state.given.derived, digest as Sha256Hex, { offset, length });
  if (read.ok && read.value.bytes.length === length) return read.value.bytes;
  throw new FilesAway(read.ok ? "a file made here is shorter than it was" : read.code);
}

/** How long a file nothing names is kept, longer than any run works. */
const KEPT = HOUR;

/** Has files nothing names go at the next upkeep, since rows were removed that they may hold: but for those of a
 *  reading under way, which may be about to name them. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const hurry = (tx: Transaction): void =>
  void runIn(
    tx,
    sql`UPDATE ${LOOSE_FILE} SET since = 0 WHERE NOT EXISTS (SELECT 1 FROM ${READING} WHERE doing IN ('waiting', 'reading') UNION ALL SELECT 1 FROM ${COUNTING} WHERE doing IN ('waiting', 'reading'))`,
  );

const isNamed = (state: RegistersState, digest: string): boolean =>
  state.row(
    sql`SELECT 1 AS held FROM ${INDEX} WHERE digest = ${digest} UNION ALL SELECT 1 FROM ${BARRING} WHERE digest = ${digest} UNION ALL SELECT 1 FROM ${PIECE} WHERE digest = ${digest} OR text_digest = ${digest} LIMIT 1`,
  ) !== null;

export const looseDue = (state: RegistersState): number | null => {
  const since = state.row(sql`SELECT MIN(since) AS since FROM ${LOOSE_FILE}`)?.since ?? null;
  return since === null ? null : Number(since) + KEPT;
};

/** Lets go of files nothing names, so many at a time. */
export async function sweepLoose(state: RegistersState, until: number): Promise<Outcome<true, "files_unavailable">> {
  for (;;) {
    const [row] = state.rows(
      sql`SELECT digest FROM ${LOOSE_FILE} WHERE since <= ${state.now() - KEPT} ORDER BY since LIMIT 1`,
    );
    if (row === undefined || state.now() >= until) return accept(true);
    const digest = String(row.digest);
    if (!isNamed(state, digest)) {
      const gone = await deleteFile(state.given.derived, digest as Sha256Hex);
      if (!gone.ok) {
        if (gone.code === "files_unavailable") return refuse(gone.code);
        throw new TypeError(`registers: a file made here was not let go of (${gone.code})`);
      }
    }
    state.write(null, (tx) => runIn(tx, sql`DELETE FROM ${LOOSE_FILE} WHERE digest = ${digest}`));
  }
}
