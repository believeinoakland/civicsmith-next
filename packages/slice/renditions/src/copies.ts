// The copies in which photos and members' documents travel: made from the capture under a claim that expires by itself,
// kept among the derived files, and recorded last of all.
import { officeFlavours } from "@civicsmith/found-formats";
import { openPdf } from "@civicsmith/found-formats-pdf";
import { cleanDocument, coverAreas, uprightRows, withoutDetails } from "@civicsmith/found-images";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { deleteFile, putFile, type Row, readFile, sql, type Transaction } from "@civicsmith/kernel-store";
import { type PixelsDigest, startPixelsDigest } from "@civicsmith/slice-case-facts";
import type {
  Carried,
  CopyUnmade,
  CoveredCopy,
  MarkedArea,
  PhotoCopy,
  PhotoCopyStands,
  readCopy as ReadCopy,
  Renditions,
} from "../contract.ts";
import { readBytes, wholeFile } from "./bytes.ts";
import { type FileIs, isSupplied, isUsed, lookAt, originsOf } from "./kinds.ts";
import { homeAreasOf, photoNow } from "./marks.ts";
import { accept, refuse } from "./outcome.ts";
import { RenditionsState, runIn } from "./state.ts";
import { COPY, COPY_FILE, COVERED, DOCKET_COPY } from "./tables.ts";
import { bit, DAY, isSet, json, MINUTE, textOrNull, written, writtenOrNull } from "./values.ts";
import { inUse, isRegisterFile, type Usable } from "./viewer.ts";

type Area = MarkedArea["box"];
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
// Another word for each way that leaves out more than the one before, so that a copy made before stands no longer; the
// second leaves out all that a file says of itself, and the third who keeps other figures for a sheet.
const CLEAN = "clean-3";
/** What a copy made in each older way is said to be made from. */
export const CLEANED_BEFORE = ["clean", "clean-2"] as const;
/** What the copy of a photo that was public is made from: its file alone, whatever was marked on it. */
const PUBLIC = "public";

/** What a photo's copy is to be made from now, and the areas that this covers, `null` where the photo is shown as it is,
 *  told together: a mark made and withdrawn
 *  while the file is read leaves the same marks standing, and a copy made in between would be kept as theirs. `null`
 *  where there is none to make: nobody checked it, or it shows a list of private persons. */
function photoMadeOf(
  state: RenditionsState,
  document: Id<string>,
): { of: string; areas: readonly Area[] | null } | null {
  const { publicBy, by } = photoNow(state, document);
  if (publicBy !== null) return { of: PUBLIC, areas: null };
  if (by === null) return null;
  return { of: written(by.map(({ mark }) => mark)), areas: by.flatMap(({ areas }) => areas.map(({ box }) => box)) };
}
/** What a document's copy is to be made from now: of a photo, the marks that stand, or its file alone where it was
 *  public; of a document a member supplied, its file; `null` where it has none, as a register's kept file, of which rows
 *  alone travel. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function madeOf(state: RenditionsState, document: Id<string>, is: FileIs): string | null {
  if (isRegisterFile(state, document)) return null;
  if (is !== "photo") return isSupplied(state, document) ? CLEAN : null;
  return photoMadeOf(state, document)?.of ?? null;
}

type PhotoStands = { readonly is: "photo"; readonly copy: PhotoCopy } | Extract<PhotoCopyStands, { is: "cannot" }>;
type OwnCopy = PhotoStands | { readonly is: "clean"; readonly copy: Omit<CleanedCopy, "as"> };
/** A covered copy, with its row, which holds what is known of the words covered. */
export type CoveredStands = { readonly is: "covered"; readonly copy: CoveredCopy; readonly row: Row };
/** Which copy of a document is asked for: the one it has whatever a case covers; the one in which a photo goes on a
 *  docket, where that is another (`homeAreasOf` of marks.ts); the one of the places a case covers
 *  (`placesKey` of covering.ts); or the one of a digest. */
type Which = "own" | "docket" | { readonly covering: string } | { readonly digest: string };

const rowOf = (state: RenditionsState, document: string): Row | null =>
  state.row(sql`SELECT * FROM ${COPY} WHERE document = ${document}`);

