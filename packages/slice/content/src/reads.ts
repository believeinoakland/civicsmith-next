// The reads of pieces: one that is opened, those of a document, those a package names, what each earns a leg, and those
// a search asks for.

import { type Words, wordsMatch } from "@civicsmith/found-query";
import type { DocumentUnknown, PositionMalformed } from "@civicsmith/intake-capture";
import type { AsData, HoldRelease } from "@civicsmith/intake-file-safety";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  AttestationShown,
  CitedUnreadable,
  Content,
  ContentFound,
  ContentPage,
  ContentShown,
  ContentSought,
  Contents,
  ContentUnknown,
  ContentWords,
  Earned,
  PieceAsked,
  PieceNamed,
} from "../contract.ts";
import { aroundMatch } from "./around.ts";
import { contentOf, wordsKept, wordsOf } from "./content.ts";
import { accept, refuse } from "./outcome.ts";
import { type Piece, pieceAt, pieceOf } from "./pieces.ts";
import { type Attested, attestationsOf, bearing, boundsOf, shownPiece } from "./standing.ts";
import { ContentState } from "./state.ts";
import { PIECE, STALE, TYPING } from "./tables.ts";
import { ASSISTANT_CHARS, CONTENT_PAGE_MAX, json, KEPT_WORDS_MAX, limitOf, pageOf, plain } from "./values.ts";
import { type Holder, Viewer } from "./viewer.ts";

/** A piece the call may see, with what holds it, or `null`. */
export function seenPiece(
  viewer: Viewer,
  { document, address }: { readonly document: string; readonly address: string },
): { readonly piece: Piece; readonly holder: Holder } | null {
  const holder = viewer.holder(document);
  const piece = holder === null ? null : pieceAt(viewer.state, document, address);
  return holder === null || piece === null ? null : { piece, holder };
}

type Opened = ContentShown & {
  readonly text: ContentWords;
  readonly attestations: readonly AttestationShown[];
  readonly releases: readonly AsData<HoldRelease>[];
};

// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
export function readContent(state: ContentState, ctx: CallContext, asked: PieceAsked): Outcome<Opened, ContentUnknown> {
  const viewer = new Viewer(state, ctx);
  const seen = seenPiece(viewer, asked);
  if (seen === null) return refuse("content_unknown");
  const { piece, holder } = seen;
  const attestations = attestationsOf(state, piece.document);
  const use = holder.is === "document" ? viewer.use(piece.document) : null;
  return accept({
    ...shownPiece(viewer, piece, holder, attestations),
    text: wordsOf(viewer, piece, holder, ctx.class === "assistant" ? ASSISTANT_CHARS : KEPT_WORDS_MAX),
    attestations: bearing(attestations, piece),
    releases: use?.use === "released" ? plain(use.releases) : [],
  });
}

/** How many rows a walk of pieces reads at a time. */
const ROWS_AT_ONCE = 200;

/** Where a walk of pieces goes on from. */
type From = { readonly document: string; readonly order: string; readonly address: string };
const START: From = { document: "", order: "", address: "" };

const fromPiece = (state: ContentState, document: string, address: string): From | null => {
  const row = state.row(sql`SELECT place_order FROM ${PIECE} WHERE document = ${document} AND address = ${address}`);
  return row === null ? null : { document, order: String(row.place_order), address };
};

/** The pieces that meet what is asked, by document, by place and then by address, without their words. A `null` asks
 *  nothing of what it stands for. */
