// The safe view of a file, whether a document's or one that waits in the inbox: what it shows, asking for one to be
// made, making it, and handing it over.
import type { NotRenderableCause, SafeViewRoute } from "@civicsmith/fleet-file-scanner";
import type { TextKind } from "@civicsmith/found-formats-container";
import type { ArgumentsMalformed, NotASession } from "@civicsmith/kernel-authority";
import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type FilesUnavailable, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  DerivedOpened,
  DocumentUnknown,
  DrawingFailed,
  FileUnknown,
  ItemUnknown,
  NothingWaits,
  NotMade,
  NoView,
  SafeView,
  ViewShown,
  WaitingView,
} from "../contract.ts";
import { markAltered } from "./arrivals.ts";
import { claimDue } from "./claims.ts";
import { derivedPieces, putStream, putWhole } from "./derived.ts";
import { askedFile, type FileRow, ownSession, sourceOf, targetOf } from "./files.ts";
import { judged, useFrom } from "./judge.ts";
import { cellsOf, type From, redrawn, type Shows, showsOf, textOf } from "./kinds.ts";
import { lookBegun } from "./notes.ts";
import { accept, refuse } from "./outcome.ts";
import { count, digestOf, runIn, type SafetyState } from "./state.ts";
import { VIEW } from "./tables.ts";
import { ANSWER_MS, json, jsonOrNull, numberOrNull, retryAfter, TRIES_MOST, textOrNull, written } from "./values.ts";

/** What a view is of: a file of a document, or the file that waits with an inbox item. Each has its own view, so that
 *  none tells by being there that the same bytes came before. */
// canon:m3nb22 — A count is a disclosure
type Subject = {
  /** The file, `null` for one that waits in the inbox, whose bytes nothing but the making of its view looks at. */
  readonly row: FileRow | null;
  readonly subject: string;
  readonly document: Id<string> | null;
  readonly item: Id<string> | null;
  readonly file: Sha256Hex;
  readonly bytes: number;
  readonly mediaType: string | null;
};

const ofFile = (row: FileRow): Subject => ({
  row,
  subject: `document ${row.document} ${row.file}`,
  document: row.document,
  item: null,
  file: row.file,
  bytes: row.bytes,
  mediaType: row.mediaType,
});
const itemSubject = (item: string): string => `item ${item}`;

const viewRow = (state: SafetyState, { subject, file }: Subject): Row | null =>
  state.row(sql`SELECT * FROM ${VIEW} WHERE subject = ${subject} AND file = ${file}`);

const NONE = (why: Exclude<NoView, "not_drawable" | "not_drawn">): ViewShown => ({ view: "none", why });

/** How a view that has to be made stands. */
function standing(row: Row | null): ViewShown {
  if (row === null) return { view: "not_begun" };
  const failed = textOrNull<DrawingFailed>(row.failed);
  switch (row.state) {
    case "made":
      return json<ViewShown>(row.shown);
    case "none": {
      const why = String(row.why) as NoView;
      if (why === "not_drawable") return { view: "none", why, cause: String(row.cause) as NotRenderableCause };
      if (why === "not_drawn") return { view: "none", why, cause: failed ?? "worker-unreachable" };
      return NONE(why);
    }
    default:
      return { view: "waiting", failed };
  }
}

type Shown = Outcome<ViewShown, FilesUnavailable | ArgumentsMalformed>;

/** What a view shows now. One of cells or characters is read from the file as it is asked for, and needs no making. */
// canon:mmht2j — Safe view
async function show(state: SafetyState, of: Subject, shows: Shows, from: From): Promise<Shown> {
  const text = async (kind: TextKind, otherwise: ViewShown): Promise<Shown> => {
    const read = await textOf(source, of.file, kind);
    return accept(read === "file_altered" ? NONE(read) : (read ?? otherwise));
  };
  const source = sourceOf(state, of.file, of.bytes);
  try {
    switch (shows.by) {
      case "none":
        return accept(NONE(shows.why));
      case "pages":
      case "picture": {
        const row = viewRow(state, of);
        // A file of a document is its own bytes again here, so one that was not is as one nobody asked for.
        return accept(standing(of.row !== null && row?.why === "file_altered" ? null : row));
      }
      case "text":
        return await text(shows.kind, NONE("kind_not_shown"));
      case "cells": {
        const cells = await cellsOf(source, of.file, shows.workbook, from);
        if (cells === "sheet_absent") return refuse("arguments_malformed");
        // A table too large to lay out as one still shows its characters.
        if (cells === "too_large" && !shows.workbook) return await text("text", NONE("too_large"));
        if (typeof cells === "string") return accept(NONE(cells));
        return accept(cells ?? NONE("kind_not_shown"));
      }
    }
  } catch {
    return refuse("files_unavailable");
  }
}

const canBeMade = ({ by }: Shows): boolean => by === "pages" || by === "picture";

/** What a view shows, begun first where `begins` and it has to be made. Of bytes that are no longer the file's, only a
 *  view made while they were is shown. */