/** The copy of a document that stands, whoever asks: made from what it is to be made from now, or found impossible to
 *  make from that; and a covered one, made for a member's document or not, as the document is one or not now. `null`
 *  while it is still to be made, or where there is none to make. No other function says which copy stands. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export function copyOf(state: RenditionsState, document: Id<string>, which: "own"): OwnCopy | null;
export function copyOf(state: RenditionsState, document: Id<string>, which: "docket"): PhotoStands | null;
export function copyOf(
  state: RenditionsState,
  document: Id<string>,
  which: { readonly covering: string },
): CoveredStands | null;
export function copyOf(
  state: RenditionsState,
  document: Id<string>,
  which: { readonly digest: string },
): Exclude<OwnCopy, { is: "cannot" }> | CoveredStands | null;
export function copyOf(state: RenditionsState, document: Id<string>, which: Which): OwnCopy | CoveredStands | null {
  if (which === "own") return ownCopy(state, document);
  if (which === "docket") return docketCopy(state, document);
  const covered = coveredCopy(state, document, which);
  if (covered !== null || "covering" in which) return covered;
  const own = ownCopy(state, document);
  const digest = own === null || own.is === "cannot" ? null : own.is === "photo" ? own.copy.digest : own.copy.copy;
  if (digest === which.digest) return own;
  const docket = docketCopy(state, document);
  return docket?.is === "photo" && docket.copy.digest === which.digest ? docket : null;
}

/** The copy of a photo for a docket that stands: made from the areas marked now, or found impossible to make so. */
function docketCopy(state: RenditionsState, document: Id<string>): PhotoStands | null {
  const areas = homeAreasOf(state, document);
  const row = areas === null ? null : state.row(sql`SELECT * FROM ${DOCKET_COPY} WHERE document = ${document}`);
  if (row === null || row.of !== written(areas)) return null;
  return row.why !== null ? { is: "cannot", why: String(row.why) as CopyUnmade } : { is: "photo", copy: photoIn(row) };
}
/** The copy of a photo that a row holds. */
const photoIn = (row: Row): PhotoCopy => ({
  digest: String(row.digest) as Sha256Hex,
  bytes: Number(row.bytes),
  format: String(row.format) as PhotoCopy["format"],
  width: row.width === null ? null : Number(row.width),
  height: row.height === null ? null : Number(row.height),
  covered: isSet(row.covered),
  pixels: textOrNull<Sha256Hex>(row.pixels),
});

function coveredCopy(
  state: RenditionsState,
  document: Id<string>,
  which: Exclude<Which, string>,
): CoveredStands | null {
  if (isRegisterFile(state, document)) return null;
  const cleaned = bit(isSupplied(state, document));
  const row = state.row(
    "covering" in which
      ? sql`SELECT * FROM ${COVERED} WHERE document = ${document} AND of = ${which.covering} AND cleaned = ${cleaned}`
      : sql`SELECT * FROM ${COVERED} WHERE document = ${document} AND digest = ${which.digest} AND cleaned = ${cleaned} LIMIT 1`,
  );
  if (row === null) return null;
  const copy: CoveredCopy = {
    digest: String(row.digest) as Sha256Hex,
    bytes: Number(row.bytes),
    format: String(row.format) as CoveredCopy["format"],
    covered: json(row.covered),
    leftOut: json(row.left_out),
    unsought: json(row.unsought),
    unread: json(row.unread),
    stillShown: row.still_shown === null ? null : json(row.still_shown),
    followed: json(row.followed),
  };
  return { is: "covered", copy, row };
}

