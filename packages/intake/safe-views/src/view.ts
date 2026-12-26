// The safe view of a file, whether a document's or one that waits in the inbox: what it shows, asking for one to be
// made, making it, and handing it over. The contract's head has the table of what a view goes through, which is followed
// here state by state.
import type { NotRenderableCause, SafeViewRefused, SafeViewRoute } from "@civicsmith/fleet-file-scanner";
import type { RangeSource, TextKind } from "@civicsmith/found-formats-container";
import {
  type DerivedOpened,
  type DocumentUnknown,
  type FileAsked,
  type FileUnknown,
  type FileUse,
  fileToView,
  judgeBytes,
  type NotMade,
  viewMade,
} from "@civicsmith/intake-file-safety";
import type { ArgumentsMalformed, NotASession } from "@civicsmith/kernel-authority";
import { type Id, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type FilesUnavailable, type Row, sql } from "@civicsmith/kernel-store";
import type {
  DrawingFailed,
  ItemUnknown,
  NothingWaits,
  NoView,
  SafeView,
  ViewShown,
  WaitingView,
} from "../contract.ts";
import { type Claimed, claimDue, ifMine } from "./claims.ts";
import { derivedPieces, letGo, type Making, putStream, putWhole } from "./derived.ts";
import { cellsOf, type From, isItself, redrawn, type Shows, showsOf, textOf } from "./kinds.ts";
import { accept, refuse } from "./outcome.ts";
import { digestOf, ownSession, runIn, type ViewsState } from "./state.ts";
import { VIEW } from "./tables.ts";
import {
  ANSWER_MS,
  at,
  JUDGED_AGAIN_MS,
  json,
  jsonOrNull,
  numberOrNull,
  retryAfter,
  TRIES_MOST,
  textOrNull,
  written,
} from "./values.ts";

/** What a view is of: a file of a document, or the file that waits with an inbox item. Each has its own view, so that
 *  none tells by being there that the same bytes came before. */
// canon:m3nb22 — A count is a disclosure
type Subject = {
  readonly subject: string;
  readonly document: Id<string> | null;
  readonly item: Id<string> | null;
  readonly file: Sha256Hex;
  readonly bytes: number;
  readonly mediaType: string | null;
  /** Whether a document's file is in use; `null` for one that waits in the inbox, which nobody has judged. */
  readonly use: FileUse | null;
};

/** A document's file as it stands now, for a call that may see it. */
function fileSubject(
  state: ViewsState,
  ctx: CallContext,
  asked: FileAsked,
): Outcome<Subject & { readonly document: Id<string>; readonly use: FileUse }, DocumentUnknown | FileUnknown> {
  const found = fileToView(state.given.safety, ctx, asked);
  if (!found.ok) return found;
  const { document, file } = found.value;
  return accept({ ...found.value, subject: `document ${document} ${file}`, item: null });
}

/** The file that waits with an item now, for a call that may see it. */
function waitingSubject(
  state: ViewsState,
  ctx: CallContext,
  item: string,
): Outcome<Subject, ItemUnknown | NothingWaits> {
  const waits = state.slots.waiting?.(ctx, item as Id<string>) ?? refuse("item_unknown");
  if (!waits.ok) return waits;
  const { capture, bytes, mediaType } = waits.value;
  return accept({
    subject: `item ${item}`,
    document: null,
    item: item as Id<string>,
    file: capture,
    bytes,
    mediaType,
    use: null,
  });
}

/** Whether file safety holds the file because its bytes are others: no view of it is made meanwhile. */
const isAltered = (use: FileUse | null): boolean => use?.use === "held" && use.why === "file_altered";

/** A file's source, and whether what is held in its place was found to be shorter, and so to be other bytes. */
type Source = RangeSource & { readonly isShort: () => boolean };

/** A file as it is, by ranges, whether or not it may be used. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
function sourceOf(state: ViewsState, { file, bytes }: OfBytes): Source {
  let isShort = false;
  return {
    size: bytes,
    isShort: () => isShort,
    read: async (offset, length) => {
      if (length === 0) return new Uint8Array();
      const got = await state.given.files.read(file, offset, length);
      if (!got.ok && got.code !== "range_malformed")
        throw new Error(`safe views: the file could not be read (${got.code})`);
      const read = got.ok ? got.value : new Uint8Array();
      isShort ||= read.length < Math.min(length, bytes - offset);
      return read;
    },
  };
}

const viewRow = (state: ViewsState, { subject, file }: Subject): Row | null =>
  state.row(sql`SELECT * FROM ${VIEW} WHERE subject = ${subject} AND file = ${file}`);

const NONE = (why: Exclude<NoView, "not_drawable" | "not_drawn">): ViewShown => ({ view: "none", why });

/** How a view that has to be made stands. A document's file whose bytes were others, and are its own again, is as one
 *  nobody asked for; whoever asks this has asked first whether the file is still held for that. */
