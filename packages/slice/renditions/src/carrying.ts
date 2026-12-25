// How a document would travel in a published case now, and whether what a prepared case states of it still holds.

import { type DocumentUnknown, type NothingCaptured } from "@civicsmith/intake-capture";
import { useReader } from "@civicsmith/intake-file-safety";
import { archiveEntries } from "@civicsmith/intake-gathering";
import type { Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { CarriageStated, Carried, ContainerCarried, Contents, ToCover } from "../contract.ts";
import { copyOf, isCoveredCopy } from "./copies.ts";
import { coverDocument } from "./covering.ts";
import { archivesOf, fileIs, isSupplied, lookAt } from "./kinds.ts";
import { isMarkedSince, standsAt } from "./marks.ts";
import { accept, refuse } from "./outcome.ts";
import { few } from "./reads.ts";
import { ContentState, runIn } from "./state.ts";
import { ARCHIVE, COPY } from "./tables.ts";
import { json, textOrNull, written } from "./values.ts";
import { type Holder, isObservationId, observedRow, Viewer } from "./viewer.ts";

type DocumentHolder = Extract<Holder, { is: "document" }>;

// ---- the archive a document was cut from ----

/** What a case covers in a document: `null` where nobody looked through it for that case. */
type Covers = (document: Id<string>) => readonly ToCover[] | null;
type WhyNot = Extract<ContainerCarried, { travels: false }>["why"];
/** The documents an archive's files are, at any depth, as far as they are known, and whether they are all known. */
type Inside = { readonly files: readonly Id<string>[]; readonly isAll: boolean };

const heldInside = (state: ContentState, archive: string): readonly Id<string>[] | null => {
  const row = state.row(sql`SELECT files FROM ${ARCHIVE} WHERE document = ${archive}`);
  return row === null ? null : json<readonly Id<string>[]>(row.files);
};

/** Reads what an archive holds, as the call is told it. Once every file in it is a document whose kind is known, and so
 *  every archive in it was opened too, what it holds no longer changes, and is kept for `carriageLapsed`, which has no
 *  call to ask with. A file in it that is out of use, or that the call cannot see, may be an archive that holds more. */
async function insideOf(viewer: Viewer, archive: Id<string>, above: readonly string[] = []): Promise<Inside> {
  const { state, ctx } = viewer;
  const known = heldInside(state, archive);
  if (known !== null) return { files: known, isAll: true };
  if (above.includes(archive)) return { files: [], isAll: false };
  const files: Id<string>[] = [];
  let isAll = true;
  const pageAfter = (after: string | null) =>
    call(state.given.ops, ctx, archiveEntries, { document: archive, state: null, after, limit: 200 });
  for (let read = await pageAfter(null); ; ) {
    if (!read.ok || read.value.refused !== null || read.value.waits !== null) return { files, isAll: false };
    const { items, next } = read.value.entries;
    for (const { state: stands } of items) {
      if (stands.entry === "no_file") continue;
      if ((stands.entry !== "filed" && stands.entry !== "already_held") || stands.document === null) {
        isAll = false;
        continue;
      }
      files.push(stands.document);
      const holder = viewer.document(stands.document);
      const is = holder === null ? null : await isA(viewer, holder);
      if (is === null) isAll = false;
      if (is !== "archive") continue;
      const within = await insideOf(viewer, stands.document, [...above, archive]);
      files.push(...within.files);
      isAll &&= within.isAll;
    }
    if (next === null) break;
    read = await pageAfter(next);
  }
  if (!isAll) return { files, isAll };
  state.write(null, (tx) =>
    runIn(tx, sql`INSERT OR REPLACE INTO ${ARCHIVE} (document, files) VALUES (${archive}, ${written(files)})`),
  );
  return { files, isAll };
}

const isA = ({ state, ctx }: Viewer, { document, held }: DocumentHolder) =>
  held.bytes === null
    ? Promise.resolve(null)
    : lookAt(state, ctx, document, { bytes: held.bytes, mediaType: held.mediaType });

/** Whether an archive whose files are known may travel now, by what each file is and whether it is in use. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function filesRefused(state: ContentState, archive: Id<string>, files: readonly Id<string>[]): WhyNot | null {
  if (isSupplied(state, archive)) return "not_fetched";
  if (![archive, ...files].every((one) => isUsed(state, one))) return "held";
  const kinds = files.map((file) => fileIs(state, file));
  if (kinds.includes("photo")) return "holds_a_picture";
  return kinds.includes(null) ? "contents_unknown" : null;
}

/** Whether a document's own file is in use, whoever asks. */
function isUsed(state: ContentState, document: Id<string>): boolean {
  const capture = captureOf(state, document);
  return capture !== null && useReader(state.given.safety)(document, [capture]).use === "released";
}

const captureOf = (state: ContentState, document: string): Sha256Hex | null =>
  textOrNull<Sha256Hex>(state.row(sql`SELECT capture FROM ${COPY} WHERE document = ${document}`)?.capture);

/** The archive a document was cut from, and whether it travels with it; `null` where it was cut from none. */
async function containerOf(
  viewer: Viewer,
  document: Id<string>,
  covers: Covers | null,
): Promise<ContainerCarried | null> {
  const { state } = viewer;
  let refused: WhyNot | null = null;
  for (const archive of archivesOf(state, document)) {
    const why = await archiveRefused(viewer, archive, covers);
    const capture = why === null ? (viewer.document(archive)?.capture ?? null) : null;
    if (capture !== null) return { travels: true, capture };
    refused ??= why ?? "contents_unknown";
  }
  return refused === null ? null : { travels: false, why: refused };
}

async function archiveRefused(viewer: Viewer, archive: Id<string>, covers: Covers | null): Promise<WhyNot | null> {
  const { state } = viewer;
  if (isSupplied(state, archive)) return "not_fetched";
  const holder = viewer.document(archive);
  if (holder === null) return "contents_unknown";
  if (holder.heldFrom !== null) return "held";
  const { files, isAll } = await insideOf(viewer, archive);
  const why = filesRefused(state, archive, files);
  if (why !== null || !isAll) return why ?? "contents_unknown";
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
  const covered = covers === null ? [] : files.filter((file) => fileIs(state, file) !== "archive").map(covers);
  if (covered.includes(null)) return "holds_unlooked_through";
  return covered.some((cover) => cover !== null && cover.length > 0) ? "holds_covered" : null;
}

// ---- how a document travels ----

async function carriedOf(viewer: Viewer, holder: Holder, covers: Covers | null = null): Promise<Carried | null> {
  if (holder.is === "observation") return { as: "whole", is: "observation" };
  const { state } = viewer;
  const { document, capture, heldFrom, useLimit } = holder;
  if (capture === null) return null;
  if (heldFrom !== null) return { as: "held", heldFrom };
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  if (state.slots.rows?.holds(document)) return { as: "register_extract", useLimit };
  const is = await isA(viewer, holder);
  if (is === "photo") return carriedPhoto(state, holder);
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
  if (is !== null && covers !== null) {
    const cover = covers(document);
    if (cover === null) return { as: "unchecked", is: "document" };
    if (cover.length > 0) return coveredAs(viewer, document, cover);
    if (is === "archive" && !isSupplied(state, document)) {
      const why = await archiveRefused(viewer, document, covers);
      if (why !== null) return { as: "cannot", is: "archive", why };
    }
  }
  if (is !== null && !isSupplied(state, document))
    return { as: "whole", is: "document", container: await containerOf(viewer, document, covers) };
  const copy = copyOf(state, document);
  if (copy?.is === "clean") return { as: "cleaned_copy", ...copy.copy };
  if (copy?.is === "cannot") return { as: "cannot", is: "member_document", why: copy.why };
  const use = viewer.use(document);
  return use?.use === "released" ? { as: "waiting", is: "member_document", since: use.since } : null;
}

/** As its covered copy, made now where it is not yet; one that can't be made now is waited for. */
async function coveredAs({ state, ctx }: Viewer, document: Id<string>, cover: readonly ToCover[]): Promise<Carried> {
  const handle: object = state;
  const copy = await coverDocument(handle as Contents, ctx, document, cover);
  if (copy.ok) return { as: "covered_copy", copy: copy.value };
  return copy.code === "cover_refused" && copy.why !== undefined
    ? { as: "cannot", is: "covered", why: copy.why }
    : { as: "waiting", is: "covered" };
}

function carriedPhoto(state: ContentState, holder: DocumentHolder): Carried {
  const stands = standsAt(state, holder);
  switch (stands.is) {
    case "held":
      return { as: "held", heldFrom: stands.heldFrom };
    case "unmarked":
      return { as: "unchecked", is: "photo" };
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
  state: ContentState,
  ctx: CallContext,
  { document }: { readonly document: string },
): Promise<Outcome<Carried, DocumentUnknown | NothingCaptured>> {
  state.copies();
  const viewer = new Viewer(state, ctx);
  const holder = viewer.holder(document);
  if (holder === null) return refuse("document_unknown");
  const carried = await carriedOf(viewer, holder);
  return carried === null ? refuse("nothing_captured") : accept(carried);
}

export async function carry(
  contents: Contents,
  ctx: CallContext,
  documents: readonly Id<string>[],
  covers: Covers,
): Promise<readonly (Carried | null)[]> {
  const state = ContentState.of(contents);
  state.copies();
  const viewer = new Viewer(state, ctx);
  const carried: (Carried | null)[] = [];
  for (const document of few(documents, "documents")) {
    const holder = viewer.holder(document);
    carried.push(holder === null ? null : await carriedOf(viewer, holder, covers));
  }
  return carried;
}

// ---- what a prepared case states ----

/** Whether what a prepared case states of one document holds no more. Whatever cannot be told is taken for that. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
function isLapsed(state: ContentState, { document, copy, container }: CarriageStated, since: number): boolean {
  if (isObservationId(document)) return copy !== null || container !== null || observedRow(state, document) === null;
  if (!isUsed(state, document)) return true;
  if (state.slots.rows?.holds(document)) return copy !== null || container !== null;
  const is = fileIs(state, document);
  if (is === null) return true;
  if (is === "photo" && isMarkedSince(state, document, since)) return true;
  // A covered copy is of a file that never changes and of the places it was made of.
  if (copy !== null && isCoveredCopy(state, document, copy)) return container !== null;
  if (is !== "photo" && !isSupplied(state, document))
    return copy !== null || (container !== null && !mayTravel(state, document, container));
  const stands = copyOf(state, document);
  const digest = stands?.is === "photo" ? stands.copy.digest : stands?.is === "clean" ? stands.copy.copy : null;
  return copy === null || copy !== digest || container !== null;
}

/** Whether an archive stated by its digest may still travel with a file cut from it. */
const mayTravel = (state: ContentState, document: Id<string>, container: Sha256Hex): boolean =>
  archivesOf(state, document).some((archive) => {
    const files = captureOf(state, archive) === container ? heldInside(state, archive) : null;
    return files !== null && filesRefused(state, archive, files) === null;
  });

// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export function carriageLapsed(
  contents: Contents,
  stated: readonly CarriageStated[],
  since: Instant,
): readonly Id<string>[] {
  const state = ContentState.of(contents);
  state.copies();
  return stated.filter((one) => isLapsed(state, one, Date.parse(since))).map(({ document }) => document);
}