function ownCopy(state: RenditionsState, document: Id<string>): OwnCopy | null {
  const row = rowOf(state, document);
  const is = textOrNull<FileIs>(row?.is_a);
  if (row === null || is === null || row.of === null || row.of !== madeOf(state, document, is)) return null;
  if (row.why !== null) return { is: "cannot", why: String(row.why) as CopyUnmade };
  if (is === "photo") return { is: "photo", copy: photoIn(row) };
  const format = String(row.format) as CleanedCopy["format"];
  const copy = String(row.digest) as Sha256Hex;
  return { is: "clean", copy: { copy, bytes: Number(row.bytes), format, same: isSet(row.same) } };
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

/** What says that a copy holds no whole picture. Whatever else its pixels aren't read for is its coding. */
const NO_PICTURE: readonly string[] = ["truncated-image-data", "decode-failed", "image-unreadable"];

/** What says that no copy to be shown is made of a picture of its kind, as none is covered: the way on is the same. */
const NO_COPY_OF_KIND: readonly string[] = ["not-a-strippable-format", "animated-image"];

/** A photo with every marked area covered, or, where it is shown as it is (`areas` is `null`), with nothing covered and
 *  its coded data left as they are; and nothing of its own details. */
// canon:fdjans — A published rendering that is an image is verified by its pixels
async function coveredPhoto(photo: Uint8Array | null, areas: readonly Area[] | null): Promise<Made> {
  if (photo === null) return { why: "photo-too-large" };
  const copy = areas === null ? await withoutDetails(photo) : await coverAreas(photo, areas);
  if (!copy.ok) return { why: NO_COPY_OF_KIND.includes(copy.code) ? "not-a-coverable-format" : copy.code };
  const { bytes, format } = copy;
  // The picture is digested by its rows, since a phone's photo is more than can be held.
  let digest: PixelsDigest | null = null;
  const read = await uprightRows(bytes, (rows, { width, height }) => {
    digest = (digest ?? startPixelsDigest(width, height)).update(rows);
  });
  if (!read.ok && (areas !== null || NO_PICTURE.includes(read.code))) return { why: read.code };
  const size = read.ok
    ? {
        width: read.width,
        height: read.height,
        pixels: (digest ?? startPixelsDigest(read.width, read.height)).digest(),
      }
    : {};
  const row = { ...NO_COPY, format, ...size, covered: bit(areas !== null && areas.length > 0) };
  return { file: bytes, row: { ...row, digest: sha256(bytes), bytes: bytes.length } };
}

/** What a member supplied, without its hidden details; the file itself, where it held none. Of an empty file there is
 *  nothing to make a copy of. */
async function cleanedDocument(document: Usable, file: Uint8Array | null): Promise<Made> {
  if (file === null) return { why: "document-too-large" };
  if (file.length === 0) return { why: "not-a-cleanable-format" };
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
 *  The try is counted before it is made, so that one that ends the program is not made again and again. An act that
 *  changed what it is made from begins to count anew. */
function claimCopy(state: RenditionsState, { document, capture }: Usable, isAsked: boolean): Claimed | null {
  const now = state.now();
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
 *  the document is to be taken up again. Whoever calls it asks in the same turn whether the document is still in use:
 *  one that is not is given nothing, and is told of when it comes into use again. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function endClaim(
  state: RenditionsState,
  document: Id<string>,
  { claim }: Claimed,
  end: {
    readonly is: FileIs | null;
    readonly made: { readonly of: string; readonly row: Kept; readonly isPut: boolean } | null;
    readonly due: number | null;
    readonly via?: readonly string[];
  },
): void {
  state.write(null, (tx) => {
    const [mine] = runIn(tx, sql`SELECT claim FROM ${COPY} WHERE document = ${document} AND claim = ${claim}`);
    if (mine === undefined) return;
    // A file that was removed since it was put is put again.
    const isThere = end.made === null || !end.made.isPut || nameFile(state, tx, String(end.made.row.digest));
    const due = isThere ? end.due : state.now();
    runIn(
      tx,
      sql`UPDATE ${COPY} SET claim = NULL, claimed_until = NULL, via = ${writtenOrNull(end.via)}, due = ${due}, is_a = coalesce(${end.is}, is_a) WHERE document = ${document}`,
    );
    if (end.made === null || !isThere) return;
    const { of, row } = end.made;
    runIn(
      tx,
      sql`UPDATE ${COPY} SET of = ${of}, digest = ${row.digest ?? null}, bytes = ${row.bytes ?? null}, format = ${row.format ?? null}, width = ${row.width ?? null}, height = ${row.height ?? null}, covered = ${row.covered ?? null}, pixels = ${row.pixels ?? null}, same = ${row.same ?? null}, why = ${row.why ?? null}, tries = 0 WHERE document = ${document}`,
    );
  });
}

/** Makes what a document's copy is to be made from now, where that is not made: the photo's covered copy or the
 *  document's cleaned one; or answers `false` where the document is not in use, and writes nothing. What another run has
 *  claimed it leaves to that one, which looks at the end whether what it made the copy from still holds; and what cannot
 *  be made now, or only not by this call, which lost sight of the document, it leaves to the consumer. A fault of this
 *  program's is thrown on once the claim is given back. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function makeCopy(
  state: RenditionsState,
  ctx: CallContext,
  document: Id<string>,
  isAsked: boolean,
): Promise<boolean> {
  const usable = inUse(state, ctx, document);
  if (!usable.ok) return false;
  const claimed = claimCopy(state, usable.value, isAsked);
  if (claimed !== null)
    try {
      await makeClaimed(state, ctx, usable.value, claimed);
    } catch (fault) {
      endClaim(state, document, claimed, { is: null, made: null, due: state.now() + retryAfter(claimed.tries) });
      throw fault;
    }
  await state.arm();
  return true;
}

/** Has the consumer make a copy that is wanted and that nothing had made: of a photo that came to be public after its
 *  file was looked at, as one that was fetched since a member gave it. */
export async function askForCopy(state: RenditionsState, document: Id<string>): Promise<void> {
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${COPY} SET due = ${state.now()}, tries = 0 WHERE document = ${document} AND due IS NULL AND claim IS NULL`,
    ),
  );
  await state.arm();
}

async function makeClaimed(state: RenditionsState, ctx: CallContext, usable: Usable, claimed: Claimed): Promise<void> {
  const { document, held } = usable;
  const again = state.now() + retryAfter(claimed.tries);
  const isUsable = (): boolean => inUse(state, ctx, document).ok;
  const leave = (is: FileIs | null, due: number | null): void =>
    endClaim(
      state,
      document,
      claimed,
      isUsable()
        ? { is, made: null, due }
        : { is: null, made: null, due: isUsed(state, document) ? state.now() : null },
    );
  const bytes = held.bytes ?? 0;
  const { is } = await lookAt(state, ctx, document, { bytes, mediaType: held.mediaType });
  if (is === null || !isUsable()) return leave(null, again);
  const of = madeOf(state, document, is);
  const areas = is === "photo" ? (photoMadeOf(state, document)?.areas ?? null) : null;
  if (of === null) {
    const via = is === "photo" ? undefined : originsOf(state, document);
    return endClaim(state, document, claimed, { is, made: null, due: null, ...(via === undefined ? {} : { via }) });
  }
  if (rowOf(state, document)?.of === of) return leave(is, null);
  const file = await wholeFile(state, ctx, document, bytes, is === "photo" ? PHOTO_BYTES : CLEAN_BYTES);
  if (!file.ok) return leave(is, again);
  const made = is === "photo" ? await coveredPhoto(file.value, areas) : await cleanedDocument(usable, file.value);
  if (!isUsable()) return leave(is, null);
  if (madeOf(state, document, is) !== of) return leave(is, state.now());
  if ("why" in made) {
    endClaim(state, document, claimed, {
      is,
      made: { of, row: { ...NO_COPY, why: made.why }, isPut: false },
      due: null,
    });
    return;
  }
  if (made.file !== null && !(await keepFile(state, String(made.row.digest) as Sha256Hex, made.file)))
    return leave(is, again);
  if (!isUsable()) return leave(is, null);
  // Marks may have been made or withdrawn while the file was put.
  const due = madeOf(state, document, is) === of ? null : state.now();
  endClaim(state, document, claimed, { is, made: { of, row: made.row, isPut: made.file !== null }, due });
}

/** Makes the copy in which a photo goes on a docket, where that is another than a case's. No claim is taken: the same
 *  areas give the same file. What can't be read or put now, or was marked anew meanwhile, is left for whoever asks
 *  next; a file put and then not named is the consumer's to clear. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export async function makeDocketCopy(
  state: RenditionsState,
  ctx: CallContext,
  { document, held }: Pick<Usable, "document" | "held">,
): Promise<void> {
  const areas = homeAreasOf(state, document);
  if (areas === null) return;
  const of = written(areas);
  const isSame = (): boolean => inUse(state, ctx, document).ok && writtenOrNull(homeAreasOf(state, document)) === of;
  const file = await wholeFile(state, ctx, document, held.bytes ?? 0, PHOTO_BYTES);
  if (!file.ok || !isSame()) return;
  const made = await coveredPhoto(file.value, areas);
  if (!isSame()) return;
  const row: Kept = "why" in made ? { ...NO_COPY, why: made.why } : made.row;
  if (!("why" in made) && made.file !== null) {
    const isPut = await keepFile(state, String(row.digest) as Sha256Hex, made.file);
    if (!isPut || !isSame()) return state.arm();
  }
  state.write(null, (tx) => {
    // A file that was removed since it was put is put again.
    if (row.why === null && !nameFile(state, tx, String(row.digest))) return;
    runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${DOCKET_COPY} (document, of, digest, bytes, format, width, height, covered, pixels, why) VALUES (${document}, ${of}, ${row.digest ?? null}, ${row.bytes ?? null}, ${row.format ?? null}, ${row.width ?? null}, ${row.height ?? null}, ${row.covered ?? null}, ${row.pixels ?? null}, ${row.why ?? null})`,
    );
  });
  return state.arm();
}

