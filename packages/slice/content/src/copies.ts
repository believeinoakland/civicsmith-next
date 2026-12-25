// The copies in which photos and members' documents travel: made from the capture under a claim that expires by itself,
// kept among the derived files, and recorded last of all.
import { officeFlavours } from "@civicsmith/found-formats";
import { openPdf } from "@civicsmith/found-formats-pdf";
import { cleanDocument, coverAreas, uprightRows } from "@civicsmith/found-images";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { deleteFile, putFile, type Row, readFile, sql, type Transaction } from "@civicsmith/kernel-store";
import { type PixelsDigest, startPixelsDigest } from "@civicsmith/slice-case-facts";
import type { Carried, Contents, CopyUnmade, PhotoCopy, PhotoCopyStands, readCopy as ReadCopy } from "../contract.ts";
import { readBytes, wholeFile } from "./bytes.ts";
import { type FileIs, isSupplied, lookAt, originsOf } from "./kinds.ts";
import { marksStanding } from "./marks.ts";
import { refuse } from "./outcome.ts";
import { ContentState, runIn } from "./state.ts";
import { COPY, COPY_FILE, COVERED } from "./tables.ts";
import { bit, DAY, isSet, MINUTE, textOrNull, written, writtenOrNull } from "./values.ts";
import { type Holder, Viewer } from "./viewer.ts";

type DocumentHolder = Extract<Holder, { is: "document" }>;
type CleanedCopy = Extract<Carried, { as: "cleaned_copy" }>;

/** How long a claim on a copy stands: longer than the making of one takes. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
const CLAIM_MS = 15 * MINUTE;
/** How many tries stand within an hour before one a day. */
const TRIES = 3;
/** How long after a try that failed, or was stopped, the next is made. */
const retryAfter = (tries: number): number => (tries >= TRIES ? DAY : tries <= 1 ? 2 * MINUTE : CLAIM_MS);

const PHOTO_BYTES = boundOf("image", "cover_bytes");
const CLEAN_BYTES = boundOf("document", "clean_bytes");

// ---- what is to be made ----

/** What a member's document is cleaned from: its file alone, which never changes. */
const CLEAN = "clean";

/** What a document's copy is to be made from now: of a photo, the marks that stand; of a document a member supplied,
 *  its file; `null` where it has none, as a register's kept file, of which rows alone travel. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function madeOf(state: ContentState, document: Id<string>, is: FileIs): string | null {
  if (is !== "photo") return isSupplied(state, document) && !state.slots.rows?.holds(document) ? CLEAN : null;
  const marks = marksStanding(state, document);
  return marks.length === 0 ? null : written(marks.map(({ mark }) => mark));
}

type Copied =
  | { readonly is: "photo"; readonly copy: PhotoCopy }
  | { readonly is: "clean"; readonly copy: Omit<CleanedCopy, "as"> }
  | Extract<PhotoCopyStands, { is: "cannot" }>;

const rowOf = (state: ContentState, document: string): Row | null =>
  state.row(sql`SELECT * FROM ${COPY} WHERE document = ${document}`);

/** The copy of a document that stands: made from what it is to be made from now, or found impossible to make from
 *  that. `null` while it is still to be made, or where there is none to make. */
export function copyOf(state: ContentState, document: Id<string>): Copied | null {
  const row = rowOf(state, document);
  const is = textOrNull<FileIs>(row?.is_a);
  if (row === null || is === null || row.of === null || row.of !== madeOf(state, document, is)) return null;
  if (row.why !== null) return { is: "cannot", why: String(row.why) as CopyUnmade };
  const copy = { digest: String(row.digest) as Sha256Hex, bytes: Number(row.bytes) };
  if (is !== "photo") {
    const format = String(row.format) as CleanedCopy["format"];
    return { is: "clean", copy: { copy: copy.digest, bytes: copy.bytes, format, same: isSet(row.same) } };
  }
  return {
    is: "photo",
    copy: {
      ...copy,
      format: String(row.format) as PhotoCopy["format"],
      width: Number(row.width),
      height: Number(row.height),
      covered: isSet(row.covered),
      pixels: String(row.pixels) as Sha256Hex,
    },
  };
}

