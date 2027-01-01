// How a document would travel in a published case now, and whether what a prepared case states of it still holds.

import type { DocumentUnknown, NothingCaptured } from "@civicsmith/intake-capture";
import { useOf } from "@civicsmith/intake-file-safety";
import { type ArchiveWaits, archiveEntries } from "@civicsmith/intake-gathering";
import type { Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { CONTENT_PAGE_MAX, materialHeld } from "@civicsmith/slice-content";
import type {
  CarriageStated,
  Carried,
  ContainerCarried,
  CoverUnmade,
  PhotoCopyStands,
  Renditions,
  ToCover,
} from "../contract.ts";
import { askForCopy, copyOf, makeDocketCopy } from "./copies.ts";
import { hasText } from "./covered-text.ts";
import { coverUnlessRegister, placesKey } from "./covering.ts";
import {
  archivesOf,
  captureOf,
  type FileIs,
  fileIs,
  isCalledOpenly as isNamedOpenly,
  isPublic,
  isRegisterPublic,
  isSupplied,
  isUsed,
  lookAt,
} from "./kinds.ts";
import { homeAreasOf, isMarkedSince, standsAt } from "./marks.ts";
import { accept, refuse } from "./outcome.ts";
import { RenditionsState, runIn } from "./state.ts";
import { ARCHIVE } from "./tables.ts";
import { json, written } from "./values.ts";
import { inUse, isObservationId, isObservationSeen, isRegisterFile, type Seen, seenNow } from "./viewer.ts";

// Whatever is asked for has two steps. What takes a wait is done first, for every document of the call: each file is
// looked at, each archive's files are read, and each covered copy is made (`prepare`). While one document is waited for
// another may come into use, or into sight, and is then prepared too. Once none is left, all is answered in that turn,
// from what the call may see and what stands by then (`carriedNow`).

/** What a case covers in a document: `null` where nobody looked through it for that case. */
type Covers = (document: Id<string>) => readonly ToCover[] | "private_list" | null;
/** What keeps an archive here, and whether that passes by itself. */
type Kept = Pick<Extract<ContainerCarried, { travels: false }>, "why" | "passes">;
/** Of what an archive holds, `null` where all of it is known, or else whether all that is not passes by itself. */
type Unknown = boolean | null;
/** The documents an archive's files are, at any depth, as far as they are known; what of them is not; and those that
 *  could not be looked into, being out of use or not seen, so that they may be once they are. */
type Inside = {
  readonly files: readonly Id<string>[];
  readonly unknown: Unknown;
  readonly closed: readonly Id<string>[];
};

/** A call, with what its waits found that no row keeps. */
class Asked {
  readonly state: RenditionsState;
  readonly ctx: CallContext;
  readonly covers: Covers | null;
  /** Whether it is asked for a public docket, and not for a case. */
  readonly onDocket: boolean;
  /** What each document's file is, `null` where that can't be read now. */
  readonly kinds = new Map<string, FileIs | null>();
  /** Those whose bytes the storage holds no more. */
  readonly lost = new Set<string>();
  /** What each archive holds, of those not all of whose files are known. */
  readonly insides = new Map<string, Inside>();
  /** Why a document has no covered copy, `null` where one is waited for. */
  readonly uncovered = new Map<string, CoverUnmade | null>();
  /** The photos whose copy the consumer was asked for, or, for a docket, was tried to be made. */
  readonly awaited = new Set<string>();

  constructor(state: RenditionsState, ctx: CallContext, covers: Covers | null, onDocket = false) {
    this.state = state;
    this.ctx = ctx;
    this.covers = covers;
    this.onDocket = onDocket;
  }
}

// ---- what passes by itself ----

/** Whether what keeps a document out of use passes: file safety says that whoever wants it may wait. A file it holds
 *  nothing of yet waits to be scanned. */
// canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
function isUseAwaited({ state, ctx }: Pick<Asked, "state" | "ctx">, document: Id<string>): boolean {
  const use = useOf(state.given.safety, ctx, document, null);
  if (!use.ok) return use.code === "file_unknown";
  return use.value.use === "released" || use.value.next.includes("wait");
}
/** Why an archive that waits is taken up again by itself. For any other cause it waits until somebody adds a worker, or
 *  brings the bytes again. */
const READ_AGAIN: readonly ArchiveWaits["why"][] = ["not_opened", "needs_memory", "stopped_here"];

// ---- the archive a document was cut from ----

const heldInside = (state: RenditionsState, archive: string): readonly Id<string>[] | null => {
  const row = state.row(sql`SELECT files FROM ${ARCHIVE} WHERE document = ${archive}`);
  return row === null ? null : json<readonly Id<string>[]>(row.files);
};

/** Reads what an archive holds, as the call is told it. Once every file in it is a document whose kind is known, and so
 *  every archive in it was opened too, what it holds no longer changes, and is kept for `carriageLapsed`, which has no
 *  call to ask with. A file in it that is out of use, or that the call cannot see, may be an archive that holds more. */
async function insideOf(asked: Asked, archive: Id<string>, above: readonly string[] = []): Promise<Inside> {
  const { state, ctx } = asked;
  const known = heldInside(state, archive);
  if (known !== null) return { files: known, unknown: null, closed: [] };
  if (above.includes(archive)) return { files: [], unknown: false, closed: [] };
  const files: Id<string>[] = [];
  const closed: Id<string>[] = [];
  let unknown = null as Unknown;
  const leave = (passes: boolean) => {
    unknown = unknown !== false && passes;
  };
  const pageAfter = (after: string | null) =>
    call(state.given.ops, ctx, archiveEntries, { document: archive, state: null, after, limit: 200 });
  for (let read = await pageAfter(null); ; ) {
    // No archive that is opened, or one refused whole.
    if (!read.ok || read.value.refused !== null)
      return { files, unknown: false, closed: inUse(state, ctx, archive).ok ? closed : [...closed, archive] };
    const { waits, entries } = read.value;
    if (waits !== null) leave(READ_AGAIN.includes(waits.why));
    const { items, next } = entries;
    for (const { state: stands } of items) {
      if (stands.entry === "no_file") continue;
      if ((stands.entry !== "filed" && stands.entry !== "already_held") || stands.document === null) {
        leave(stands.entry === "waiting");
        continue;
      }
      files.push(stands.document);
      const seen = seenNow(state, ctx, stands.document);
      const is = seen === null ? null : await kindOf(asked, seen);
      if (is === null) {
        const isOut = !inUse(state, ctx, stands.document).ok;
        // One in use whose bytes were not given just now is read when it is next asked for, unless they are lost.
        const isRead = isOut ? isUseAwaited(asked, stands.document) : !asked.lost.has(stands.document);
        leave(seen !== null && isRead);
        if (isOut) closed.push(stands.document);
      }
      if (is !== "archive") continue;
      const within = await insideOf(asked, stands.document, [...above, archive]);
      files.push(...within.files);
      closed.push(...within.closed);
      if (within.unknown !== null) leave(within.unknown);
    }
    if (next === null) break;
    read = await pageAfter(next);
  }
  if (!inUse(state, ctx, archive).ok) {
    leave(isUseAwaited(asked, archive));
    return { files, unknown, closed: [...closed, archive] };
  }
  if (unknown !== null) return { files, unknown, closed };
  state.write(null, (tx) =>
    runIn(tx, sql`INSERT OR REPLACE INTO ${ARCHIVE} (document, files) VALUES (${archive}, ${written(files)})`),
  );
  return { files, unknown, closed };
}

async function kindOf({ state, ctx, kinds, lost }: Asked, { document, held }: Seen): Promise<FileIs | null> {
  const { bytes, mediaType } = held;
  const { is, isLost } =
    bytes === null ? { is: null, isLost: false } : await lookAt(state, ctx, document, { bytes, mediaType });
  kinds.set(document, is);
  if (isLost) lost.add(document);
  return is;
}

/** All that keeps an archive here by what each file known in it is and whether it is in use, `isAwaited` saying of one
 *  out of use whether that passes; nothing where it may travel now. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function keptBy(
  state: RenditionsState,
  archive: Id<string>,
  files: readonly Id<string>[],
  isAwaited: (document: Id<string>) => boolean,
): readonly Kept[] {
  if (isSupplied(state, archive)) return [{ why: "not_fetched", passes: false }];
  const kept: Kept[] = [];
  const out = [archive, ...files].filter((one) => !isUsed(state, one));
  if (out.length > 0) kept.push({ why: "held", passes: out.every(isAwaited) });
  const kinds = files.map((file) => fileIs(state, file));
  if (kinds.includes("photo")) kept.push({ why: "holds_a_picture", passes: false });
  // What a file is is told once it comes into use, and tried again where its bytes were not given.
  if (kinds.includes(null)) kept.push({ why: "contents_unknown", passes: true });
  return kept;
}

/** The archive a document was cut from, and whether it travels with it; `null` where it was cut from none. Of several
 *  that stay, one that may yet travel is told first. */
function containerOf(asked: Asked, document: Id<string>): ContainerCarried | null {
  const { state, ctx } = asked;
  const kept: Kept[] = [];
  for (const archive of archivesOf(state, document)) {
    const refused = archiveRefused(asked, archive);
    const capture = refused === null ? (seenNow(state, ctx, archive)?.capture ?? null) : null;
    if (capture !== null) return { travels: true, capture };
    kept.push(refused ?? { why: "contents_unknown", passes: false });
  }
  const told = kept.find(({ passes }) => passes) ?? kept[0];
  return told === undefined ? null : { travels: false, ...told };
}

/** Why an archive may not travel now, `null` where it may. What stays is told before what passes, and that nobody looked
 *  through it, or a file of it, only once nothing else keeps it. */
function archiveRefused(asked: Asked, archive: Id<string>): Kept | null {
  const { state, ctx, covers, insides } = asked;
  if (isSupplied(state, archive)) return { why: "not_fetched", passes: false };
  const seen = seenNow(state, ctx, archive);
  if (seen === null) return { why: "contents_unknown", passes: false };
  if (seen.heldFrom !== null) return { why: "held", passes: isUseAwaited(asked, archive) };
  const known = heldInside(state, archive);
  const { files, unknown } =
    known === null ? (insides.get(archive) ?? { files: [], unknown: false }) : { files: known, unknown: null };
  const kept = [...keptBy(state, archive, files, (one) => isUseAwaited(asked, one))];
  if (unknown !== null) kept.push({ why: "contents_unknown", passes: unknown });
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  // An archive goes with the names and the folders of its files, and with its own comments, and so does each archive in it:
  // a look through one is asked for as through a file.
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  const covered = covers === null ? [] : [archive, ...files].map(covers);
  const isCovered = covered.some((cover) => cover !== null && cover.length > 0);
  if (isCovered) kept.push({ why: "holds_covered", passes: false });
  const told = kept.find(({ passes }) => !passes) ?? kept[0];
  if (told !== undefined) return told;
  return covered.includes(null) ? { why: "holds_unlooked_through", passes: false } : null;
}

// ---- how a document travels ----

/** Does what an answer of a document waits for, so that it can then be answered without waiting. */
async function prepare(asked: Asked, document: Id<string>): Promise<void> {
  const { state, ctx, covers } = asked;
  const usable = inUse(state, ctx, document);
  if (!usable.ok || isRegisterFile(state, document)) return;
  const is = await kindOf(asked, usable.value);
  if (is === "photo" && photoAt(asked, usable.value).is === "waiting") {
    asked.awaited.add(document);
    if (isDocketsOwn(asked, document)) return makeDocketCopy(state, ctx, usable.value);
    return askForCopy(state, document);
  }
  if (is === null || is === "photo") return;
  const cover = covers === null ? [] : covers(document);
  if (cover === null || cover === "private_list") return;
  if (cover.length > 0) return coverNow(asked, document, cover);
  if (isSupplied(state, document)) return;
  for (const archive of archivesAbout(asked, document, is)) await readInside(asked, archive);
}

/** The archives whose files an answer of a document turns on: those it was cut from, and itself where it is one and a
 *  case covers. */
const archivesAbout = ({ state, covers }: Asked, document: Id<string>, is: FileIs): readonly Id<string>[] => [
  ...(covers !== null && is === "archive" ? [document] : []),
  ...archivesOf(state, document),
];

/** What a document's file is, by its row, or else as this call found it; `undefined` where it did not look. */
const kindIn = ({ state, kinds }: Asked, document: Id<string>): FileIs | null | undefined =>
  fileIs(state, document) ?? kinds.get(document);

/** Whether an answer of a document waits for nothing more, as the call sees it now. */
function isPrepared(asked: Asked, document: Id<string>): boolean {
  const { state, ctx, covers, insides, uncovered } = asked;
  const usable = inUse(state, ctx, document);
  if (!usable.ok || isRegisterFile(state, document)) return true;
  const is = kindIn(asked, document);
  if (is === undefined) return false;
  if (is === "photo") return asked.awaited.has(document) || photoAt(asked, usable.value).is !== "waiting";
  if (is === null) return true;
  const cover = covers === null ? [] : covers(document);
  if (cover === null || cover === "private_list") return true;
  if (cover.length > 0)
    return uncovered.has(document) || copyOf(state, document, { covering: placesKey(state, document, cover) }) !== null;
  if (isSupplied(state, document)) return true;
  return archivesAbout(asked, document, is).every((archive) => {
    if (isSupplied(state, archive) || !inUse(state, ctx, archive).ok || heldInside(state, archive) !== null)
      return true;
    const inside = insides.get(archive);
    return inside !== undefined && !inside.closed.some((one) => inUse(state, ctx, one).ok);
  });
}

/** Does what the answers of some documents wait for, until none waits for more, and answers in that very turn. */
async function oncePrepared<T>(asked: Asked, documents: readonly Id<string>[], answer: () => T): Promise<T> {
  for (;;) {
    const left = documents.filter((document) => !isPrepared(asked, document));
    if (left.length === 0) return answer();
    for (const document of left) await prepare(asked, document);
  }
}

async function readInside(asked: Asked, archive: Id<string>): Promise<void> {
  const { state, ctx, insides } = asked;
  if (isSupplied(state, archive) || !inUse(state, ctx, archive).ok) return;
  insides.set(archive, await insideOf(asked, archive));
}

/** Makes a document's covered copy where none stands yet; one that can't be made now is waited for. */
async function coverNow({ state, ctx, uncovered }: Asked, document: Id<string>, cover: readonly ToCover[]) {
  const copy = await coverUnlessRegister(state, ctx, document, cover);
  if (copy !== null && !copy.ok) uncovered.set(document, copy.code === "cover_refused" ? (copy.why ?? null) : null);
}

/** How a document travels as all stands now, asked without waiting; `null` where nothing was captured, or its use is
 *  not known. */
function carriedNow(asked: Asked, seen: Seen): Carried | null {
  const { state, ctx, covers, uncovered } = asked;
  const { document, capture, heldFrom } = seen;
  if (capture === null) return null;
  if (heldFrom !== null) return { as: "held", heldFrom, passes: isUseAwaited(asked, document) };
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  const material = materialHeld(state.given.contents, document);
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  if (material?.is === "register_file")
    return covers === null || isRegisterPublic(state, document)
      ? { as: "register_extract", useLimit: material.useLimit }
      : { as: "private_list", is: "document" };
  const is = kindIn(asked, document) ?? null;
  if (is === "photo") return carriedPhoto(asked, seen);
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  if (is !== null && covers !== null) {
    const cover = covers(document);
    if (cover === null) return { as: "unchecked", is: "document" };
    if (cover === "private_list") return { as: "private_list", is: "document" };
    if (cover.length > 0) {
      const stands = copyOf(state, document, { covering: placesKey(state, document, cover) });
      const why = uncovered.get(document) ?? null;
      if (stands !== null) return { as: "covered_copy", copy: stands.copy };
      return why === null ? { as: "waiting", is: "covered" } : { as: "cannot", is: "covered", why };
    }
    if (is === "archive" && !isSupplied(state, document)) {
      const refused = archiveRefused(asked, document);
      if (refused !== null) return { as: "cannot", is: "archive", ...refused };
    }
  }
  if (is !== null && !isSupplied(state, document))
    return { as: "whole", is: "document", container: containerOf(asked, document) };
  const copy = copyOf(state, document, "own");
  if (copy?.is === "clean") return { as: "cleaned_copy", ...copy.copy };
  if (copy?.is === "cannot") return { as: "cannot", is: "member_document", why: copy.why };
  const use = useOf(state.given.safety, ctx, document, null);
  return use.ok && use.value.use === "released"
    ? { as: "waiting", is: "member_document", since: use.value.since }
    : null;
}

/** Whether a photo goes in another copy than a case carries: on a docket, one that a member called public, with an area
 *  marked as somebody's home details. */
const isDocketsOwn = ({ state, onDocket }: Asked, document: Id<string>): boolean =>
  onDocket && homeAreasOf(state, document) !== null;
/** Where the copy of a photo that is asked for stands now. */
function photoAt(asked: Asked, seen: Seen): PhotoCopyStands {
  const stands = standsAt(asked.state, seen);
  if (stands.is === "held" || !isDocketsOwn(asked, seen.document)) return stands;
  const copy = copyOf(asked.state, seen.document, "docket");
  if (copy === null) return { is: "waiting" };
  return copy.is === "cannot" ? copy : { is: "made", copy: copy.copy };
}
function carriedPhoto(asked: Asked, seen: Seen): Carried {
  const stands = photoAt(asked, seen);
  switch (stands.is) {
    case "held":
      return { as: "held", heldFrom: stands.heldFrom, passes: isUseAwaited(asked, seen.document) };
    case "unmarked":
      return { as: "unchecked", is: "photo" };
    case "private_list":
      return { as: "private_list", is: "photo" };
    case "made":
      return { as: "photo_copy", copy: stands.copy };
    case "cannot":
      return { as: "cannot", is: "photo", why: stands.why };
    case "waiting":
      return { as: "waiting", is: "photo" };
  }
}

// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
export async function howItTravels(
  state: RenditionsState,
  ctx: CallContext,
  { document }: { readonly document: string },
): Promise<Outcome<Carried, DocumentUnknown | NothingCaptured>> {
  if (isObservationId(document))
    return isObservationSeen(state, ctx, document)
      ? accept({ as: "whole", is: "observation" })
      : refuse("document_unknown");
  const asked = new Asked(state, ctx, null);
  return oncePrepared(asked, [document as Id<string>], () => {
    const seen = seenNow(state, ctx, document);
    if (seen === null) return refuse("document_unknown");
    const carried = carriedNow(asked, seen);
    return carried === null ? refuse("nothing_captured") : accept(carried);
  });
}

export async function carry(
  renditions: Renditions,
  ctx: CallContext,
  documents: readonly Id<string>[],
  covers: Covers,
  on?: "docket",
): Promise<readonly (Carried | null)[]> {
  if (documents.length > CONTENT_PAGE_MAX)
    throw new TypeError(`renditions: ${documents.length} documents were asked for at once, over ${CONTENT_PAGE_MAX}`);
  const state = RenditionsState.of(renditions);
  const asked = new Asked(state, ctx, covers, on === "docket");
  return oncePrepared(asked, documents, () =>
    documents.map((document) => {
      if (isObservationId(document))
        return isObservationSeen(state, ctx, document) ? { as: "whole", is: "observation" } : null;
      const seen = seenNow(state, ctx, document);
      return seen === null ? null : carriedNow(asked, seen);
    }),
  );
}

export function wasPublic(renditions: Renditions, document: Id<string>, by?: "record"): boolean {
  const state = RenditionsState.of(renditions);
  return isRegisterFile(state, document)
    ? isRegisterPublic(state, document, by === undefined)
    : isPublic(state, document);
}

export const isCalledOpenly = (renditions: Renditions, document: Id<string>, called: string): boolean =>
  isNamedOpenly(RenditionsState.of(renditions), document, called);

// ---- what a prepared case states ----

/** Whether what a prepared case states of one document holds no more. Whatever cannot be told is taken for that. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
function isLapsed(state: RenditionsState, { document, copy, container }: CarriageStated, since: number): boolean {
  if (isObservationId(document))
    return copy !== null || container !== null || materialHeld(state.given.contents, document) === null;
  if (!isUsed(state, document)) return true;
  if (isRegisterFile(state, document)) return copy !== null || container !== null;
  const is = fileIs(state, document);
  if (is === null) return true;
  // Of a photo that was public the marks cover nothing.
  if (is === "photo" && !isPublic(state, document) && isMarkedSince(state, document, since)) return true;
  if (copy !== null) {
    const stands = copyOf(state, document, { digest: copy });
    // A covered copy from before its text was read from its file may hold what is covered: another is made in its place.
    return container !== null || stands === null || (stands.is === "covered" && !hasText(state, document, copy));
  }
  if (is === "photo" || isSupplied(state, document)) return true;
  return container !== null && !mayTravel(state, document, container);
}

/** Whether an archive stated by its digest may still travel with a file cut from it. */
const mayTravel = (state: RenditionsState, document: Id<string>, container: Sha256Hex): boolean =>
  archivesOf(state, document).some((archive) => {
    const files = captureOf(state, archive) === container ? heldInside(state, archive) : null;
    return files !== null && keptBy(state, archive, files, () => false).length === 0;
  });

// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export function carriageLapsed(
  renditions: Renditions,
  stated: readonly CarriageStated[],
  since: Instant,
): readonly Id<string>[] {
  const state = RenditionsState.of(renditions);
  return stated.filter((one) => isLapsed(state, one, Date.parse(since))).map(({ document }) => document);
}
