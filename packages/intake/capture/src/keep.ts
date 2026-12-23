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
import { nextNumber } from "./numbers.ts";
import { accept, refuse } from "./outcome.ts";
import { type CaptureState, runIn } from "./state.ts";
import { ARCHIVE, DOCUMENT, FILE, FILE_GIVEN, HELD_FILE, NAMED_FILE, WAITING_FILE } from "./tables.ts";
import { json, jsonOrNull, written } from "./values.ts";

/** The size of each part of a file but its last. */
export const UPLOAD_PART_BYTES = 8_388_608;

/** One part of a file: its digest and size. */
export type Piece = { readonly capture: Sha256Hex; readonly bytes: number };

/** How long the work that put a file keeps it from being cleared before it names it: longer than any call can run. */
// canon:amzw46 — A claim carries its time and expires by itself
const SPARED_MS = 3_600_000;

/** How long whoever works a claimed piece of work may take: longer than the platform lets a call run. */
export const TERM_MS = 15 * 60_000;

const storeOf = (state: CaptureState, kind: FileKept): FileStore =>
  kind === "captured" ? state.given.files : state.given.derived;
type FileKept = "captured" | "derived";

/** What the files that a request's work puts and names are kept for. */
export const forRequest = (request: string): string => `request:${request}`;

/** Keeps a digest's file from being cleared until the work that puts it names it, lets go of it (`unname`) or is long
 *  over; `false` where the file is being removed at this moment. What is derived is made again if it is lost, so it is
 *  only kept a while. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export function spare(
  state: CaptureState,
  capture: Sha256Hex,
  bytes: number,
  holder: string,
  kind: FileKept = "captured",
): boolean {
  return state.write(null, (tx) => {
    const until = state.now() + SPARED_MS;
    runIn(
      tx,
      sql`INSERT INTO ${FILE} (capture, kind, bytes, state, kept_until, loose) VALUES (${capture}, ${kind}, ${bytes}, 'whole', ${until}, 1) ON CONFLICT (capture, kind) DO UPDATE SET kept_until = max(kept_until, ${until}), loose = 1 WHERE going = 0`,
    );
    const [held] = runIn(tx, sql`SELECT going FROM ${FILE} WHERE capture = ${capture} AND kind = ${kind}`);
    if (Number(held?.going) !== 0) return false;
    if (kind === "derived") return true;
    const named = runIn(
      tx,
      sql`UPDATE ${NAMED_FILE} SET until_ms = max(until_ms, ${until}) WHERE holder = ${holder} AND capture = ${capture} RETURNING place`,
    );
    if (named.length === 0)
      runIn(
        tx,
        sql`INSERT INTO ${NAMED_FILE} (holder, place, capture, bytes, until_ms) SELECT ${holder}, coalesce(max(place), -1) + 1, ${capture}, ${bytes}, ${until} FROM ${NAMED_FILE} WHERE holder = ${holder}`,
      );
    return true;
  });
}

/** Holds bytes under their digest for the work named, which keeps them until it names them or is over, so that a call
 *  stopped before its commit leaves nothing for good. */
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
export async function keep(
  state: CaptureState,
  bytes: Uint8Array,
  holder: string,
  kind: FileKept = "captured",
): Promise<Sha256Hex | FilesUnavailable> {
  const digest = sha256(bytes);
  if (!spare(state, digest, bytes.length, holder, kind)) return "files_unavailable";
  const put = await putFile(storeOf(state, kind), digest, bytes);
  if (put.ok) return digest;
  if (put.code === "files_unavailable") return "files_unavailable";
  throw new TypeError("capture: bytes were not those of their own digest");
}

/** Names the files work under way holds, in place of those it named or put before. */
export function nameFiles(tx: Transaction, holder: string, files: readonly Piece[]): void {
  const before = runIn(tx, sql`DELETE FROM ${NAMED_FILE} WHERE holder = ${holder} RETURNING capture`);
  files.forEach(({ capture, bytes }, place) => {
    runIn(
      tx,
      sql`INSERT INTO ${NAMED_FILE} (holder, place, capture, bytes) VALUES (${holder}, ${place}, ${capture}, ${bytes})`,
    );
  });
  for (const { capture } of before) if (namedBy(tx, String(capture)) !== "work") loosen(tx, String(capture));
}

/** Names nothing for work that is over; what it named, where nothing else does, is looked at by the next clearing. */
export const unname = (tx: Transaction, holder: string): void => nameFiles(tx, holder, []);

/** Whether a captured file is named, by a row of the record's or by work under way; or else until when work that put it
 *  may still name it, `null` for none. */
export function namedBy(tx: Transaction, capture: string): "work" | number | null {
  const [named] = runIn(
    tx,
    sql`SELECT 1 AS named FROM ${HELD_FILE} WHERE capture = ${capture} UNION ALL SELECT 1 FROM ${WAITING_FILE} WHERE capture = ${capture} UNION ALL SELECT 1 FROM ${NAMED_FILE} WHERE capture = ${capture} AND until_ms IS NULL LIMIT 1`,
  );
  if (named !== undefined) return "work";
  const [put] = runIn(tx, sql`SELECT max(until_ms) AS until FROM ${NAMED_FILE} WHERE capture = ${capture}`);
  return put?.until === null || put?.until === undefined ? null : Number(put.until);
}