// ---- making one ----

type Kept = { readonly [column: string]: string | number | null };
/** A copy made: its file, `null` where that is the capture itself; and what its row says of it. Or why none can be. */
type Made = { readonly file: Uint8Array | null; readonly row: Kept } | { readonly why: CopyUnmade };

const NO_COPY: Kept = {
  digest: null,
  bytes: null,
  format: null,
  width: null,
  height: null,
  covered: null,
  pixels: null,
  same: null,
  why: null,
};

/** A photo with every marked area covered, and nothing of its own details. */
// canon:fdjans — A published rendering that is an image is verified by its pixels
async function coveredPhoto(state: ContentState, document: string, photo: Uint8Array | null): Promise<Made> {
  if (photo === null) return { why: "photo-too-large" };
  const areas = marksStanding(state, document).flatMap((mark) => mark.areas.map(({ box }) => box));
  const covered = await coverAreas(photo, areas);
  if (!covered.ok) return { why: covered.code };
  const { bytes, format, width, height } = covered;
  // The picture is digested by its rows, since a phone's photo is more than can be held.
  let digest: PixelsDigest = startPixelsDigest(width, height);
  const read = await uprightRows(bytes, (rows) => {
    digest = digest.update(rows);
  });
  if (!read.ok) return { why: read.code };
  const pixels = digest.digest();
  const row = { ...NO_COPY, format, width, height, covered: bit(areas.length > 0), pixels };
  return { file: bytes, row: { ...row, digest: sha256(bytes), bytes: bytes.length } };
}

/** What a member supplied, without its hidden details; the file itself, where it held none. */
async function cleanedDocument(document: DocumentHolder, file: Uint8Array | null): Promise<Made> {
  if (file === null) return { why: "document-too-large" };
  const cleaned = await cleanDocument(file, { openPdf, flavours: officeFlavours });
  if (!cleaned.ok) return { why: cleaned.code };
  const { format } = cleaned;
  if (cleaned.clean)
    return { file: null, row: { ...NO_COPY, digest: document.capture, bytes: file.length, format, same: 1 } };
  const { bytes } = cleaned;
  return { file: bytes, row: { ...NO_COPY, digest: sha256(bytes), bytes: bytes.length, format, same: 0 } };
}

type Claimed = { readonly claim: string; readonly tries: number };

/** Claims the making of a document's copy, or `null` where a run has it. The claim ends as soon after a third try as
 *  after a first, though the consumer then waits a day, so that a member's act never waits for a run that was stopped.
 *  The try is counted before it is made, so that
 *  one that ends the program is not made again and again. An act that changed what it is made from begins to count
 *  anew. */
function claimCopy(state: ContentState, holder: DocumentHolder, isAsked: boolean): Claimed | null {
  const now = state.now();
  const { document, capture } = holder;
  return state.write(null, (tx) => {
    runIn(tx, sql`INSERT OR IGNORE INTO ${COPY} (document, capture) VALUES (${document}, ${capture})`);
    const [row] = runIn(tx, sql`SELECT claim, claimed_until, tries FROM ${COPY} WHERE document = ${document}`);
    if (row === undefined || (row.claim !== null && Number(row.claimed_until) > now)) return null;
    const claim = state.drawn("claim");
    const tries = (isAsked ? 0 : Number(row.tries)) + 1;
    const due = now + Math.max(CLAIM_MS, tries >= TRIES ? DAY : 0);
    runIn(
      tx,
      sql`UPDATE ${COPY} SET claim = ${claim}, claimed_until = ${now + CLAIM_MS}, due = ${due}, tries = ${tries} WHERE document = ${document}`,
    );
    return { claim, tries };
  });
}