function standing(row: Row | null): ViewShown {
  if (row === null) return { view: "not_begun" };
  const failed = textOrNull<DrawingFailed>(row.failed);
  switch (row.state) {
    case "made":
      return json<ViewShown>(row.shown);
    case "doubted":
      return NONE("file_altered");
    case "none": {
      const why = String(row.why) as NoView;
      if (why === "file_altered" && row.document !== null) return { view: "not_begun" };
      if (why === "not_drawable") return { view: "none", why, cause: String(row.cause) as NotRenderableCause };
      if (why === "not_drawn") return { view: "none", why, cause: failed ?? "worker-unreachable" };
      return NONE(why);
    }
    default:
      return { view: "waiting", failed };
  }
}

/** What is shown of a file whose bytes are others: only a view made while they were its own. */
// canon:2ssvay — A held file still has its safe view
function whileAltered(state: ViewsState, of: Subject): ViewShown {
  const made = viewRow(state, of);
  return made?.state === "made" ? standing(made) : NONE("file_altered");
}

type Read = Extract<Shows, { readonly by: "cells" | "text" | "none" }>;
const isRead = (shows: Shows): shows is Read => shows.by !== "pages" && shows.by !== "picture";

/** What a view that needs no making shows, read from the file as it is asked for. */
// canon:mmht2j — Safe view
async function readNow(
  state: ViewsState,
  of: Subject,
  shows: Read,
  from: From,
): Promise<Outcome<ViewShown, FilesUnavailable | ArgumentsMalformed>> {
  const source = sourceOf(state, of);
  const text = async (kind: TextKind, otherwise: ViewShown): Promise<ViewShown> => {
    const read = await textOf(source, of.file, kind);
    return read === "file_altered" ? NONE(read) : (read ?? otherwise);
  };
  try {
    switch (shows.by) {
      case "none": {
        // A view is made of the file's own bytes alone, so one that was made says that its kind has one.
        const isOwn = viewRow(state, of)?.state !== "made" && (await isItself(source, of.file));
        return accept(NONE(isOwn ? shows.why : "file_altered"));
      }
      case "text":
        return accept(await text(shows.kind, NONE("kind_not_shown")));
      case "cells": {
        const cells = await cellsOf(source, of.file, shows.workbook, from);
        if (cells === "sheet_absent") return refuse("arguments_malformed");
        // A table too large to lay out as one still shows its characters.
        if (cells === "too_large" && !shows.workbook) return accept(await text("text", NONE("too_large")));
        if (typeof cells === "string") return accept(NONE(cells));
        return accept(cells ?? NONE("kind_not_shown"));
      }
    }
  } catch {
    return refuse("files_unavailable");
  }
}

/** What a view shows, begun first where `begins` and it has to be made. The file is asked for again after each wait: it
 *  may have been expunged, pulled, taken from the caller's sight, or found to be of other bytes meanwhile. */
async function view<S extends Subject, C extends string>(
  state: ViewsState,
  ctx: CallContext,
  ask: () => Outcome<S, C>,
  from: From,
  begins: boolean,
): Promise<Outcome<{ readonly of: S; readonly shown: ViewShown }, C | FilesUnavailable | ArgumentsMalformed>> {
  const altered = (of: S) => accept({ of, shown: whileAltered(state, of) });
  const first = ask();
  if (!first.ok) return first;
  if (isAltered(first.value.use)) return altered(first.value);
  const source = sourceOf(state, first.value);
  const shows = await showsOf(source, first.value.mediaType);
  const second = ask();
  if (!second.ok) return second;
  const of = second.value;
  if (isAltered(of.use)) return altered(of);
  if (!shows.ok && !source.isShort()) return refuse("files_unavailable");
  const read = shows.ok ? shows.value : null;
  if (read !== null && !isRead(read)) {
    if (begins) begin(state, of);
    return accept({ of, shown: standing(viewRow(state, of)) });
  }
  const began = state.now();
  const shown = read === null ? accept(NONE("file_altered")) : await readNow(state, of, read, from);
  const third = ask();
  if (!third.ok) return third;
  if (isAltered(third.value.use)) return altered(third.value);
  if (!shown.ok) return shown;
  const isDoubted = shown.value.view === "none" && shown.value.why === "file_altered";
  if (!isDoubted) return accept({ of: third.value, shown: shown.value });
  if (of.document === null) return altered(third.value);
  // Whether the bytes stored are the file's is not said here: the package that alone withdraws a file reads it.
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  const judged = await judgeBytes(state.given.safety, ctx, of.document, of.file, at(began));
  const last = ask();
  if (!last.ok) return last;
  if (!judged.ok || judged.value === "captured") return refuse("files_unavailable");
  return altered(last.value);
}

