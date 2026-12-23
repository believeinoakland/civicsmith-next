// The files of imported cases: how one is put in their store as it comes, read back by ranges, and removed once nothing
// names it. A file is put before any row names it, so what is being put is kept from removal by a mark of its own.
import { type Sha256Hex, sha256, startSha256 } from "@civicsmith/kernel-grammar";
import {
  abandonFile,
  beginFile,
  completeFile,
  deleteFile,
  type FileUpload,
  putFile,
  putFilePart,
  readFile,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import { CLAIM_MS, IMPORT_LIMITS, MINUTE_MS } from "./limits.ts";
import { type ImportState, runIn } from "./state.ts";
import { BRINGING, COMING, DROP, EDITION, GIVEN, GIVEN_PIECE, HELD, PUTTING } from "./tables.ts";
import { crc32, joined, type ReadRange } from "./zip.ts";

const PART = IMPORT_LIMITS.pieceBytes;

/** The bucket failed: nothing is known of any file. It is thrown through readers that answer bytes alone. */
export class FilesDown extends Error {}
/** Whether the bucket failed during a reading that others made, who take a file that can't be read for a damaged one:
 *  what they then answer says nothing of the case. */
export class Trouble {
  isDown = false;
  /** Throws where the bucket failed. */
  check(): void {
    if (this.isDown) throw new FilesDown();
  }
}

// ---- reading ----

/** Reads a stored file by ranges; one gone from the store reads as shorter than it is. */
export const storedFile =
  (state: ImportState, sha: Sha256Hex, trouble: Trouble | null = null): ReadRange =>
  async (offset, length) => {
    const read = await readFile(state.given.files, sha, { offset, length });
    if (read.ok) return read.value.bytes;
    if (read.code !== "files_unavailable") return new Uint8Array(0);
    if (trouble !== null) trouble.isDown = true;
    throw new FilesDown();
  };
/** A file held in pieces, as a member sent it, read by ranges. */
export function piecedFile(
  state: ImportState,
  bringing: string,
  file: number,
  trouble: Trouble | null = null,
): ReadRange {
  const pieces = state
    .rows(sql`SELECT sha FROM ${GIVEN_PIECE} WHERE bringing = ${bringing} AND file = ${file} ORDER BY place`)
    .map((row) => storedFile(state, String(row.sha) as Sha256Hex, trouble));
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
/** A file's bytes in order, a part at a time. */
export async function* streamed(read: ReadRange, bytes: number): AsyncGenerator<Uint8Array> {
  for (let at = 0; at < bytes; ) {
    const part = await read(at, Math.min(PART, bytes - at));
    if (part.length === 0) return;
    yield part;
    at += part.length;
  }
}
/** A stored file whole, `null` where it is gone. */
export async function wholeFile(state: ImportState, sha: Sha256Hex, bytes: number): Promise<Uint8Array | null> {
  const read = await storedFile(state, sha)(0, Math.max(1, bytes));
  return read.length === bytes ? read : null;
}

// ---- putting ----

/** Marks a file as being put, so that nothing removes it before a row names it; false while one of those bytes is
 *  being removed, when putting them would be undone. */
function mayPut(state: ImportState, sha: string): boolean {
  const going = state.row(sql`SELECT going FROM ${DROP} WHERE sha = ${sha} AND going IS NOT NULL`)?.going;
  if (going != null && Number(going) > state.now() - CLAIM_MS) return false;
  state.write(null, (tx) => {
    runIn(tx, sql`DELETE FROM ${DROP} WHERE sha = ${sha}`);
    const until = state.now() + CLAIM_MS;
    runIn(
      tx,
      sql`INSERT INTO ${PUTTING} (sha, until) VALUES (${sha}, ${until}) ON CONFLICT (sha) DO UPDATE SET until = excluded.until`,
    );
  });
  return true;
}

export type Put =
  | { readonly put: "held"; readonly bytes: number; readonly crc: number }
  | { readonly put: "differs" | "files_unavailable" };
/** How a file broken off is taken up again: what had been put of it, and where what is put is kept meanwhile. */
export type Resuming = { readonly from: FileUpload | null; readonly keep: (upload: FileUpload) => void };
/** Holds a stream under the digest its bytes are said to have, a part at a time. A stream that throws leaves nothing,
 *  but where it can be taken up again. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export async function putStream(
  state: ImportState,
  sha: Sha256Hex,
  chunks: AsyncIterable<Uint8Array>,
  resuming: Resuming | null = null,
): Promise<Put> {
  if (!mayPut(state, sha)) return { put: "files_unavailable" };
  const under: Under = { upload: resuming?.from ?? null };
  try {
    return await putUnder(state, sha, chunks, under, resuming);
  } catch (error) {
    if (resuming === null && under.upload !== null && under.upload !== "held")
      await abandonFile(state.given.files, under.upload);
    throw error;
  }
}
type Under = { upload: FileUpload | "held" | null };
async function putUnder(
  state: ImportState,
  sha: Sha256Hex,
  chunks: AsyncIterable<Uint8Array>,
  under: Under,
  resuming: Resuming | null,
): Promise<Put> {
  const { files } = state.given;
  let [crc, bytes] = [0, 0];
  let waiting: Uint8Array[] = [];
  let length = 0;
  const flush = async (part: Uint8Array): Promise<boolean> => {
    if (under.upload === null) {
      const begun = await beginFile(files, sha);
      if (!begun.ok) return false;
      under.upload = begun.value;
    }
    if (under.upload === "held") return true;
    const put = await putFilePart(files, under.upload, part);
    if (!put.ok) return false;
    under.upload = put.value;
    resuming?.keep(put.value);
    return true;
  };
  for await (const chunk of chunks) {
    crc = crc32(crc, chunk);
    bytes += chunk.length;
    waiting.push(chunk);
    length += chunk.length;
    while (length > PART) {
      const all = joined(...waiting);
      if (!(await flush(all.subarray(0, PART)))) return { put: "files_unavailable" };
      waiting = [all.slice(PART)];
      length -= PART;
    }
  }
  const rest = joined(...waiting);
  if (under.upload === null) {
    const put = await putFile(files, sha, rest);
    return put.ok
      ? { put: "held", bytes, crc }
      : { put: put.code === "digest_mismatch" ? "differs" : "files_unavailable" };
  }
  if (rest.length > 0 && !(await flush(rest))) return { put: "files_unavailable" };
  const last = under.upload;
  if (last === null || last === "held") return { put: "held", bytes, crc };
  const done = await completeFile(files, last);
  if (done.ok) return { put: "held", bytes, crc };
  return { put: done.code === "digest_mismatch" ? "differs" : "files_unavailable" };
}

/** Holds one piece of a file, or part of a fetched one, under its own digest. */
export async function putPiece(state: ImportState, bytes: Uint8Array): Promise<Sha256Hex | null> {
  const sha = sha256(bytes);
  if (!mayPut(state, sha)) return null;
  return (await putFile(state.given.files, sha, bytes)).ok ? sha : null;
}
/** The digest of a file read by ranges. */
export async function digestOf(read: ReadRange, bytes: number): Promise<Sha256Hex> {
  const hash = startSha256();
  for await (const part of streamed(read, bytes)) hash.update(part);
  return hash.digest();
}

// ---- removing ----

/** Says that rows written in this transaction name files that were being put. */
export function nowNamed(tx: Transaction, digests: Iterable<string>): void {
  for (const sha of new Set(digests)) runIn(tx, sql`DELETE FROM ${PUTTING} WHERE sha = ${sha}`);
}
/** Asks for files to be removed if nothing names them. */
export function mayDrop(state: ImportState, tx: Transaction, digests: Iterable<string>): void {
  for (const sha of new Set(digests))
    runIn(tx, sql`INSERT OR IGNORE INTO ${DROP} (sha, going, due) VALUES (${sha}, NULL, ${state.now()})`);
}

const isNamed = (state: ImportState, sha: string): boolean =>
  [
    sql`SELECT 1 AS named FROM ${HELD} WHERE sha = ${sha} LIMIT 1`,
    sql`SELECT 1 AS named FROM ${EDITION} WHERE manifest = ${sha} LIMIT 1`,
    sql`SELECT 1 AS named FROM ${COMING} WHERE held = ${sha} LIMIT 1`,
    sql`SELECT 1 AS named FROM ${GIVEN_PIECE} WHERE sha = ${sha} LIMIT 1`,
    sql`SELECT 1 AS named FROM ${GIVEN} WHERE sha = ${sha} AND pieces = 0 LIMIT 1`,
    sql`SELECT 1 AS named FROM ${BRINGING} WHERE manifest = ${sha} AND state = 'coming' LIMIT 1`,
    sql`SELECT 1 AS named FROM ${PUTTING} WHERE sha = ${sha} AND until > ${state.now()}`,
  ].some((named) => state.has(named));

/** Files that were put and never named, as where a run was stopped in between, are looked at once their mark is over. */
function takeUnnamed(state: ImportState): boolean {
  const rows = state.rows(sql`SELECT sha FROM ${PUTTING} WHERE until <= ${state.now()} LIMIT 100`);
  if (rows.length === 0) return false;
  const digests = rows.map((row) => String(row.sha));
  state.write(null, (tx) => {
    nowNamed(tx, digests);
    mayDrop(state, tx, digests);
  });
  return true;
}
/** Removes one file that nothing names, answering whether there was one to look at. One the store can't remove now is
 *  tried again later. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export async function dropOne(state: ImportState): Promise<boolean> {
  if (takeUnnamed(state)) return true;
  const row = state.row(sql`SELECT sha FROM ${DROP} WHERE due <= ${state.now()} ORDER BY due LIMIT 1`);
  if (row === null) return false;
  const sha = String(row.sha) as Sha256Hex;
  const forget = () => state.write(null, (tx) => runIn(tx, sql`DELETE FROM ${DROP} WHERE sha = ${sha}`));
  if (isNamed(state, sha)) {
    // One that is being put is looked at again once that is over.
    forget();
    return true;
  }
  state.write(null, (tx) => runIn(tx, sql`UPDATE ${DROP} SET going = ${state.now()} WHERE sha = ${sha}`));
  const gone = await deleteFile(state.given.files, sha);
  if (gone.ok) forget();
  else
    state.write(null, (tx) =>
      runIn(tx, sql`UPDATE ${DROP} SET going = NULL, due = ${state.now() + 5 * MINUTE_MS} WHERE sha = ${sha}`),
    );
  return true;
}
/** When the next file is looked at, in milliseconds since the epoch. */
export function dropDue(state: ImportState): number | null {
  const dues = [
    state.row(sql`SELECT min(due) AS due FROM ${DROP}`)?.due,
    state.row(sql`SELECT min(until) AS due FROM ${PUTTING}`)?.due,
  ].flatMap((due) => (due == null ? [] : [Number(due)]));
  return dues.length === 0 ? null : Math.min(...dues);
}