// canon:2ssvay — A held file still has its safe view
async function view(state: SafetyState, of: Subject, from: From, begins: boolean): Promise<Shown> {
  if (of.row !== null && of.row.alteredAt !== null) {
    const made = viewRow(state, of);
    return accept(made?.state === "made" ? standing(made) : NONE("file_altered"));
  }
  const shows = await showsOf(sourceOf(state, of.file, of.bytes), of.mediaType);
  if (!shows.ok) return refuse("files_unavailable");
  if (begins && canBeMade(shows.value)) begin(state, of);
  return show(state, of, shows.value, from);
}

/** Asks for a view that nobody asked for yet, or whose making was given up. It keeps nothing of who asked, or when. */
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
function begin(state: SafetyState, of: Subject): void {
  const row = viewRow(state, of);
  const again = row?.state === "none" && ["not_drawn", "scanner_absent", "file_altered"].includes(String(row.why));
  if (row !== null && !again) return;
  state.write(null, (tx) => {
    runIn(tx, sql`DELETE FROM ${VIEW} WHERE subject = ${of.subject}`);
    runIn(
      tx,
      sql`INSERT INTO ${VIEW} (subject, document, item, file, bytes, media_type, state, due) VALUES (${of.subject}, ${of.document}, ${of.item}, ${of.file}, ${of.bytes}, ${of.mediaType}, 'asked', ${state.now()})`,
    );
  });
}

type FileCode = DocumentUnknown | FileUnknown | FilesUnavailable | ArgumentsMalformed;

export async function safeView(
  state: SafetyState,
  ctx: CallContext,
  asked: { readonly document: string; readonly file: string | null },
  from: From,
  begins: boolean,
): Promise<Outcome<SafeView, FileCode>> {
  const found = askedFile(state, ctx, asked);
  if (!found.ok) return found;
  const row = found.value;
  const begun = lookBegun(state, row);
  const shown = await view(state, ofFile(row), from, begins);
  if (shown.ok && shown.value.view === "none" && shown.value.why === "file_altered") {
    markAltered(state, ctx, row, begun);
    await state.arm();
  }
  // It may have been expunged, or taken from the caller's sight, while it was read.
  const still = askedFile(state, ctx, asked);
  if (!still.ok) return still;
  if (!shown.ok) return shown;
  const now = still.value;
  // canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
  return accept({ of: row.file, use: useFrom(state, now, judged(state, now)), ...shown.value });
}

// ---- a file that waits in the inbox ----

function waitingSubject(
  state: SafetyState,
  ctx: CallContext,
  item: string,
): Outcome<Subject, ItemUnknown | NothingWaits> {
  const waits = state.slots.waiting?.(ctx, item as Id<string>) ?? refuse("item_unknown");
  if (!waits.ok) return waits;
  const { capture, bytes, mediaType } = waits.value;
  return accept({
    row: null,
    subject: itemSubject(item),
    document: null,
    item: item as Id<string>,
    file: capture,
    bytes,
    mediaType,
  });
}

export async function waitingView(
  state: SafetyState,
  ctx: CallContext,
  item: string,
  from: From,
  begins: boolean,
): Promise<Outcome<WaitingView, ItemUnknown | NothingWaits | FilesUnavailable | ArgumentsMalformed>> {
  const of = waitingSubject(state, ctx, item);
  if (!of.ok) return of;
  const shown = await view(state, of.value, from, begins);
  const still = waitingSubject(state, ctx, item);
  if (!still.ok) return still;
  return shown.ok ? accept({ item: item as Id<string>, of: of.value.file, ...shown.value }) : shown;
}

export function forgetItem(tx: Transaction, item: Id<string>): void {
  runIn(tx, sql`DELETE FROM ${VIEW} WHERE subject = ${itemSubject(item)}`);
}

// ---- making one ----

export const viewsDue = (state: SafetyState): number | null =>
  numberOrNull(state.row(sql`SELECT min(due) AS due FROM ${VIEW} WHERE due IS NOT NULL`)?.due);

/** What making a view came to. */
type Made =
  | { readonly made: ViewShown; readonly digest: Sha256Hex; readonly size: number }
  | { readonly none: Exclude<NoView, "not_drawn">; readonly cause?: NotRenderableCause }
  | { readonly failed: DrawingFailed; readonly again: boolean };

export async function makeViews(state: SafetyState, ctx: CallContext, until: number): Promise<boolean> {
  let did = false;
  while (state.now() < until) {
    const claimed = claimDue(state, VIEW, "view");
    if (claimed === null) break;
    did = true;
    await state.within(claimed.name, ANSWER_MS, () => makeOne(state, ctx, claimed.row, claimed.mark));
  }
  return did;
}