/** Asks for a view that nobody asked for yet, or whose making was given up. It keeps nothing of who asked, or when. */
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
function begin(state: ViewsState, of: Subject): void {
  const row = viewRow(state, of);
  const again = row?.state === "none" && ["not_drawn", "scanner_absent", "file_altered"].includes(String(row.why));
  if (row !== null && !again) return;
  state.write((tx) => {
    runIn(tx, sql`DELETE FROM ${VIEW} WHERE subject = ${of.subject}`);
    runIn(
      tx,
      sql`INSERT INTO ${VIEW} (subject, document, item, file, bytes, media_type, state, due) VALUES (${of.subject}, ${of.document}, ${of.item}, ${of.file}, ${of.bytes}, ${of.mediaType}, 'asked', ${state.now()})`,
    );
  });
}

export async function safeView(
  state: ViewsState,
  ctx: CallContext,
  asked: FileAsked,
  from: From,
  begins: boolean,
): Promise<Outcome<SafeView, DocumentUnknown | FileUnknown | FilesUnavailable | ArgumentsMalformed>> {
  const seen = await view(state, ctx, () => fileSubject(state, ctx, asked), from, begins);
  if (!seen.ok) return seen;
  const { of, shown } = seen.value;
  // canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
  return accept({ of: of.file, use: of.use, ...shown });
}

export async function waitingView(
  state: ViewsState,
  ctx: CallContext,
  item: string,
  from: From,
  begins: boolean,
): Promise<Outcome<WaitingView, ItemUnknown | NothingWaits | FilesUnavailable | ArgumentsMalformed>> {
  const seen = await view(state, ctx, () => waitingSubject(state, ctx, item), from, begins);
  return seen.ok ? accept({ item: item as Id<string>, of: seen.value.of.file, ...seen.value.shown }) : seen;
}

// ---- making one ----

export const viewsDue = (state: ViewsState): number | null =>
  numberOrNull(state.row(sql`SELECT min(due) AS due FROM ${VIEW} WHERE due IS NOT NULL`)?.due);

type OfBytes = Pick<Subject, "file" | "bytes" | "mediaType">;

/** What making a view came to. */
type Made =
  | { readonly made: ViewShown; readonly digest: Sha256Hex; readonly size: number }
  | { readonly none: Exclude<NoView, "not_drawn">; readonly cause?: NotRenderableCause }
  | { readonly failed: DrawingFailed; readonly again: boolean; readonly digest?: Sha256Hex };

export async function makeViews(state: ViewsState, ctx: CallContext, until: number): Promise<boolean> {
  let did = false;
  while (state.now() < until) {
    const claimed = claimDue(state);
    if (claimed === null) break;
    did = true;
    await state.within(claimed.name, ANSWER_MS, () => workOn(state, ctx, claimed));
  }
  return did;
}

/** The file whose view was claimed, as it stands now; `file_altered` while it is held for that; or `null` where the view
 *  was forgotten, another run has it, or the document is held no more. */
function stillOf(state: ViewsState, ctx: CallContext, { row, mark }: Claimed): OfBytes | "file_altered" | null {
  const mine = state.row(sql`SELECT 1 AS mine FROM ${VIEW} WHERE view_no = ${Number(row.view_no)} AND claim = ${mark}`);
  if (mine === null) return null;
  const file = digestOf(row.file);
  const document = textOrNull(row.document);
  if (document === null) return { file, bytes: Number(row.bytes), mediaType: textOrNull(row.media_type) };
  const found = fileToView(state.given.safety, ctx, { document, file });
  if (!found.ok) return null;
  return isAltered(found.value.use) ? "file_altered" : found.value;
}

async function workOn(state: ViewsState, ctx: CallContext, claimed: Claimed): Promise<void> {
  if (claimed.row.state === "doubted") return settle(state, ctx, claimed, Number(claimed.row.doubted_from));
  const began = state.now();
  const came = await make(state, ctx, claimed);
  const isDoubted = came !== null && "none" in came && came.none === "file_altered" && claimed.row.document !== null;
  if (!isDoubted || typeof stillOf(state, ctx, claimed) !== "object") return end(state, ctx, claimed, came);
  // When the reading began is kept before file safety is asked, so that a run cut short is gone on with.
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  ifMine(state, claimed, (tx, no) =>
    runIn(tx, sql`UPDATE ${VIEW} SET state = 'doubted', digest = NULL, doubted_from = ${began} WHERE view_no = ${no}`),
  );
  await settle(state, ctx, claimed, began);
}

