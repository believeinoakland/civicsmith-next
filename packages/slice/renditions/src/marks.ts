// Members' marks on photos: what a published copy covers.

import { picturePixels, whyNotCovered } from "@civicsmith/found-images";
import { boundOf } from "@civicsmith/found-runtime-limits";
import type { DocumentNotInUse, DocumentUnknown, FilesUnavailable, WordsMalformed } from "@civicsmith/intake-capture";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusalFact } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  AddressMalformed,
  AreaMalformed,
  AreaShows,
  CopyUnmade,
  ListsUnsaid,
  MarkedArea,
  MarkId,
  MarkUnknown,
  MarkWithdrawn,
  NotAPhoto,
  PhotoCopyStands,
  PhotoMark,
  PhotoSaid,
  PhotoShown,
  PhotoWasPublic,
  Renditions,
  StaffReasonMissing,
  WhereToGet,
} from "../contract.ts";
import { wholeFile } from "./bytes.ts";
import { askForCopy, copyOf, makeCopy } from "./copies.ts";
import { isPublic, isWebAddress, lookAt } from "./kinds.ts";
import { accept, refuse } from "./outcome.ts";
import { add, RenditionsState } from "./state.ts";
import { MARK, MARK_WITHDRAWN } from "./tables.ts";
import { bit, isSet, json, MARK_AREAS_MAX, said, written, writtenOrNull } from "./values.ts";
import { inUse, type Seen, seenNow } from "./viewer.ts";

// ---- marks as they are held ----

interface Marked {
  readonly mark: MarkId;
  readonly document: Id<string>;
  readonly by: Actor;
  readonly areas: readonly MarkedArea[];
  readonly lists: boolean | null;
  readonly publicAt: WhereToGet | null;
  readonly withdrawn: PhotoMark["withdrawn"];
}

const markedOf = (row: Row): Marked => ({
  mark: String(row.mark) as MarkId,
  document: String(row.document) as Id<string>,
  by: String(row.by_member) as Actor,
  areas: json<readonly MarkedArea[]>(row.areas),
  lists: row.lists === null ? null : isSet(row.lists),
  publicAt: row.public_at === null ? null : json<WhereToGet>(row.public_at),
  withdrawn:
    row.withdrawn_at === null
      ? null
      : {
          by: String(row.withdrawn_by) as Actor,
          at: String(row.withdrawn_at) as Instant,
          reason: String(row.withdrawn_reason),
        },
});

/** Every mark on a photo, oldest first, the withdrawn ones too. */
const marksOn = (state: RenditionsState, document: string): readonly Marked[] =>
  state
    .rows(
      sql`SELECT m.*, w.by_member AS withdrawn_by, w.at AS withdrawn_at, w.reason AS withdrawn_reason FROM ${MARK} m LEFT JOIN ${MARK_WITHDRAWN} w ON w.mark = m.mark WHERE m.document = ${document} ORDER BY m.write_order`,
    )
    .map(markedOf);

const markNamed = (state: RenditionsState, mark: string): Marked | null => {
  const row = state.row(
    sql`SELECT m.*, w.by_member AS withdrawn_by, w.at AS withdrawn_at, w.reason AS withdrawn_reason FROM ${MARK} m LEFT JOIN ${MARK_WITHDRAWN} w ON w.mark = m.mark WHERE m.mark = ${mark}`,
  );
  return row === null ? null : markedOf(row);
};

/** The photo a mark is on, whoever asks, `null` where there is no such mark. */
export const photoOf = (state: RenditionsState, mark: string): Id<string> | null =>
  markNamed(state, mark)?.document ?? null;

const marksStanding = (state: RenditionsState, document: string): readonly Marked[] =>
  marksOn(state, document).filter(({ withdrawn }) => withdrawn === null);