/** Ends a claim, unless another run has taken the work since: with what was made, where something was, and with when
 *  the document is to be taken up again. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function endClaim(
  state: ContentState,
  document: Id<string>,
  { claim }: Claimed,
  end: {
    readonly is: FileIs | null;
    readonly made: { readonly of: string; readonly row: Kept } | null;
    readonly due: number | null;
    readonly via?: readonly string[];
  },
): void {
  state.write(null, (tx) => {
    const [mine] = runIn(tx, sql`SELECT claim FROM ${COPY} WHERE document = ${document} AND claim = ${claim}`);
    if (mine === undefined) return;
    runIn(
      tx,
      sql`UPDATE ${COPY} SET claim = NULL, claimed_until = NULL, via = ${writtenOrNull(end.via)}, due = ${end.due}, is_a = coalesce(${end.is}, is_a) WHERE document = ${document}`,
    );
    if (end.made === null) return;
    const { of, row } = end.made;
    runIn(
      tx,
      sql`UPDATE ${COPY} SET of = ${of}, digest = ${row.digest ?? null}, bytes = ${row.bytes ?? null}, format = ${row.format ?? null}, width = ${row.width ?? null}, height = ${row.height ?? null}, covered = ${row.covered ?? null}, pixels = ${row.pixels ?? null}, same = ${row.same ?? null}, why = ${row.why ?? null}, tries = 0 WHERE document = ${document}`,
    );
  });
}

/** Makes what a document's copy is to be made from now, where that is not made: the photo's covered copy or the
 *  document's cleaned one. What another run has claimed it leaves to that one, which looks at the end whether what it
 *  made the copy from still holds; and what cannot be made now it leaves to the consumer. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function makeCopy(
  state: ContentState,
  ctx: CallContext,
  holder: DocumentHolder,
  isAsked = true,
): Promise<void> {
  const claimed = claimCopy(state, holder, isAsked);
  if (claimed !== null) await makeClaimed(state, ctx, holder, claimed);
  await state.arm();
}

async function makeClaimed(
  state: ContentState,
  ctx: CallContext,
  holder: DocumentHolder,
  claimed: Claimed,
): Promise<void> {
  const { document, held } = holder;
  const again = state.now() + retryAfter(claimed.tries);
  const leave = (is: FileIs | null, due: number | null): void =>
    endClaim(state, document, claimed, { is, made: null, due });
  const bytes = held.bytes ?? 0;
  const is = await lookAt(state, ctx, document, { bytes, mediaType: held.mediaType });
  if (is === null) return leave(null, again);
  const of = madeOf(state, document, is);
  if (of === null) {
    const via = is === "photo" ? undefined : originsOf(state, document);
    return endClaim(state, document, claimed, { is, made: null, due: null, ...(via === undefined ? {} : { via }) });
  }
  if (rowOf(state, document)?.of === of) return leave(is, null);
  const file = await wholeFile(state, ctx, document, bytes, is === "photo" ? PHOTO_BYTES : CLEAN_BYTES);
  if (!file.ok) return leave(is, again);
  const made =
    is === "photo" ? await coveredPhoto(state, document, file.value) : await cleanedDocument(holder, file.value);
  if (madeOf(state, document, is) !== of) return leave(is, state.now());
  if ("why" in made) {
    endClaim(state, document, claimed, { is, made: { of, row: { ...NO_COPY, why: made.why } }, due: null });
    return;
  }
  if (made.file !== null && !(await keepFile(state, String(made.row.digest) as Sha256Hex, made.file)))
    return leave(is, again);
  // Marks may have been made or withdrawn while the file was put.
  const due = madeOf(state, document, is) === of ? null : state.now();
  endClaim(state, document, claimed, { is, made: { of, row: made.row }, due });
}

// ---- the files ----

/** Puts a copy's file among the derived ones, said to be there before it is, so that one that is never named is found
 *  and removed; or answers `false` where it cannot be put now. */