/** Has file safety say whether bytes that were not the file's are still held, and takes up what it answers. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
async function settle(state: ViewsState, ctx: CallContext, claimed: Claimed, began: number): Promise<void> {
  const document = String(claimed.row.document) as Id<string>;
  const judged = await judgeBytes(state.given.safety, ctx, document, digestOf(claimed.row.file), at(began));
  if (!judged.ok) {
    if (judged.code === "files_unavailable")
      return end(state, ctx, claimed, { failed: "store-unavailable", again: true });
    if (judged.code === "file_absent") return end(state, ctx, claimed, { failed: "file-not-found", again: true });
    return end(state, ctx, claimed, null);
  }
  if (judged.value === "altered") return end(state, ctx, claimed, { none: "file_altered" });
  ifMine(state, claimed, (tx, no) =>
    runIn(
      tx,
      judged.value === "captured"
        ? sql`DELETE FROM ${VIEW} WHERE view_no = ${no}`
        : sql`UPDATE ${VIEW} SET claim = NULL, due = ${state.now() + JUDGED_AGAIN_MS} WHERE view_no = ${no}`,
    ),
  );
}

/** Makes a view, answering what that came to, or `null` where there is no such file any more. */
async function make(state: ViewsState, ctx: CallContext, claimed: Claimed): Promise<Made | null> {
  const first = stillOf(state, ctx, claimed);
  if (first === null) return null;
  if (first === "file_altered") return { none: first };
  const source = sourceOf(state, first);
  const shows = await showsOf(source, first.mediaType);
  const of = stillOf(state, ctx, claimed);
  if (of === null) return null;
  if (of === "file_altered") return { none: of };
  if (!shows.ok) return source.isShort() ? { none: "file_altered" } : { failed: "file-unreadable", again: true };
  // The same bytes are always of one kind: where nothing is to be drawn any more, others were read.
  if (isRead(shows.value)) return { none: "file_altered" };
  const making: Making = { claimed, isStill: () => typeof stillOf(state, ctx, claimed) === "object" };
  return shows.value.by === "pages" ? drawPages(state, making, of, shows.value.route) : drawPicture(state, making, of);
}