function* walk(
  state: ContentState,
  after: From,
  asked: Omit<ContentSought, "document" | "cited" | "words" | "cap"> & {
    readonly document: string | null;
    readonly caps: readonly string[] | null;
    readonly typed: boolean;
  },
): Generator<Piece> {
  const { document, place, madeBy, how, typed } = asked;
  const caps = asked.caps === null ? null : JSON.stringify(asked.caps);
  const stale = asked.stale === null ? null : asked.stale ? 1 : 0;
  for (let from = after; ; ) {
    const rows = state.rows(
      sql`SELECT p.document, p.address, p.capture, p.place, p.place_order, p.canon, p.rests, p.chain, p.how, p.part, p.hidden, p.machine, p.made_by, p.unchecked, p.characters, p.digest, p.reading, p.wider, p.in_part, s.at IS NOT NULL AS stale FROM ${PIECE} p LEFT JOIN ${STALE} s ON s.document = p.document AND s.address = p.address WHERE (p.document, p.place_order, p.address) > (${from.document}, ${from.order}, ${from.address}) AND (${document} IS NULL OR p.document = ${document}) AND (${place} IS NULL OR p.place_kind = ${place}) AND (${madeBy} IS NULL OR p.made_by = ${madeBy}) AND (${how} IS NULL OR p.how = ${how}) AND (${stale} IS NULL OR (s.at IS NOT NULL) = ${stale}) AND (${caps} IS NULL OR p.cap IN (SELECT value FROM json_each(${caps}))) AND (${typed ? 1 : 0} = 0 OR p.rests = 'typed') ORDER BY p.document, p.place_order, p.address LIMIT ${ROWS_AT_ONCE}`,
    );
    for (const row of rows) yield pieceOf(row);
    const last = rows.at(-1);
    if (last === undefined || rows.length < ROWS_AT_ONCE) return;
    from = { document: String(last.document), order: String(last.place_order), address: String(last.address) };
  }
}

const ANY = { place: null, stale: null, madeBy: null, how: null, caps: null, typed: false } as const;

/** What holds pieces, the pieces of it from a position on, and what bears on them. */
// canon:jgrw4q — Content is team-wide; a project holds the content that bears on its objective by reference
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export function contentOfDocument(
  state: ContentState,
  ctx: CallContext,
  asked: { readonly document: string; readonly after: string | null; readonly limit: number },
): Outcome<ContentPage<ContentShown>, DocumentUnknown | PositionMalformed> {
  const viewer = new Viewer(state, ctx);
  const { document, after, limit } = asked;
  const holder = viewer.holder(document);
  if (holder === null) return refuse("document_unknown");
  const from = after === null ? START : fromPiece(state, document, after);
  if (from === null) return refuse("position_malformed");
  const attestations = attestationsOf(state, document);
  return accept(
    pageOf(
      walk(state, from, { ...ANY, document }),
      limit,
      (piece) => shownPiece(viewer, piece, holder, attestations),
      ({ address }) => address,
    ),
  );
}

/** Holds a caller to how many it may ask of at once. */
export function few<T>(asked: readonly T[], what: string): readonly T[] {
  if (asked.length > CONTENT_PAGE_MAX)
    throw new TypeError(`content: ${what} were asked for ${asked.length} at once, over ${CONTENT_PAGE_MAX}`);
  return asked;
}

// canon:0ksj1k — When a capture is read again, a reference keeps pointing at the content it pointed at
// canon:ge2m5x — The record never moves an authored edge's target without a member's act, even when the passage is byte-identical
export function contentNamed(
  contents: Contents,
  ctx: CallContext,
  asked: readonly PieceNamed[],
): readonly (Content | null)[] {
  const viewer = new Viewer(ContentState.of(contents), ctx);
  return few(asked, "pieces").map((one) => {
    const seen = seenPiece(viewer, one);
    return seen === null ? null : contentOf(viewer, seen.piece, seen.holder);
  });
}

// canon:z92465 — A leg citing content may claim no more than the weaker of the capture grade and the derivation cap
// canon:fh4g7b — A leg is refused for claiming a letter it has not earned, never for being unmeasured
// canon:2kj320 — An anonymous account is corroborated before a finding rests on it
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export function earnedBy(
  contents: Contents,
  ctx: CallContext,
  pieces: readonly PieceNamed[],
): readonly (Earned | null)[] {
  const state = ContentState.of(contents);
  const viewer = new Viewer(state, ctx);
  const attestations = new Map<string, readonly Attested[]>();
  return few(pieces, "pieces").map((one) => {
    const seen = seenPiece(viewer, one);
    if (seen === null) return null;
    const { piece, holder } = seen;
    if (holder.is === "observation")
      return {
        capture: [],
        testimony: true,
        withdrawn: holder.withdrawn,
        relaysUnnamed: json<unknown>(holder.row.relays) === "unnamed",
        author: String(holder.row.author) as Actor,
      };
    const made = attestations.get(piece.document) ?? attestationsOf(state, piece.document);
    attestations.set(piece.document, made);
    const { bounds } = boundsOf(piece, holder.grade.letter, made);
    return { capture: bounds, testimony: false, withdrawn: false, relaysUnnamed: false, author: null };
  });
}

