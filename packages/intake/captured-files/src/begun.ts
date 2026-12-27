// A file that comes in parts: its row, its parts as one run of bytes, and its whole made of them. Each part is held as a
// file of its own, so that the whole can be made without its digest being known, and made again. The store takes a
// whole in pieces of one size, so it is put in pieces of the least size, whatever sizes the parts have.
import { parseSha256Snapshot, type Sha256Hex, type Sha256Snapshot, startSha256 } from "@civicsmith/kernel-grammar";
import {
  abandonFile,
  beginFile,
  completeFile,
  FILE_PART_MIN,
  type FileUpload,
  parseFileUpload,
  putFilePart,
  readFile,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { nextNumber, runIn, type State } from "./state.ts";
import { BEGUN, PART } from "./tables.ts";
import { accept, must, type Row, refuse, TERM, textOrNull, UNFINISHED } from "./values.ts";

export type Begun = {
  readonly begun: C.FileBegun;
  readonly digest: Sha256Hex | null;
  readonly stated: number | null;
  readonly kind: C.SizedKind | null;
  readonly parts: number;
  readonly bytes: number;
  readonly hash: Sha256Snapshot;
  readonly state: "coming" | "made" | "done" | "dropped";
  readonly whole: Sha256Hex | null;
  readonly upload: FileUpload | null;
};
const begunRow = (row: Row): Begun => ({
  begun: String(row.begun) as C.FileBegun,
  digest: textOrNull(row.digest) as Sha256Hex | null,
  stated: row.stated === null ? null : Number(row.stated),
  kind: textOrNull(row.kind) as C.SizedKind | null,
  parts: Number(row.parts),
  bytes: Number(row.bytes),
  hash: snapshot(String(row.hash)),
  state: String(row.state) as Begun["state"],
  whole: textOrNull(row.whole) as Sha256Hex | null,
  upload: row.upload === null ? null : must(parseFileUpload(JSON.parse(String(row.upload))), "a stored upload"),
});
export const snapshot = (text: string): Sha256Snapshot => must(parseSha256Snapshot(text), "a stored digest");

export function begunOf(state: State, begun: string): Begun | null {
  const [row] = state.rows(sql`SELECT * FROM ${BEGUN} WHERE begun = ${begun}`);
  return row === undefined ? null : begunRow(row);
}
/** The files begun whose whole this is and that keep their parts for it, those come first before the others. */
export const madeOf = (state: State, whole: Sha256Hex): readonly Begun[] =>
  state
    .rows(sql`SELECT * FROM ${BEGUN} WHERE whole = ${whole} AND state = 'made' ORDER BY last_at, begun`)
    .map(begunRow);

/** Begins a file that comes in parts, its digest and size `null` where they are not known yet. */
export function begin(state: State, tx: Transaction, is: Sha256Hex | null, bytes: number | null): C.FileBegun {
  const begun = `begun-${nextNumber(tx)}`;
  runIn(
    tx,
    sql`INSERT INTO ${BEGUN} (begun, digest, stated, parts, bytes, hash, state, last_at, clear_at) VALUES (${begun}, ${is}, ${bytes}, 0, 0, ${startSha256().snapshot()}, 'coming', ${state.instant()}, ${state.instant(UNFINISHED)})`,
  );
  return begun as C.FileBegun;
}
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
/** The running digest of a row that takes no more parts. That of the parts would hold the file's last bytes, up to 63 of
 *  them, as they are, and the row outlives the file. */
export const NO_HASH: Sha256Snapshot = startSha256().snapshot();
/** Gives a file begun up. Its parts go at the next clearing; while one is being put, not before that put has ended. */
export function giveUp(state: State, tx: Transaction, begun: string): void {
  const [putting] = state.rows(sql`SELECT 1 FROM ${PART} WHERE begun = ${begun} AND held = 0 LIMIT 1`);
  const clearAt = state.instant(putting === undefined ? 0 : TERM);
  runIn(
    tx,
    sql`UPDATE ${BEGUN} SET state = 'dropped', hash = ${NO_HASH}, clear_at = ${clearAt} WHERE begun = ${begun} AND state = 'coming'`,
  );
}

// ---- its parts as one run of bytes ----

/** A part whose bytes are at hand, and so need not be read back. */
export type AtHand = { readonly place: number; readonly bytes: Uint8Array };
/** Why bytes of the parts were not had: the files could not be reached, or a part is not there as it was. */
type NotRead = { readonly ok: false; readonly code: "files_unavailable" | "part_absent" };

/** Reads a range of a file's parts, taken in order as one. */
export async function readParts(
  state: State,
  { begun }: Begun,
  offset: number,
  length: number,
  atHand: AtHand | null = null,
): Promise<{ readonly ok: true; readonly value: Uint8Array } | NotRead> {
  const whole = new Uint8Array(length);
  const parts = state.rows(
    sql`SELECT place, capture, bytes FROM ${PART} WHERE begun = ${begun} AND held = 1 ORDER BY place`,
  );
  let start = 0;
  let filled = 0;
  for (const part of parts) {
    const size = Number(part.bytes);
    const from = Math.max(offset - start, 0);
    const to = Math.min(offset + length - start, size);
    start += size;
    if (from >= to) continue;
    if (atHand?.place === Number(part.place)) whole.set(atHand.bytes.subarray(from, to), filled);
    else {
      const range = { offset: from, length: to - from };
      const read = await readFile(state.given.files, String(part.capture) as Sha256Hex, range);
      if (!read.ok) return refuse(read.code === "files_unavailable" ? read.code : "part_absent");
      if (read.value.bytes.length !== range.length) return refuse("part_absent");
      whole.set(read.value.bytes, filled);
    }
    filled += to - from;
  }
  return filled === length ? accept(whole) : refuse("part_absent");
}

/** Whether a file's parts still make a digest, read whole; `null` where they could not be reached. */
export async function partsMake(state: State, begun: Begun, whole: Sha256Hex): Promise<boolean | null> {
  const hash = startSha256();
  for (let at = 0; at < begun.bytes; at += FILE_PART_MIN) {
    const read = await readParts(state, begun, at, Math.min(FILE_PART_MIN, begun.bytes - at));
    if (!read.ok) return read.code === "files_unavailable" ? null : false;
    hash.update(read.value);
  }
  return hash.digest() === whole;
}

// ---- its whole made of them ----

/** Writes how far a whole is put, where that stands as it stood; answers whether it did. */
export function saveUpload(state: State, begun: Begun, upload: FileUpload | null): boolean {
  const before = begun.upload === null ? null : JSON.stringify(begun.upload);
  const after = upload === null ? null : JSON.stringify(upload);
  const saved = state.write((tx) =>
    runIn(
      tx,
      sql`UPDATE ${BEGUN} SET upload = ${after} WHERE begun = ${begun.begun} AND upload IS ${before} AND state IN ('coming', 'made') RETURNING begun`,
    ),
  );
  return saved.length > 0;
}

/** What came of making a whole: it is there; more is left than the call was given; the files could not be reached; or
 *  the parts don't make it, or were given up meanwhile. */
type Made = "made" | "more" | "files_unavailable" | "mismatch";
/** How often within one call a whole that the bucket lost is begun again. */
const LOSSES = 3;

/** Puts the whole of a file's parts under its digest, going on from where it stands, as far as `most` bytes allow. With
 *  `isWhole` false more parts are to come, and only what is sure to be a piece is put. */
export async function make(
  state: State,
  begun: C.FileBegun,
  whole: Sha256Hex,
  most: number,
  { isWhole = true, atHand = null }: { readonly isWhole?: boolean; readonly atHand?: AtHand | null } = {},
): Promise<Made> {
  const { files } = state.given;
  let left = most;
  let losses = 0;
  while (losses < LOSSES) {
    const now = begunOf(state, begun);
    if (now === null || (now.state !== "coming" && now.state !== "made")) return "mismatch";
    const { upload } = now;
    if (upload === null) {
      const started = await beginFile(files, whole);
      if (!started.ok) return started.code;
      if (started.value === "held") return "made";
      // Another call began one meanwhile, or the file was given up: this one's is let go, and theirs gone on with.
      if (!saveUpload(state, now, started.value)) await abandonFile(files, started.value);
      continue;
    }
    const rest = now.bytes - upload.size;
    if (rest === 0 && isWhole) {
      const done = await completeFile(files, upload);
      if (done.ok) return "made";
      if (done.code === "files_unavailable") return done.code;
      saveUpload(state, now, null);
      if (done.code === "digest_mismatch") return "mismatch";
      losses += 1;
      continue;
    }
    const size = Math.min(FILE_PART_MIN, rest);
    if ((!isWhole && size < FILE_PART_MIN) || left < size) return "more";
    const piece = await readParts(state, now, upload.size, size, atHand);
    if (!piece.ok) return piece.code === "files_unavailable" ? piece.code : "mismatch";
    const put = await putFilePart(files, upload, piece.value);
    left -= size;
    if (put.ok) {
      saveUpload(state, now, put.value);
      continue;
    }
    if (put.code === "files_unavailable") return put.code;
    if (put.code !== "upload_lost") must(put, "a piece of a file");
    saveUpload(state, now, null);
    losses += 1;
  }
  return "files_unavailable";
}