/** Ends the making of a claimed view, writing what it came to. One of a document held no more goes, one of a file held
 *  as altered is not kept, and one forgotten or taken up by another run is that one's. What was put for one that isn't
 *  kept goes at the next run. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function end(state: ViewsState, ctx: CallContext, claimed: Claimed, came: Made | null): void {
  const still = stillOf(state, ctx, claimed);
  const { row } = claimed;
  const put = came !== null && "digest" in came ? came.digest : undefined;
  const isMine = ifMine(state, claimed, (tx, no) => {
    const named = textOrNull<Sha256Hex>(runIn(tx, sql`SELECT digest FROM ${VIEW} WHERE view_no = ${no}`)[0]?.digest);
    if (came !== null && "made" in came && typeof still === "object" && still !== null && named === came.digest) {
      runIn(
        tx,
        sql`UPDATE ${VIEW} SET state = 'made', due = NULL, claim = NULL, failed = NULL, shown = ${written(came.made)}, size = ${came.size} WHERE view_no = ${no}`,
      );
      return viewMade(state.given.safety, tx);
    }
    if (named !== null) letGo(state, tx, named);
    const none = (why: NoView, cause: NotRenderableCause | null, failed: DrawingFailed | null) =>
      runIn(
        tx,
        sql`UPDATE ${VIEW} SET state = 'none', due = NULL, claim = NULL, digest = NULL, doubted_from = NULL, failed = ${failed}, why = ${why}, cause = ${cause} WHERE view_no = ${no}`,
      );
    if (still === null) return runIn(tx, sql`DELETE FROM ${VIEW} WHERE view_no = ${no}`);
    if (still === "file_altered") return none(still, null, null);
    // Its file was removed as it was put, or was held no more for a moment: it is made again.
    if (came === null || "made" in came)
      return runIn(
        tx,
        sql`UPDATE ${VIEW} SET state = 'asked', claim = NULL, digest = NULL, doubted_from = NULL, due = ${state.now()} WHERE view_no = ${no}`,
      );
    if ("none" in came) return none(came.none, came.cause ?? null, null);
    const tries = Number(row.tries) + 1;
    if (!came.again || tries >= TRIES_MOST) return none("not_drawn", null, came.failed);
    return runIn(
      tx,
      sql`UPDATE ${VIEW} SET state = 'asked', claim = NULL, digest = NULL, doubted_from = NULL, tries = ${tries}, failed = ${came.failed}, due = ${state.now() + retryAfter(tries - 1)} WHERE view_no = ${no}`,
    );
  });
  if (!isMine && put !== undefined) state.write((tx) => letGo(state, tx, put));
}

async function drawPages(state: ViewsState, making: Making, of: OfBytes, route: SafeViewRoute): Promise<Made | null> {
  // canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
  const drawn = await state.given.scanner.safeView({ target: state.given.files.target(of.file, of.bytes), route });
  if (!drawn.ok) return refusedDrawing(drawn);
  const digest = digestOf(drawn.digest);
  const put = await putStream(state, making, digest, drawn.pdf);
  if (!put.ok) {
    if (put.code === "gone") return null;
    const failed = put.code === "files_unavailable" ? "store-unavailable" : "drawing-failed";
    return { failed, again: true, digest };
  }
  const { pages, sourcePages, sourcePagesExact, truncated } = drawn;
  const made: ViewShown = { view: "pages", digest, pages, sourcePages, sourcePagesExact, more: truncated };
  return { made, digest, size: put.value };
}

function refusedDrawing(refused: SafeViewRefused): Made {
  switch (refused.code) {
    case "scanner-absent":
      return { none: "scanner_absent" };
    case "encrypted":
      return { none: "encrypted" };
    case "too-large":
      return { none: "too_large" };
    case "digest-mismatch":
      return { none: "file_altered" };
    case "not-renderable":
      return { none: "not_drawable", cause: refused.cause };
    case "render-failed":
      if (refused.cause === "first-page-over-limit" || refused.cause === "view-over-limit")
        return { none: "too_large" };
      return { failed: refused.cause, again: refused.again };
    default:
      return { failed: refused.code, again: true };
  }
}

async function drawPicture(state: ViewsState, making: Making, of: OfBytes): Promise<Made | null> {
  let drawn: Awaited<ReturnType<typeof redrawn>>;
  try {
    drawn = await redrawn(sourceOf(state, of), of.file);
  } catch {
    return { failed: "file-unreadable", again: true };
  }
  if (typeof drawn === "string") return { none: drawn };
  if (drawn === null) return { none: "not_drawable", cause: "conversion-failed" };
  const { width, height, bytes } = drawn;
  const digest = sha256(bytes);
  const put = await putWhole(state, making, digest, bytes);
  if (!put.ok) return put.code === "gone" ? null : { failed: "store-unavailable", again: true, digest };
  return { made: { view: "picture", digest, width, height }, digest, size: put.value };
}

// ---- handing it over ----

/** The bytes of a view that was made, each piece handed on only where the file is still one that the call may see. */
function opened<C extends string>(
  state: ViewsState,
  ctx: CallContext,
  ask: () => Outcome<Subject, C>,
): Outcome<DerivedOpened, NotASession | NotMade | C> {
  if (!ownSession(state, ctx)) return refuse("not_a_session");
  const found = ask();
  if (!found.ok) return found;
  const of = found.value;
  const row = viewRow(state, of);
  if (row === null || row.state !== "made" || row.digest === null) return refuse("not_made");
  const [digest, size] = [digestOf(row.digest), Number(row.size)];
  const mayHave = (): boolean => {
    const still = ownSession(state, ctx) ? ask() : null;
    return still?.ok === true && still.value.file === of.file;
  };
  const isPicture = jsonOrNull<ViewShown>(row.shown)?.view === "picture";
  return accept({
    bytes: derivedPieces(state, digest, size, mayHave),
    size,
    digest,
    mediaType: isPicture ? "image/png" : "application/pdf",
  });
}

export function safeViewBytes(
  state: ViewsState,
  ctx: CallContext,
  asked: FileAsked,
): Outcome<DerivedOpened, NotASession | DocumentUnknown | FileUnknown | NotMade> {
  return opened(state, ctx, () => fileSubject(state, ctx, asked));
}

export function waitingViewBytes(
  state: ViewsState,
  ctx: CallContext,
  item: Id<string>,
): Outcome<DerivedOpened, NotASession | ItemUnknown | NothingWaits | NotMade> {
  return opened(state, ctx, () => waitingSubject(state, ctx, item));
}