/** What holds of a photo now, by the record and by the marks that stand: by what it counts as public; else whether it
 *  shows a list of private persons, as soon as one of them says so, and `null` where none says either way; and the marks
 *  that its copy is made by, `null` where none is to be made: of a photo that was public, none. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export function photoNow(
  state: RenditionsState,
  document: Id<string>,
): PhotoSaid & { readonly by: readonly Marked[] | null } {
  if (isPublic(state, document)) return { publicBy: { by: "record" }, lists: null, by: [] };
  const standing = marksStanding(state, document);
  const said = standing.findLast(({ publicAt }) => publicAt !== null);
  if (said !== undefined && said.publicAt !== null)
    return { publicBy: { by: "member", member: said.by, where: said.publicAt }, lists: null, by: [] };
  const says = standing.map(({ lists }) => lists);
  const lists = says.includes(true) ? true : says.includes(false) ? false : null;
  return { publicBy: null, lists, by: lists === false ? standing : null };
}
export function photoSaid(renditions: Renditions, document: Id<string>): PhotoSaid {
  const { publicBy, lists } = photoNow(RenditionsState.of(renditions), document);
  return { publicBy, lists };
}

/** The areas that stand marked as somebody's home details on a photo that is public by a member's word alone, which a
 *  docket covers; `null` where there are none, or the photo is no such one. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function homeAreasOf(state: RenditionsState, document: Id<string>): readonly MarkedArea["box"][] | null {
  if (photoNow(state, document).publicBy?.by !== "member") return null;
  const areas = marksStanding(state, document).flatMap((one) => one.areas);
  const homes = areas.flatMap(({ shows, box }) => (shows === "home_details" ? [box] : []));
  return homes.length === 0 ? null : homes;
}

/** Whether a mark on a photo was made or withdrawn at an instant or since. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const isMarkedSince = (state: RenditionsState, document: string, since: number): boolean =>
  state.row(
    sql`SELECT mark FROM ${MARK} WHERE document = ${document} AND ms >= ${since} UNION SELECT mark FROM ${MARK_WITHDRAWN} WHERE document = ${document} AND ms >= ${since} LIMIT 1`,
  ) !== null;

// ---- a photo as it is told ----

/** Whether a document is no photo: no picture file, as its bytes say; or, of one whose bytes cannot be read now, as it
 *  was said to be when it came. One of which nothing was said may be a photo, and is not called none. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
async function isNoPhoto(state: RenditionsState, ctx: CallContext, { document, held }: Seen): Promise<boolean> {
  const { bytes, mediaType } = held;
  if (bytes === null) return true;
  const { is } = await lookAt(state, ctx, document, { bytes, mediaType });
  return is === null ? mediaType !== null && !mediaType.startsWith("image/") : is !== "photo";
}

/** Where a photo's copy stands now. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export function standsAt(state: RenditionsState, { document, heldFrom }: Seen): PhotoCopyStands {
  if (heldFrom !== null) return { is: "held", heldFrom };
  const { by, lists } = photoNow(state, document);
  if (by === null) return { is: lists === true ? "private_list" : "unmarked" };
  const copy = copyOf(state, document, "own");
  if (copy === null) return { is: "waiting" };
  if (copy.is === "cannot") return copy;
  if (copy.is !== "photo") return { is: "waiting" };
  return { is: "made", copy: copy.copy };
}

/** Why no area of a photo can be covered, as its file tells; `null` where one can be, and where it isn't known now. */
// canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
async function uncoverableNow(state: RenditionsState, ctx: CallContext, seen: Seen): Promise<CopyUnmade | null> {
  const { document, held, heldFrom } = seen;
  // Nothing is covered in one that was public by the record, and one out of use isn't read.
  if (heldFrom !== null || held.bytes === null || isPublic(state, document)) return null;
  const file = await wholeFile(state, ctx, document, held.bytes, PHOTO_BYTES);
  if (!file.ok) return null;
  return file.value === null ? "photo-too-large" : (whyNotCovered(file.value)?.code ?? null);
}

function shownPhoto(state: RenditionsState, ctx: CallContext, seen: Seen, uncoverable: CopyUnmade | null): PhotoShown {
  const marks = marksOn(state, seen.document);
  const { publicBy, lists, by: covering } = photoNow(state, seen.document);
  return {
    document: seen.held.document,
    checked: checkedAs(publicBy, lists, covering ?? []),
    publicBy: publicBy?.by === "member" ? { by: "member", where: publicBy.where } : publicBy,
    // canon:2x4bv8 — Why the evidence is shared and the thinking is not
    marks: marks.map(({ by, document: _, ...mark }) => ({ ...mark, mine: by === ctx.caller })),
    copy: standsAt(state, seen),
    uncoverable: isPublic(state, seen.document) ? null : uncoverable,
  };
}