export async function keepFile(state: ContentState, digest: Sha256Hex, bytes: Uint8Array): Promise<boolean> {
  const until = state.now() + 2 * CLAIM_MS;
  const isGoing = state.write(null, (tx) => {
    const [row] = runIn(tx, sql`SELECT going_until FROM ${COPY_FILE} WHERE digest = ${digest}`);
    if (row !== undefined && row.going_until !== null) return true;
    runIn(tx, sql`INSERT OR REPLACE INTO ${COPY_FILE} (digest, held_until) VALUES (${digest}, ${until})`);
    return false;
  });
  // A run is removing the same bytes: they are put once they are gone.
  if (isGoing) return false;
  const put = await putFile(state.copies().derived, digest, bytes);
  if (put.ok) return true;
  if (put.code === "files_unavailable") return false;
  throw new TypeError(`content: a copy's file was refused (${put.code})`);
}

const FILES_AT_ONCE = 50;

const unnamed = (tx: Transaction, now: number): readonly string[] =>
  runIn(
    tx,
    sql`SELECT digest FROM ${COPY_FILE} f WHERE held_until <= ${now} AND (going_until IS NULL OR going_until <= ${now}) AND NOT EXISTS (SELECT 1 FROM ${COPY} c WHERE c.digest = f.digest) AND NOT EXISTS (SELECT 1 FROM ${COVERED} v WHERE v.digest = f.digest) LIMIT ${FILES_AT_ONCE}`,
  ).map(({ digest }) => String(digest));

/** When a file that no copy names may next be removed, or `null` where every one is named. */
export function filesDue(state: ContentState): number | null {
  const row = state.row(
    sql`SELECT MIN(MAX(held_until, coalesce(going_until, 0))) AS due FROM ${COPY_FILE} f WHERE NOT EXISTS (SELECT 1 FROM ${COPY} c WHERE c.digest = f.digest) AND NOT EXISTS (SELECT 1 FROM ${COVERED} v WHERE v.digest = f.digest)`,
  );
  return row?.due === null || row?.due === undefined ? null : Number(row.due);
}

/** Removes the files that no copy names, answering whether there were any. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function clearFiles(state: ContentState): Promise<boolean> {
  const now = state.now();
  const going = state.write(null, (tx) => {
    const found = unnamed(tx, now);
    for (const digest of found)
      runIn(tx, sql`UPDATE ${COPY_FILE} SET going_until = ${now + CLAIM_MS} WHERE digest = ${digest}`);
    return found;
  });
  for (const digest of going) {
    const gone = await deleteFile(state.copies().derived, digest as Sha256Hex);
    if (gone.ok) state.write(null, (tx) => runIn(tx, sql`DELETE FROM ${COPY_FILE} WHERE digest = ${digest}`));
    else if (gone.code !== "files_unavailable")
      throw new TypeError(`content: a copy's file was not removed (${gone.code})`);
  }
  return going.length > 0;
}

// ---- reading one ----

/** Whether a file is a copy of the document in which something is covered. */
export const isCoveredCopy = (state: ContentState, document: string, copy: string): boolean =>
  state.row(sql`SELECT 1 AS held FROM ${COVERED} WHERE document = ${document} AND digest = ${copy}`) !== null;

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const readCopy: typeof ReadCopy = async (contents: Contents, ctx, document, copy, range) => {
  const state = ContentState.of(contents);
  state.copies();
  const holder = new Viewer(state, ctx).document(document);
  if (holder === null) return refuse("document_unknown");
  if (holder.heldFrom !== null) return refuse("document_not_in_use");
  const stands = copyOf(state, document);
  const digest = stands?.is === "photo" ? stands.copy.digest : stands?.is === "clean" ? stands.copy.copy : null;
  const isCovered = isCoveredCopy(state, document, copy);
  if (!isCovered && digest !== copy) return refuse("copy_unknown");
  if (![range.offset, range.length].every((one) => Number.isSafeInteger(one) && one >= 0) || range.length === 0)
    return refuse("range_malformed");
  if (isCovered || stands === null || stands.is !== "clean" || !stands.copy.same)
    return readFile(state.copies().derived, copy, range);
  // The document held nothing to clean, so that its copy is the file itself.
  const read = await readBytes(state, ctx, document, range);
  if (read.ok) return read;
  return read.code === "nothing_captured" ? refuse("copy_unknown") : refuse(read.code);
};