// ---- the files ----

/** Puts a copy's file among the derived ones, said to be there before it is, so that one that is never named is found
 *  and removed; or answers `false` where it cannot be put now. */
export async function keepFile(state: RenditionsState, digest: Sha256Hex, bytes: Uint8Array): Promise<boolean> {
  const until = state.now() + 2 * CLAIM_MS;
  const isGoing = state.write(null, (tx) => {
    const [row] = runIn(tx, sql`SELECT going_until FROM ${COPY_FILE} WHERE digest = ${digest}`);
    if (row !== undefined && row.going_until !== null) return true;
    runIn(tx, sql`INSERT OR REPLACE INTO ${COPY_FILE} (digest, held_until) VALUES (${digest}, ${until})`);
    return false;
  });
  // A run is removing the same bytes: they are put once they are gone.
  if (isGoing) return false;
  const put = await putFile(state.given.derived, digest, bytes);
  if (put.ok) return true;
  if (put.code === "files_unavailable") return false;
  throw new TypeError(`renditions: a copy's file was refused (${put.code})`);
}

/** Has a file that was put be named in this transaction by a copy's row, and so held no longer for an act that is about
 *  to name it; or answers `false` where it is gone or going, as when another copy that named the same bytes went. */
export function nameFile(state: RenditionsState, tx: Transaction, digest: string): boolean {
  const [row] = runIn(tx, sql`SELECT going_until FROM ${COPY_FILE} WHERE digest = ${digest}`);
  if (row === undefined || row.going_until !== null) return false;
  runIn(tx, sql`UPDATE ${COPY_FILE} SET held_until = ${state.now()} WHERE digest = ${digest}`);
  return true;
}