async function makeOne(state: SafetyState, ctx: CallContext, row: Row, mark: string): Promise<void> {
  const of = {
    file: digestOf(row.file),
    bytes: Number(row.bytes),
    mediaType: textOrNull(row.media_type),
  };
  const document = textOrNull<Id<string>>(row.document);
  const begun = document === null ? 0 : lookBegun(state, { document, file: of.file });
  const source = sourceOf(state, of.file, of.bytes);
  const shows = await showsOf(source, of.mediaType);
  const came: Made = !shows.ok
    ? { failed: "file-unreadable", again: true }
    : shows.value.by === "pages"
      ? await drawPages(state, of, shows.value.route)
      : await drawPicture(state, of);
  if ("none" in came && came.none === "file_altered" && document !== null)
    markAltered(state, ctx, { document, file: of.file }, begun);
  state.write(null, (tx) => {
    const no = Number(row.view_no);
    // One forgotten meanwhile, or taken up by another run, is that one's: what was put for it goes by itself.
    if (runIn(tx, sql`SELECT 1 AS held FROM ${VIEW} WHERE view_no = ${no} AND claim = ${mark}`).length === 0) return;
    if ("made" in came) {
      runIn(
        tx,
        sql`UPDATE ${VIEW} SET state = 'made', due = NULL, claim = NULL, failed = NULL, shown = ${written(came.made)}, digest = ${came.digest}, size = ${came.size} WHERE view_no = ${no}`,
      );
      count(state, tx, "safe_views");
      return;
    }
    if ("none" in came) {
      runIn(
        tx,
        sql`UPDATE ${VIEW} SET state = 'none', due = NULL, claim = NULL, failed = NULL, why = ${came.none}, cause = ${came.cause ?? null} WHERE view_no = ${no}`,
      );
      return;
    }
    const tries = Number(row.tries) + 1;
    if (came.again && tries < TRIES_MOST)
      runIn(
        tx,
        sql`UPDATE ${VIEW} SET claim = NULL, tries = ${tries}, failed = ${came.failed}, due = ${state.now() + retryAfter(tries - 1)} WHERE view_no = ${no}`,
      );
    else
      runIn(
        tx,
        sql`UPDATE ${VIEW} SET state = 'none', due = NULL, claim = NULL, why = 'not_drawn', failed = ${came.failed} WHERE view_no = ${no}`,
      );
  });
}

type OfBytes = Pick<Subject, "file" | "bytes" | "mediaType">;

async function drawPages(state: SafetyState, of: OfBytes, route: SafeViewRoute): Promise<Made> {
  // canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
  const drawn = await state.scanner.safeView({ target: targetOf(state, of), route });
  if (!drawn.ok) return refusedDrawing(drawn);
  const digest = digestOf(drawn.digest);
  const put = await putStream(state, digest, drawn.pdf);
  if (!put.ok)
    return { failed: put.code === "files_unavailable" ? "store-unavailable" : "drawing-failed", again: true };
  const { pages, sourcePages, sourcePagesExact, truncated } = drawn;
  const made: ViewShown = { view: "pages", digest, pages, sourcePages, sourcePagesExact, more: truncated };
  return { made, digest, size: put.value };
}

type Refused = Exclude<Awaited<ReturnType<SafetyState["scanner"]["safeView"]>>, { readonly ok: true }>;

function refusedDrawing(refused: Refused): Made {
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

async function drawPicture(state: SafetyState, of: OfBytes): Promise<Made> {
  let drawn: Awaited<ReturnType<typeof redrawn>>;
  try {
    drawn = await redrawn(sourceOf(state, of.file, of.bytes), of.file);
  } catch {
    return { failed: "file-unreadable", again: true };
  }
  if (typeof drawn === "string") return { none: drawn };
  if (drawn === null) return { none: "not_drawable", cause: "conversion-failed" };
  const put = await putWhole(state, drawn.bytes);
  if (!put.ok) return { failed: "store-unavailable", again: true };
  const { width, height, bytes } = drawn;
  return { made: { view: "picture", digest: put.value, width, height }, digest: put.value, size: bytes.length };
}

// ---- handing it over ----

function opened(state: SafetyState, of: Subject): Outcome<DerivedOpened, NotMade> {
  const row = viewRow(state, of);
  if (row === null || row.state !== "made" || row.digest === null) return refuse("not_made");
  const [digest, size] = [digestOf(row.digest), Number(row.size)];
  const isPicture = jsonOrNull<ViewShown>(row.shown)?.view === "picture";
  return accept({
    bytes: derivedPieces(state, digest, size),
    size,
    digest,
    mediaType: isPicture ? "image/png" : "application/pdf",
  });
}

export async function safeViewBytes(
  state: SafetyState,
  ctx: CallContext,
  asked: { readonly document: string; readonly file: string | null },
): Promise<Outcome<DerivedOpened, NotASession | DocumentUnknown | FileUnknown | NotMade | FilesUnavailable>> {
  if (!ownSession(state, ctx)) return refuse("not_a_session");
  const found = askedFile(state, ctx, asked);
  return found.ok ? opened(state, ofFile(found.value)) : found;
}

export async function waitingViewBytes(
  state: SafetyState,
  ctx: CallContext,
  item: Id<string>,
): Promise<Outcome<DerivedOpened, NotASession | ItemUnknown | NothingWaits | NotMade | FilesUnavailable>> {
  if (!ownSession(state, ctx)) return refuse("not_a_session");
  const of = waitingSubject(state, ctx, item);
  return of.ok ? opened(state, of.value) : of;
}