function checkedAs(
  publicBy: PhotoSaid["publicBy"],
  lists: boolean | null,
  covering: readonly Marked[],
): PhotoShown["checked"] {
  if (publicBy !== null) return "public";
  if (lists === null) return "unchecked";
  if (lists) return "private_list";
  return covering.some(({ areas }) => areas.length > 0) ? "marked" : "nothing_to_obscure";
}

// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export async function photoMarks(
  state: RenditionsState,
  ctx: CallContext,
  { document }: { readonly document: string },
): Promise<Outcome<PhotoShown, DocumentUnknown | NotAPhoto>> {
  const seen = seenNow(state, ctx, document);
  const isNone = seen !== null && (await isNoPhoto(state, ctx, seen));
  const uncoverable = seen === null || isNone ? null : await uncoverableNow(state, ctx, seen);
  const still = seenNow(state, ctx, document);
  if (still === null) return refuse("document_unknown");
  if (isNone) return refuse("not_a_photo");
  const shown = shownPhoto(state, ctx, still, uncoverable);
  if (shown.copy.is === "waiting") await askForCopy(state, still.document);
  return accept(shown);
}

// ---- marking ----

const SHOWS: readonly AreaShows[] = ["person", "plate", "home_details", "staff"];
/** The largest photo that is covered. */
const PHOTO_BYTES = boundOf("image", "cover_bytes");
/** The size a photo is shown at to be measured: its own size is told with it. */
const MEASURED_EDGE = 64;

const isBox = (box: MarkedArea["box"]): boolean =>
  box.length === 4 && box.every(Number.isSafeInteger) && box[0] < box[2] && box[1] < box[3];

/** How wide and high a photo is as members see it, or `null` where no reader here measures it: a photo of a format
 *  that is not read, or a file too large. Its areas are then kept as they were given. */
async function sizeOf(
  state: RenditionsState,
  ctx: CallContext,
  { document, held }: Seen,
): Promise<Outcome<{ readonly width: number; readonly height: number } | null, FilesUnavailable>> {
  const file = await wholeFile(state, ctx, document, held.bytes ?? 0, PHOTO_BYTES);
  if (!file.ok) return refuse("files_unavailable");
  if (file.value === null) return accept(null);
  const read = await picturePixels(file.value, 0, { maxEdge: MEASURED_EDGE });
  if (!read.ok) return accept(null);
  const { width, height } = read.source;
  // An EXIF orientation from 5 on lays the picture on its side.
  return accept(read.orientation >= 5 ? { width: height, height: width } : { width, height });
}

type MarkGiven = {
  readonly document: string;
  readonly areas: readonly MarkedArea[];
  readonly lists: boolean | null;
  readonly publicAt: WhereToGet | null;
};
type MarkingRefused =
  | DocumentUnknown
  | DocumentNotInUse
  | NotAPhoto
  | PhotoWasPublic
  | ListsUnsaid
  | AddressMalformed
  | AreaMalformed
  | StaffReasonMissing
  | WordsMalformed
  | FilesUnavailable;

/** What is wrong with the areas of a mark by themselves, or `null`. */
// canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
function areasRefused(areas: readonly MarkedArea[]): AreaMalformed | StaffReasonMissing | WordsMalformed | null {
  if (!areas.every(({ box, shows }) => isBox(box) && SHOWS.includes(shows))) return "area_malformed";
  if (areas.some(({ shows, reason }) => shows === "staff" && (reason ?? "").trim() === ""))
    return "staff_reason_missing";
  return areas.every(({ reason }) => reason === null || said(reason)) ? null : "words_malformed";
}

// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export async function markPhoto(
  state: RenditionsState,
  ctx: CallContext,
  given: MarkGiven,
): Promise<Outcome<PhotoShown, MarkingRefused, { readonly facts?: readonly RefusalFact[] }>> {
  const { document, areas, publicAt } = given;
  const seen = seenNow(state, ctx, document);
  if (seen === null) return refuse("document_unknown");
  const isNone = await isNoPhoto(state, ctx, seen);
  /** Why the photo can't be marked now, asked after each wait. */
  const whyNot = () => {
    const usable = inUse(state, ctx, document);
    if (!usable.ok && usable.code === "document_unknown") return usable.code;
    if (isNone) return "not_a_photo";
    if (seen !== null && isPublic(state, seen.document)) return "photo_was_public";
    // A source never captured is no picture file.
    return usable.ok || usable.code === "nothing_captured" ? null : usable.code;
  };
  const before = whyNot();
  if (before !== null) return refuse(before);
  if (areas.length > MARK_AREAS_MAX)
    return refuse("area_malformed", {
      facts: [
        { name: "size", value: areas.length },
        { name: "bound", value: MARK_AREAS_MAX },
      ],
    });
  if (publicAt !== null && "address" in publicAt && !isWebAddress(publicAt.address)) return refuse("address_malformed");
  // Where a member's word stands that anybody can get it, an area more is for a docket.
  const now = photoNow(state, seen.document);
  if (publicAt === null && given.lists === null && now.lists === null && now.publicBy === null)
    return refuse("lists_unsaid");
  const refused = areasRefused(areas);
  if (refused !== null) return refuse(refused);
  const size = await sizeOf(state, ctx, seen);
  const after = whyNot();
  if (after !== null) return refuse(after);
  if (!size.ok) return size;
  const isOutside = ({ box }: MarkedArea): boolean =>
    size.value !== null && (box[2] <= 0 || box[3] <= 0 || box[0] >= size.value.width || box[1] >= size.value.height);
  if (areas.some(isOutside)) return refuse("area_malformed");
  state.write(ctx.caller, (tx) =>
    add(tx, MARK, {
      mark: state.drawn("mark"),
      document: seen.document,
      by_member: ctx.caller,
      at: state.instant(),
      ms: state.now(),
      areas: written(areas.map(({ box, shows, reason }) => ({ box, shows, reason }))),
      // Of a photo that anybody can get it isn't asked.
      lists: publicAt !== null || given.lists === null ? null : bit(given.lists),
      public_at: writtenOrNull(publicAt),
    }),
  );
  const marked = await afterMarks(state, ctx, seen.document);
  return marked === null ? refuse("document_unknown") : accept(marked);
}

/** Makes a photo's copy anew from the marks that stand, as far as it can be made now, and answers the photo as it stands
 *  then; `null` to a call that sees it no more. */
async function afterMarks(state: RenditionsState, ctx: CallContext, document: Id<string>): Promise<PhotoShown | null> {
  await makeCopy(state, ctx, document, true);
  const before = seenNow(state, ctx, document);
  const uncoverable = before === null ? null : await uncoverableNow(state, ctx, before);
  const seen = seenNow(state, ctx, document);
  return seen === null ? null : shownPhoto(state, ctx, seen, uncoverable);
}

/** Why a mark cannot be withdrawn by the call, or `null`. */
// canon:v61dms — A wrong mark on a photo is withdrawn with a reason by any member who can see the photo, and never erased
export function whyNotUnmarked(
  state: RenditionsState,
  ctx: CallContext,
  mark: string,
): MarkUnknown | MarkWithdrawn | DocumentNotInUse | null {
  const found = markNamed(state, mark);
  const seen = found === null ? null : seenNow(state, ctx, found.document);
  if (found === null || seen === null) return "mark_unknown";
  if (found.withdrawn !== null) return "mark_withdrawn";
  return seen.heldFrom === null ? null : "document_not_in_use";
}

export async function withdrawMark(
  state: RenditionsState,
  ctx: CallContext,
  { mark, reason }: { readonly mark: string; readonly reason: string },
): Promise<Outcome<PhotoShown, MarkUnknown | MarkWithdrawn | DocumentNotInUse | WordsMalformed>> {
  const refused = whyNotUnmarked(state, ctx, mark);
  if (refused !== null) return refuse(refused);
  const document = markNamed(state, mark)?.document;
  if (document === undefined) return refuse("mark_unknown");
  if (!said(reason)) return refuse("words_malformed");
  state.write(ctx.caller, (tx) =>
    add(tx, MARK_WITHDRAWN, {
      mark,
      document,
      by_member: ctx.caller,
      at: state.instant(),
      ms: state.now(),
      reason,
    }),
  );
  const marked = await afterMarks(state, ctx, document);
  return marked === null ? refuse("mark_unknown") : accept(marked);
}