const FILES_AT_ONCE = 50;

const unnamed = (tx: Transaction, now: number): readonly string[] =>
  runIn(
    tx,
    sql`SELECT digest FROM ${COPY_FILE} f WHERE held_until <= ${now} AND (going_until IS NULL OR going_until <= ${now}) AND NOT EXISTS (SELECT 1 FROM ${COPY} c WHERE c.digest = f.digest) AND NOT EXISTS (SELECT 1 FROM ${COVERED} v WHERE v.digest = f.digest) AND NOT EXISTS (SELECT 1 FROM ${DOCKET_COPY} d WHERE d.digest = f.digest) LIMIT ${FILES_AT_ONCE}`,
  ).map(({ digest }) => String(digest));

/** When a file that no copy names may next be removed, or `null` where every one is named. */
export function filesDue(state: RenditionsState): number | null {
  const row = state.row(
    sql`SELECT MIN(MAX(held_until, coalesce(going_until, 0))) AS due FROM ${COPY_FILE} f WHERE NOT EXISTS (SELECT 1 FROM ${COPY} c WHERE c.digest = f.digest) AND NOT EXISTS (SELECT 1 FROM ${COVERED} v WHERE v.digest = f.digest) AND NOT EXISTS (SELECT 1 FROM ${DOCKET_COPY} d WHERE d.digest = f.digest)`,
  );
  return row?.due === null || row?.due === undefined ? null : Number(row.due);
}

/** Removes the files that no copy names, answering whether there were any. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function clearFiles(state: RenditionsState): Promise<boolean> {
  const now = state.now();
  const going = state.write(null, (tx) => {
    const found = unnamed(tx, now);
    for (const digest of found)
      runIn(tx, sql`UPDATE ${COPY_FILE} SET going_until = ${now + CLAIM_MS} WHERE digest = ${digest}`);
    return found;
  });
  for (const digest of going) {
    const gone = await deleteFile(state.given.derived, digest as Sha256Hex);
    if (gone.ok) state.write(null, (tx) => runIn(tx, sql`DELETE FROM ${COPY_FILE} WHERE digest = ${digest}`));
    else if (gone.code !== "files_unavailable")
      throw new TypeError(`renditions: a copy's file was not removed (${gone.code})`);
  }
  return going.length > 0;
}

// ---- reading one ----

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const readCopy: typeof ReadCopy = async (renditions: Renditions, ctx, document, copy, range) => {
  const state = RenditionsState.of(renditions);
  /** The copy as it stands now, or why the call is given nothing of it. */
  const standing = () => {
    const usable = inUse(state, ctx, document);
    if (!usable.ok) return refuse(usable.code === "nothing_captured" ? "copy_unknown" : usable.code);
    const stands = copyOf(state, document, { digest: copy });
    return stands === null ? refuse("copy_unknown") : accept(stands);
  };
  const stands = standing();
  if (!stands.ok) return stands;
  if (![range.offset, range.length].every((one) => Number.isSafeInteger(one) && one >= 0) || range.length === 0)
    return refuse("range_malformed");
  // Of a document that held nothing to clean the copy is the file itself.
  const isItself = stands.value.is === "clean" && stands.value.copy.same;
  const read = isItself
    ? await readBytes(state, ctx, document, range)
    : await readFile(state.given.derived, copy, range);
  const still = standing();
  if (!still.ok) return still;
  if (read.ok) return read;
  return read.code === "nothing_captured" ? refuse("copy_unknown") : refuse(read.code);
};