// ---- for a search ----

/** The caps a search asks for, as rows hold them. */
function capsSought(cap: ContentSought["cap"]): readonly string[] | null {
  if (cap === null) return null;
  if ("is" in cap) return [cap.is];
  return ["A", "B", "C"].filter((letter) => letter > cap.below);
}

/** Whether each of some pieces is cited as asked, or `null` where that cannot be told. */
function citedAsAsked(
  { state, ctx }: Viewer,
  pieces: readonly Piece[],
  cited: boolean | null,
): readonly boolean[] | null {
  if (cited === null) return pieces.map(() => true);
  if (pieces.length === 0) return [];
  const told = state.slots.cited?.(
    ctx,
    pieces.map(({ document, address }) => ({ document, address })),
  );
  return told === undefined || told === null ? null : pieces.map((_, n) => told[n] === cited);
}

/** Splits what is walked into groups, so that what is asked of each piece is asked of several at once. */
function* inGroups<T>(items: Iterable<T>, size: number): Generator<readonly T[]> {
  let group: T[] = [];
  for (const item of items) {
    group.push(item);
    if (group.length < size) continue;
    yield group;
    group = [];
  }
  if (group.length > 0) yield group;
}

// canon:w5j55g — Search at content grain
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
export function contentWhere(
  contents: Contents,
  ctx: CallContext,
  sought: ContentSought,
  after: string | null,
  limit: number,
): Outcome<ContentPage<ContentFound>, PositionMalformed | CitedUnreadable> {
  const state = ContentState.of(contents);
  const viewer = new Viewer(state, ctx);
  const [document = "", address = ""] = after?.split(" ") ?? [];
  const from = after === null ? START : fromPiece(state, document, address);
  if (from === null || (after !== null && viewer.holder(document) === null)) return refuse("position_malformed");
  if (sought.cited !== null && state.slots.cited === null) return refuse("cited_unreadable");
  const { place, stale, madeBy, how, words } = sought;
  const caps = capsSought(sought.cap);
  const asked = { place, stale, madeBy, how, caps, document: sought.document, typed: words !== null };
  const most = limitOf(limit);
  const items: ContentFound[] = [];
  let last: string | null = null;
  for (const group of inGroups(walk(state, from, asked), CONTENT_PAGE_MAX)) {
    const seen = group.flatMap((piece) => {
      const holder = viewer.holder(piece.document);
      return holder === null ? [] : [{ piece, holder }];
    });
    const met = citedAsAsked(
      viewer,
      seen.map(({ piece }) => piece),
      sought.cited,
    );
    if (met === null) return refuse("cited_unreadable");
    for (const [n, { piece, holder }] of seen.entries()) {
      if (met[n] !== true) continue;
      const around = words === null ? null : typedAround(state, piece, holder, words);
      if (words !== null && around === null) continue;
      if (items.length === most) return accept({ items, next: last });
      items.push({ piece: shownPiece(viewer, piece, holder), around });
      last = `${piece.document} ${piece.address}`;
    }
  }
  return accept({ items, next: null });
}

/** The words of a typing around what was searched for in it, `null` where it does not match or its document is out of
 *  use. */
function typedAround(state: ContentState, piece: Piece, holder: Holder, words: Words) {
  if (holder.is === "document" && holder.heldFrom !== null) return null;
  const typed = wordsKept(state, piece.document, piece.address);
  return wordsMatch(words, [typed]) ? aroundMatch(typed, words) : null;
}

/** The typings of a document, the last typed first, from a position on. */
export function* typingRows(state: ContentState, document: string, after: number): Generator<Row> {
  for (let from = after; ; ) {
    const rows = state.rows(
      sql`SELECT address, by_member, at, write_order FROM ${TYPING} WHERE document = ${document} AND write_order < ${from} ORDER BY write_order DESC LIMIT ${ROWS_AT_ONCE}`,
    );
    yield* rows;
    const last = rows.at(-1);
    if (last === undefined || rows.length < ROWS_AT_ONCE) return;
    from = Number(last.write_order);
  }
}
