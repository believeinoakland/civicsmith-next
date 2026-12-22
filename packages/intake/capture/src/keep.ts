// The captured files: putting bytes under their digest, a large one in parts made whole and read back, reading what
// is held, and which files are still named by something.
import { type Sha256Hex, type Sha256Snapshot, sha256, startSha256 } from "@civicsmith/kernel-grammar";
import {
  beginFile,
  completeFile,
  deleteFile,
  type FileStore,
  type FileUpload,
  parseFileUpload,
  putFile,
  putFilePart,
  type Row,
  readFile,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { FilesUnavailable, RawFiles } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { type CaptureState, runIn } from "./state.ts";
import { ARCHIVE, DOCUMENT, FILE, FILE_GIVEN, HELD_FILE, NAMED_FILE, WAITING_FILE } from "./tables.ts";
import { json, jsonOrNull, written } from "./values.ts";

/** The size of each part of a file but its last. */
export const UPLOAD_PART_BYTES = 8_388_608;

/** One part of a file: its digest and size. */
export type Piece = { readonly capture: Sha256Hex; readonly bytes: number };

/** How long a file no row names yet is kept from being cleared: longer than any call that put it can run. */
// canon:amzw46 — A claim carries its time and expires by itself
const SPARED_MS = 3_600_000;

/** How long whoever works a claimed piece of work may take: longer than the platform lets a call run. */
export const TERM_MS = 15 * 60_000;

const storeOf = (state: CaptureState, kind: FileKept): FileStore =>
  kind === "captured" ? state.given.files : state.given.derived;
type FileKept = "captured" | "derived";

/** Keeps a digest's file from being cleared for a while; `false` where it is being removed at this moment. */
export function spare(state: CaptureState, capture: Sha256Hex, bytes: number, kind: FileKept = "captured"): boolean {
  return state.write(null, (tx) => {
    const until = state.now() + SPARED_MS;
    runIn(
      tx,
      sql`INSERT INTO ${FILE} (capture, kind, bytes, state, kept_until, loose) VALUES (${capture}, ${kind}, ${bytes}, 'whole', ${until}, 1) ON CONFLICT (capture, kind) DO UPDATE SET kept_until = max(kept_until, ${until}), loose = 1 WHERE going = 0`,
    );
    const [held] = runIn(tx, sql`SELECT going FROM ${FILE} WHERE capture = ${capture} AND kind = ${kind}`);
    return Number(held?.going) === 0;
  });
}

/** Holds bytes under their digest. They are kept for a while with no row naming them, so that a call stopped before
 *  its commit leaves nothing for good. */
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
export async function keep(
  state: CaptureState,
  bytes: Uint8Array,
  kind: FileKept = "captured",
): Promise<Sha256Hex | FilesUnavailable> {
  const digest = sha256(bytes);
  if (!spare(state, digest, bytes.length, kind)) return "files_unavailable";
  const put = await putFile(storeOf(state, kind), digest, bytes);
  if (put.ok) return digest;
  if (put.code === "files_unavailable") return "files_unavailable";
  throw new TypeError("capture: bytes were not those of their own digest");
}

/** Names the files work under way holds, in place of those it named before. */
export function nameFiles(tx: Transaction, holder: string, files: readonly Piece[]): void {
  unname(tx, holder);
  files.forEach(({ capture, bytes }, place) => {
    runIn(
      tx,
      sql`INSERT INTO ${NAMED_FILE} (holder, place, capture, bytes) VALUES (${holder}, ${place}, ${capture}, ${bytes})`,
    );
  });
}

/** Names nothing for work that is over; what it named is looked at by the next clearing. */
export function unname(tx: Transaction, holder: string): void {
  for (const { capture } of runIn(tx, sql`DELETE FROM ${NAMED_FILE} WHERE holder = ${holder} RETURNING capture`))
    loosen(tx, String(capture));
}

/** Has the next clearing look at whether anything still names a file. */
export function loosen(tx: Transaction, capture: string, kind: FileKept = "captured"): void {
  runIn(tx, sql`UPDATE ${FILE} SET loose = 1 WHERE capture = ${capture} AND kind = ${kind}`);
}

/** Says, in the transaction that names a file, that it is held: whole, or in the parts it came in, to be made whole.
 *  One found not to be its digest's bytes is made again from the parts given now. */
// canon:57kkxv — An upload is one capture under the digest of the whole file
export function hold(
  state: CaptureState,
  tx: Transaction,
  capture: Sha256Hex,
  bytes: number,
  parts: readonly Piece[],
): void {
  const now = state.now();
  const [held] = runIn(tx, sql`SELECT state, loose FROM ${FILE} WHERE capture = ${capture} AND kind = 'captured'`);
  const listed = parts.length === 0 ? null : written(parts);
  // A file spared and named by nothing may not have been put yet, so one that came in parts is made whole all the same.
  const unsure = parts.length > 0 && Number(held?.loose) === 1;
  if (held?.state !== "whole" || unsure) {
    if (held?.state === "parts" && parts.length > 0) return;
    runIn(
      tx,
      sql`INSERT INTO ${FILE} (capture, kind, bytes, state, parts, kept_until, due) VALUES (${capture}, 'captured', ${bytes}, ${listed === null ? "whole" : "parts"}, ${listed}, 0, ${listed === null ? null : now}) ON CONFLICT (capture, kind) DO UPDATE SET state = excluded.state, parts = excluded.parts, putting = NULL, due = excluded.due, mark = NULL`,
    );
    if (listed === null) unname(tx, `file:${capture}`);
    else nameFiles(tx, `file:${capture}`, parts);
    if (listed === null) give(tx, capture, true);
  }
}

/** Says that a document holds a file; it is given to whoever judges files once its whole is held. */
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
export function fileFor(
  tx: Transaction,
  held: {
    readonly document: string;
    readonly holds: "document" | "part" | "waiting_copy";
    readonly capture: string;
    readonly bytes: number;
    readonly name: string | null;
    readonly mediaType: string | null;
    readonly fetched: boolean;
    readonly at: string;
  },
): void {
  const { document, holds, capture, bytes, name, mediaType, fetched, at } = held;
  runIn(
    tx,
    sql`INSERT INTO ${HELD_FILE} (document, holds, capture, bytes, name, media_type, fetched, at) VALUES (${document}, ${holds}, ${capture}, ${bytes}, ${name}, ${mediaType}, ${fetched ? 1 : 0}, ${at}) ON CONFLICT DO NOTHING`,
  );
  const [file] = runIn(tx, sql`SELECT state FROM ${FILE} WHERE capture = ${capture} AND kind = 'captured'`);
  runIn(tx, sql`UPDATE ${FILE} SET loose = 0 WHERE capture = ${capture} AND kind = 'captured'`);
  if (file?.state === "whole") give(tx, capture, true);
  if (file?.state === "unsound") give(tx, capture, false);
}

/** Gives a file to whoever judges files, for each document that holds it: once, and again where it was given as not
 *  sound and has been put again. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
function give(tx: Transaction, capture: string, sound: boolean): void {
  const given = sound ? 1 : 2;
  runIn(
    tx,
    sql`INSERT INTO ${FILE_GIVEN} (document, holds, capture, sound) SELECT document, holds, capture, ${sound ? 1 : 0} FROM ${HELD_FILE} WHERE capture = ${capture} AND given <> ${given}`,
  );
  runIn(tx, sql`UPDATE ${HELD_FILE} SET given = ${given} WHERE capture = ${capture}`);
}

// ---- reading what is held ----

/** The parts a file is held in while it is not whole, or `null` where it is read under its own digest. */
function partsOf(state: CaptureState, capture: string): readonly Piece[] | null {
  const row = state.row(sql`SELECT state, parts FROM ${FILE} WHERE capture = ${capture} AND kind = 'captured'`);
  return row === null || row.state === "whole" ? null : jsonOrNull<Piece[]>(row.parts);
}

/** Reads a range of a file laid out in parts. */
export async function readPieces(
  state: CaptureState,
  parts: readonly Piece[],
  offset: number,
  length: number,
): Promise<Uint8Array | null> {
  const total = parts.reduce((sum, { bytes }) => sum + bytes, 0);
  const end = Math.min(offset + length, total);
  const read = new Uint8Array(Math.max(0, end - offset));
  let begins = 0;
  for (const { capture, bytes } of parts) {
    const from = Math.max(offset, begins);
    const to = Math.min(end, begins + bytes);
    if (from < to) {
      const held = await readFile(state.given.files, capture, { offset: from - begins, length: to - from });
      if (!held.ok || held.value.bytes.length !== to - from) return null;
      read.set(held.value.bytes, from - offset);
    }
    begins += bytes;
  }
  return read;
}

/** Reads a range of a captured file, wherever its bytes stand now; `null` where they cannot be had. */
export async function readHeld(
  state: CaptureState,
  capture: Sha256Hex,
  offset: number,
  length: number,
): Promise<Uint8Array | null> {
  const parts = partsOf(state, capture);
  if (parts !== null) return readPieces(state, parts, offset, length);
  const held = await readFile(state.given.files, capture, { offset, length });
  return held.ok ? held.value.bytes : null;
}

/** Whether the record took a file in, or it waits: the only files whose bytes leave this package. */
const isTold = (state: CaptureState, capture: string): Row | null =>
  state.row(
    sql`SELECT bytes FROM ${HELD_FILE} WHERE capture = ${capture} UNION ALL SELECT bytes FROM ${WAITING_FILE} WHERE capture = ${capture} LIMIT 1`,
  );

// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:3mddxr — Only a clear verdict releases a captured document to acquisition
export function rawFilesOf(state: CaptureState): RawFiles {
  return Object.freeze({
    size: async (capture) => {
      const held = isTold(state, capture);
      return held === null ? refuse("file_absent") : accept(Number(held.bytes));
    },
    read: async (capture, offset, length) => {
      const held = isTold(state, capture);
      if (held === null) return refuse("file_absent");
      const whole = Number.isSafeInteger(offset) && Number.isSafeInteger(length);
      if (!whole || offset < 0 || length < 1 || offset >= Number(held.bytes)) return refuse("range_malformed");
      const read = await readHeld(state, capture, offset, length);
      return read === null ? refuse("files_unavailable") : accept(read);
    },
  } satisfies RawFiles);
}

// ---- making a file whole ----

/** How far making a file whole has come: the parts put, then the bytes read back and their digest so far. */
type Putting =
  { readonly put: unknown; readonly parts: number } | { readonly back: Sha256Snapshot | null; readonly at: number };

/** Makes a file whole under its digest from its parts, reads it back and holds it to that digest, as far as the time
 *  allows; each step is kept, so that a run stopped anywhere is taken up from there. A file whose parts no longer make
 *  the digest is given as not sound. Answers whether anything was done. */
// canon:57kkxv — An upload is one capture under the digest of the whole file
// canon:kjq2q6 — A capture's parts are checked against its whole hash once, when it is stored
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function makeWhole(state: CaptureState, capture: Sha256Hex, until: number): Promise<boolean> {
  const { files } = state.given;
  const mark = state.drawn();
  const claimed = state.write(
    null,
    (tx) =>
      runIn(
        tx,
        sql`UPDATE ${FILE} SET due = ${state.now() + TERM_MS}, mark = ${mark} WHERE capture = ${capture} AND kind = 'captured' AND state = 'parts' AND due <= ${state.now()} RETURNING parts, putting`,
      )[0],
  );
  if (claimed === undefined) return false;
  const parts = json<Piece[]>(claimed.parts);
  let putting = jsonOrNull<Putting>(claimed.putting);

  const note = (next: Putting | null, due: number): boolean =>
    state.write(
      null,
      (tx) =>
        runIn(
          tx,
          sql`UPDATE ${FILE} SET putting = ${next === null ? null : written(next)}, due = ${due} WHERE capture = ${capture} AND kind = 'captured' AND mark = ${mark} RETURNING capture`,
        ).length > 0,
    );
  const later = (): true => {
    note(putting, state.now() + 60_000);
    return true;
  };
  const pause = (): true => {
    note(putting, state.now());
    return true;
  };
  const settle = (sound: boolean): true => {
    state.write(null, (tx) => {
      const ours = runIn(
        tx,
        sql`UPDATE ${FILE} SET state = ${sound ? "whole" : "unsound"}, parts = NULL, putting = NULL, due = NULL, mark = NULL WHERE capture = ${capture} AND kind = 'captured' AND mark = ${mark} RETURNING capture`,
      );
      if (ours.length === 0) return;
      unname(tx, `file:${capture}`);
      give(tx, capture, sound);
      // What waited on the whole goes on: an archive's files, and what is made of the document.
      runIn(tx, sql`UPDATE ${DOCUMENT} SET derive_due = ${state.now()} WHERE capture = ${capture}`);
      runIn(
        tx,
        sql`UPDATE ${ARCHIVE} SET due = ${sound ? state.now() : null} WHERE state = 'waiting' AND document IN (SELECT document FROM ${DOCUMENT} WHERE capture = ${capture})`,
      );
    });
    return true;
  };

  if (putting === null || "put" in putting) {
    let upload: FileUpload | null = null;
    let done = 0;
    if (putting !== null) {
      const kept = parseFileUpload(putting.put);
      if (kept.ok) [upload, done] = [kept.value, putting.parts];
    }
    if (upload === null) {
      const begun = await beginFile(files, capture);
      if (!begun.ok) return later();
      if (begun.value !== "held") upload = begun.value;
    }
    while (upload !== null && done < parts.length) {
      const part = parts[done] as Piece;
      const held = await readFile(files, part.capture, { offset: 0, length: part.bytes });
      if (!held.ok) return held.code === "files_unavailable" ? later() : settle(false);
      if (sha256(held.value.bytes) !== part.capture) return settle(false);
      const put = await putFilePart(files, upload, held.value.bytes);
      if (!put.ok) {
        // An upload the bucket no longer holds is begun again.
        if (put.code === "upload_lost") putting = null;
        return later();
      }
      [upload, done] = [put.value, done + 1];
      putting = { put: upload, parts: done };
      if (!note(putting, state.now() + TERM_MS)) return true;
      if (state.now() >= until && done < parts.length) return pause();
    }
    if (upload !== null) {
      const whole = await completeFile(files, upload);
      if (!whole.ok) {
        if (whole.code === "digest_mismatch") return settle(false);
        if (whole.code === "upload_lost") putting = null;
        return later();
      }
    }
    putting = { back: null, at: 0 };
    if (!note(putting, state.now() + TERM_MS)) return true;
  }

  let at = "at" in putting ? putting.at : 0;
  const stream = "back" in putting && putting.back !== null ? startSha256(putting.back) : startSha256();
  const total = parts.reduce((sum, { bytes }) => sum + bytes, 0);
  while (at < total) {
    if (state.now() >= until) {
      putting = { back: stream.snapshot(), at };
      return pause();
    }
    const read = await readFile(files, capture, { offset: at, length: UPLOAD_PART_BYTES });
    if (!read.ok) return later();
    stream.update(read.value.bytes);
    at += read.value.bytes.length;
  }
  if (stream.digest() === capture) return settle(true);
  // What the bucket holds under the digest is not its bytes: it is put again from the parts, which are kept until it is.
  putting = null;
  await deleteFile(files, capture);
  return later();
}