/** Has the next clearing look at whether anything still names a file. */
export function loosen(tx: Transaction, capture: string, kind: FileKept = "captured"): void {
  runIn(tx, sql`UPDATE ${FILE} SET loose = 1, kept_until = 0 WHERE capture = ${capture} AND kind = ${kind}`);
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
  const [held] = runIn(
    tx,
    sql`SELECT state, loose, going FROM ${FILE} WHERE capture = ${capture} AND kind = 'captured'`,
  );
  const listed = parts.length === 0 ? null : written(parts);
  // A file spared and named by nothing may not have been put yet, so one that came in parts is made whole all the same.
  const unsure = parts.length > 0 && Number(held?.loose) === 1;
  // One being removed at this moment is made whole from its parts once it is gone, or in a while if that is never told.
  const going = Number(held?.going ?? 0) !== 0;
  if (held?.state !== "whole" || unsure) {
    if (held?.state === "parts" && parts.length > 0 && !going) return;
    const due = listed === null ? null : going ? now + TERM_MS : now;
    runIn(
      tx,
      sql`INSERT INTO ${FILE} (capture, kind, bytes, state, parts, kept_until, due) VALUES (${capture}, 'captured', ${bytes}, ${listed === null ? "whole" : "parts"}, ${listed}, 0, ${due}) ON CONFLICT (capture, kind) DO UPDATE SET state = excluded.state, parts = excluded.parts, putting = NULL, due = excluded.due, mark = NULL, going = CASE WHEN going = 0 THEN 0 ELSE 2 END`,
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
  const holding = runIn(
    tx,
    sql`SELECT document, holds FROM ${HELD_FILE} WHERE capture = ${capture} AND given <> ${given} ORDER BY at, document, holds`,
  );
  for (const { document, holds } of holding) giveOne(tx, String(document), String(holds), capture, sound);
  runIn(tx, sql`UPDATE ${HELD_FILE} SET given = ${given} WHERE capture = ${capture}`);
}

/** Puts one holding of a file at the end of the feed. */
const giveOne = (tx: Transaction, document: string, holds: string, capture: string, sound: boolean): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${FILE_GIVEN} (position, document, holds, capture, sound) VALUES (${nextNumber(tx, FILE_GIVEN)}, ${document}, ${holds}, ${capture}, ${sound ? 1 : 0})`,
  );

/** Keeps the files a document holds again in a copy put back, and gives each again to whoever judges files, as it was
 *  given before. One not given yet as the copy was taken was not read back whole, so whether its bytes came is not
 *  known: it is now, the file standing as its own only part, and given once that is done. Done again, it changes
 *  nothing. */
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export function holdAgain(state: CaptureState, tx: Transaction, document: string): void {
  const held = runIn(
    tx,
    sql`SELECT h.holds, h.capture, h.bytes, (SELECT min(given) FROM ${HELD_FILE} o WHERE o.capture = h.capture) AS given FROM ${HELD_FILE} h WHERE h.document = ${document} ORDER BY h.holds, h.capture`,
  );
  for (const { holds, capture: digest, bytes, given } of held) {
    const capture = String(digest);
    const stands = Number(given) === 0 ? "parts" : Number(given) === 1 ? "whole" : "unsound";
    const parts = stands === "parts" ? written([{ capture, bytes: Number(bytes) }]) : null;
    const due = stands === "parts" ? state.now() : null;
    const [made] = runIn(
      tx,
      sql`INSERT INTO ${FILE} (capture, kind, bytes, state, parts, kept_until, due) VALUES (${capture}, 'captured', ${Number(bytes)}, ${stands}, ${parts}, 0, ${due}) ON CONFLICT DO NOTHING RETURNING state`,
    );
    if (made?.state === "parts") runIn(tx, sql`UPDATE ${HELD_FILE} SET given = 0 WHERE capture = ${capture}`);
    const [file] = runIn(tx, sql`SELECT state FROM ${FILE} WHERE capture = ${capture} AND kind = 'captured'`);
    if (file?.state === "parts") continue;
    const [told] = runIn(
      tx,
      sql`SELECT position FROM ${FILE_GIVEN} WHERE document = ${document} AND holds = ${String(holds)} AND capture = ${capture} LIMIT 1`,
    );
    if (told === undefined) giveOne(tx, document, String(holds), capture, file?.state === "whole");
  }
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

/** Reads a captured file whole: `lost` where what the storage holds is not all of it, or nothing, which no later try
 *  mends, and `unreachable` where it may be read in a while. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export async function readWhole(
  state: CaptureState,
  capture: Sha256Hex,
  bytes: number,
): Promise<Uint8Array | "lost" | "unreachable"> {
  const file = state.row(sql`SELECT state FROM ${FILE} WHERE capture = ${capture} AND kind = 'captured'`);
  if (file?.state === "unsound") return "lost";
  const parts = partsOf(state, capture);
  // Whether one still being made whole is lost is found as that ends.
  if (parts !== null) return (await readPieces(state, parts, 0, bytes)) ?? "unreachable";
  const held = await readFile(state.given.files, capture, { offset: 0, length: Math.max(1, bytes) });
  if (!held.ok) return held.code === "files_unavailable" ? "unreachable" : "lost";
  return held.value.bytes.length === bytes ? held.value.bytes : "lost";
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
        sql`UPDATE ${FILE} SET due = ${state.now() + TERM_MS}, mark = ${mark}, going = 0 WHERE capture = ${capture} AND kind = 'captured' AND state = 'parts' AND due <= ${state.now()} RETURNING parts, putting`,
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
  // What the bucket holds under the digest is not its bytes: it is put again from the parts, which are kept until it is.
  const putAgain = async (): Promise<true> => {
    putting = null;
    await deleteFile(files, capture);
    return later();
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
    // A file shorter than its digest's, or gone, is no more its bytes than one that reads otherwise.
    if (!read.ok) return read.code === "files_unavailable" ? later() : putAgain();
    stream.update(read.value.bytes);
    at += read.value.bytes.length;
  }
  return stream.digest() === capture ? settle(true) : putAgain();
}
