// Making a piece of a place, or finding it: the place held to its document as it is read now, and its words kept with
// it.

import type { Extent } from "@civicsmith/found-passages";
import type { DocumentUnknown } from "@civicsmith/intake-capture";
import { nameOutside, type PassagePart, type PassageText, passageParts } from "@civicsmith/intake-text";
import type { NotASession } from "@civicsmith/kernel-authority";
import type { Id, JsonValue, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type {
  Content,
  ContentShown,
  Contents,
  MadeBy,
  NotCitableNow,
  ObservationWithdrawn,
  PlaceFinding,
  PlaceRefused,
  QuoteAbsent,
  QuoteMissing,
  WordsAbsent,
} from "../contract.ts";
import { contentOf, wordsKept } from "./content.ts";
import { named } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { addressOf, keptWith, type Making, makePiece, type PagesRead, type Piece, pieceAt } from "./pieces.ts";
import { accountFacts, accountParts, asText, held, keyOf, orderOf, parsePlace } from "./places.ts";
import { isPlaceProposed, isProposed, keepProposed, takeUp } from "./proposed.ts";
import { rowsAt } from "./registers.ts";
import { shownPiece } from "./standing.ts";
import { ContentState } from "./state.ts";
import { idOf, KEPT_WORDS_MAX } from "./values.ts";
import { currentOf, type Holder, ownSession, Viewer } from "./viewer.ts";
import { type Gathered, Gatherer, gather, type Part, QuoteFinder } from "./words.ts";

type DocumentHolder = Extract<Holder, { is: "document" }>;
type ObservationHolder = Extract<Holder, { is: "observation" }>;

/** The place of a document as it can be cited now, by its current reading; or why it cannot. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:x25aa5 — Every piece of content belongs to exactly one capture
function placeNow(
  { state, ctx }: Viewer,
  holder: DocumentHolder,
  value: JsonValue | null,
): Outcome<Making, NotCitableNow | PlaceRefused, PlaceFinding> {
  const { document, capture } = holder;
  if (capture === null) return refuse("nothing_captured");
  if (holder.heldFrom !== null) return refuse("document_not_in_use");
  const current = currentOf(state, document);
  if (!current.ok) return refuse(current.code);
  const { facts, chain, pictures, rows, reading } = current.value;
  const parsed = parsePlace(value, facts);
  if (!parsed.ok) return parsed;
  const place = parsed.value;
  const bounds = held(place, facts, nameOutside(state.given.text, document, place));
  if (!bounds.ok) return bounds;
  const made = { document, capture, place, unchecked: bounds.value.unchecked, order: orderOf(place, facts), reading };
  if (place.kind === "image") {
    // canon:7wxjyv — An image cited as itself has no chain and no cap, and answers "does not apply"
    if (place.citedAs !== "text") return accept({ ...made, rests: "bytes", chain: null });
    // canon:0ndpa4 — A narrower text extent over a capture with no chain is refused, and so is an embedded image cited as text that no engine has read
    const read = pictures.get(keyOf(asText(place)));
    return read === undefined ? withoutText("not_read") : accept({ ...made, rests: "picture", chain: read });
  }
  if (chain === null && place.kind !== "document") return withoutText(partsAt(state, ctx, document, place)?.read);
  return accept({ ...made, rests: rows ? "rows" : "reading", chain });
}

/** Whether a piece of a page is another run of it than the one asked for: `intake/text` gives a page's runs together. */
const isOtherRun = (asked: Extent, part: Extent): boolean =>
  asked.kind === "pdf-page" &&
  part.kind === "pdf-page" &&
  asked.run !== undefined &&
  part.run !== undefined &&
  asked.run !== part.run;

/** The pieces as `intake/text` gives them, a picture's words being of no kind of part of the document's text. */
function* textParts(parts: Iterable<PassagePart>, asked: Extent): Generator<Part> {
  for (const { kind, place, ...part } of parts)
    if (!isOtherRun(asked, place as Extent))
      yield { ...part, kind: kind === "picture-words" ? null : kind, place: place as Extent };
}

/** The pieces of a text at a place, with how much of what stands there was read. */
export type PartsRead = Iterable<Part> & Pick<PassageText, "read">;

/** The pieces of a document's text at a place, by its current reading, or `null` where it gives none there. */
export function partsAt(state: ContentState, ctx: CallContext, document: Id<string>, place: Extent): PartsRead | null {
  const read = passageParts(state.given.text, ctx, document, place);
  return read.ok ? { [Symbol.iterator]: () => textParts(read.value, place), read: read.value.read } : null;
}

/** Whose codes say it: the packages that cite pass the refusal on as theirs. */
const CONTENT = named("@civicsmith/slice-content");

/** A refusal that tells why there are no words to go by, or not all. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
// canon:8ghvb1 — Undetermined is a first-class answer
const because = <C extends string>(
  code: C,
  reason: Extract<WordsAbsent, "no_text" | "not_read"> | "read_in_part",
): Refused<C, PlaceFinding> => refuse(code, { facts: [{ name: "reason", code: reason, owner: CONTENT }] });

/** The refusal of a place without words, which says whether it holds none or was not read. */
const withoutText = (read: PartsRead["read"] | undefined): Refused<"place_without_text", PlaceFinding> =>
  because("place_without_text", read === "whole" ? "no_text" : "not_read");

/** Whether a place is a page, or a region of one, that nothing was read of though something may stand there. Any other
 *  place that holds nothing is one all the same, as an empty cell is, though something of its document is missing that
 *  nobody can place. */
// canon:fq1zhh — An extent inside its document is accepted, including a cell that exists and is empty
const isUnreadPage = ({ place }: Making, parts: PartsRead | null): boolean =>
  place.kind === "pdf-page" && parts?.read === "not_read";

/** The pages the text at a place is of, each with the digest of all its words as they are now. */
function pagesAt(
  { state, ctx }: Viewer,
  { document, place }: Making,
  parts: Iterable<Part>,
  { characters }: Gathered,
): PagesRead {
  if (place.kind !== "pdf-page" && (place.kind !== "document" || characters > KEPT_WORDS_MAX)) return null;
  const pages = new Set<number>();
  if (place.kind === "pdf-page") pages.add(place.page);
  else for (const part of parts) if (part.place.kind === "pdf-page") pages.add(part.place.page);
  const read = [...pages].flatMap((page) => {
    const at: Extent = { kind: "pdf-page", ref: `page ${page + 1}`, page };
    const { digest } = gather(partsAt(state, ctx, document, at) ?? [], at, 0);
    return digest === null ? [] : [[page, digest] as const];
  });
  return read.length === 0 ? null : read;
}

/** By whose means a call makes a piece. */
type Maker = Exclude<MadeBy, "system">;

/** The words at a place of a document, put together. */
type Read = {
  readonly making: Making;
  readonly gathered: Gathered;
  readonly readInPart: boolean;
};
/** Those words as they were read for a call: whether the words given for the place's own stand there, and whether any of
 *  them, by the places they are of, are kept from the call. */
type ReadFor = Read & { readonly isQuoted: boolean; readonly isKept: boolean };

/** Reads a place of a document as it can be cited now, or says why it cannot. Only the cells of a register's kept file
 *  are waited for. */
async function readPlace(
  viewer: Viewer,
  holder: DocumentHolder,
  value: JsonValue | null,
  quote: string | null,
): Promise<Outcome<ReadFor, DocumentUnknown | NotCitableNow | PlaceRefused, PlaceFinding>> {
  const { state, ctx } = viewer;
  const now = placeNow(viewer, holder, value);
  if (!now.ok) return now;
  const making = now.value;
  const gatherer = new Gatherer(making.place);
  const finder = new QuoteFinder(quote ?? "");
  const holds = viewer.keptIn(making.document);
  let isKept = holds?.(making.place) === true;
  const take = (part: Part): void => {
    isKept ||= holds?.(part.place) === true;
    gatherer.add(part);
    finder.add(part);
  };
  const { rows } = state.slots;
  let readInPart = false;
  if (making.rests === "rows" && rows !== null) {
    const read = await rowsAt(rows, ctx, making.document, making.place, take);
    if (!read.ok) return read;
  } else if (making.rests !== "bytes") {
    const parts = partsAt(state, ctx, making.document, making.place);
    if (isUnreadPage(making, parts)) return withoutText("not_read");
    readInPart = parts?.read !== "whole";
    for (const part of parts ?? []) take(part);
    const gathered = gatherer.all();
    const pages = making.rests === "reading" ? pagesAt(viewer, making, parts ?? [], gathered) : null;
    return accept({ making: { ...making, pages }, gathered, readInPart, isQuoted: finder.isFound, isKept });
  }
  return accept({ making, gathered: gatherer.all(), readInPart, isQuoted: finder.isFound, isKept });
}

/** A document as it is to the call now, where its place is still the one that was read; `null` where it is not. What
 *  stood between the reading of a place and the making of its piece may have removed the document, held it, limited it
 *  to a project or read it again, and then it is all to be asked anew. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
function asRead(
  { state, ctx }: Viewer,
  value: JsonValue | null,
  { making }: Read,
): { readonly viewer: Viewer; readonly holder: DocumentHolder } | null {
  const viewer = new Viewer(state, ctx);
  const holder = viewer.document(making.document);
  const now = holder === null ? null : placeNow(viewer, holder, value);
  if (holder === null || now === null || !now.ok) return null;
  const isSame = now.value.reading === making.reading && addressOf(now.value) === addressOf(making);
  return isSame ? { viewer, holder } : null;
}

/** Whether the use of a piece by a call is to be kept: see `keepUse`. */
const isUseKept = (state: ContentState, there: Piece | null, place: Pick<Piece, "document" | "canon">, by: Maker) =>
  by === "member" ? isPlaceProposed(state, place) : there === null || isProposed(state, there);
/** Keeps what the use of a piece by a call makes of it: one that the assistant makes, or finds still no more than
 *  proposed, its run proposes too; one that a member uses is the team's from then on, with every other of its place. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function keepUse(
  { state, ctx }: Viewer,
  tx: Transaction,
  piece: Pick<Piece, "document" | "address" | "canon">,
  by: Maker,
): void {
  if (by === "assistant") keepProposed(state, tx, piece, ctx);
  else takeUp(tx, piece);
}

/** Makes a piece in a transaction that names nobody, since who had it made is told to no one; or finds it. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
function made(viewer: Viewer, read: Read, by: Maker): Piece {
  const { state } = viewer;
  const { making, gathered, readInPart } = read;
  const { document } = making;
  const there = pieceAt(state, document, addressOf(making));
  const canon = keyOf(making.place);
  const isUse = isUseKept(state, there, { document, canon }, by);
  const address = state.write(null, (tx) => {
    const address = makePiece(tx, { ...making, readInPart }, gathered, by);
    if (isUse) keepUse(viewer, tx, { document, address, canon }, by);
    return address;
  });
  const piece = pieceAt(state, document, address);
  if (piece === null) throw new TypeError("content: a piece that was made is not held");
  return piece;
}

type Asked = { readonly document: string; readonly place: JsonValue; readonly quote: string | null };
type MarkingRefused = DocumentUnknown | NotCitableNow | PlaceRefused | QuoteAbsent | NotASession;
type Marking = { readonly viewer: Viewer; readonly read: ReadFor };

/** Whether words given for a place stand in the piece that is there already, which keeps the words it was made with
 *  though the place reads otherwise now; `true` where none is there, or it has the words that were read. */
// canon:ymz66d — Content is never rewritten, and is removed only when its record is purged
function isInPiece(state: ContentState, piece: Piece | null, gathered: Gathered, quote: string): boolean {
  if (piece === null || piece.digest === gathered.digest) return true;
  const finder = new QuoteFinder(quote);
  const kept = keptWith(state, piece);
  if (kept !== null)
    finder.add({
      kind: null,
      says: "document",
      place: piece.place,
      text: kept.words,
      hidden: false,
      machineRead: false,
    });
  return finder.isFound;
}

/** Reads the place to be marked, and holds the words given for it to it, and to the piece that is there already. */
// canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
async function toMark(
  state: ContentState,
  ctx: CallContext,
  { document, place, quote }: Asked,
): Promise<Outcome<Marking, MarkingRefused, PlaceFinding>> {
  const viewer = new Viewer(state, ctx);
  const holder = viewer.document(document);
  if (holder === null) return refuse("document_unknown");
  const read = await readPlace(viewer, holder, place, quote);
  if (!read.ok) return read;
  // Whether some words stand there would tell what does.
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  if (read.value.isKept) return refuse("not_a_session");
  if (quote === null) return accept({ viewer, read: read.value });
  const { making, gathered, isQuoted, readInPart } = read.value;
  const there = pieceAt(state, making.document, addressOf(making));
  if (!isQuoted || !isInPiece(state, there, gathered, quote))
    return (isQuoted ? there?.readInPart : readInPart) === true
      ? because("quote_absent", "read_in_part")
      : refuse("quote_absent");
  return accept({ viewer, read: read.value });
}

/** Makes the piece that was read; `null` where it is to be read anew. */
function marked({ viewer, read }: Marking, place: JsonValue, by: Maker): ContentShown | null {
  const now = asRead(viewer, place, read);
  return now === null ? null : shownPiece(now.viewer, made(now.viewer, read, by), now.holder);
}

// canon:rg6180 — Content comes into being on the first reference to it; searching creates none
export async function markCitable(
  state: ContentState,
  ctx: CallContext,
  asked: Asked,
): Promise<Outcome<ContentShown, MarkingRefused, PlaceFinding>> {
  for (;;) {
    const marking = await toMark(state, ctx, asked);
    if (!marking.ok) return marking;
    const shown = marked(marking.value, asked.place, "member");
    if (shown !== null) return accept(shown);
  }
}

// canon:0hxwea — The machine may mark a passage as citable, an assistant on its own
export async function proposeCitable(
  state: ContentState,
  ctx: CallContext,
  asked: Asked,
): Promise<Outcome<ContentShown, MarkingRefused | QuoteMissing, PlaceFinding>> {
  for (;;) {
    const marking = await toMark(state, ctx, asked);
    if (!marking.ok) return marking;
    if (asked.quote === null && marking.value.read.gathered.characters > 0) return refuse("quote_missing");
    const shown = marked(marking.value, asked.place, "assistant");
    if (shown !== null) return accept(shown);
  }
}

/** The place of an observation, held to its own words. */
function placeInAccount(
  state: ContentState,
  { document, row, withdrawn }: ObservationHolder,
  value: JsonValue | null,
): Outcome<Read, PlaceRefused | ObservationWithdrawn, PlaceFinding> {
  // canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
  if (withdrawn) return refuse("observation_withdrawn");
  const words = wordsKept(state, document, String(row.address));
  const facts = accountFacts(words);
  const parsed = parsePlace(value, facts);
  if (!parsed.ok) return parsed;
  const place = parsed.value;
  const bounds = held(place, facts, null);
  if (!bounds.ok) return bounds;
  if (place.kind === "image") return withoutText("whole");
  const { unchecked } = bounds.value;
  const making: Making = {
    document,
    capture: String(row.capture) as Making["capture"],
    place,
    rests: "own",
    chain: null,
    unchecked,
    order: orderOf(place, facts),
    reading: null,
  };
  const parts = accountParts(words, place, row.draft !== null);
  return accept({ making, gathered: gather(parts, place), readInPart: false });
}

/** By whose means a piece is made in a call: a member's session or the assistant; `null` for any other, which makes
 *  none. */
const makerOf = (ctx: CallContext): Maker | null =>
  ownSession(ctx) ? "member" : ctx.class === "assistant" ? "assistant" : null;

// canon:yzbt2r — Content is made or found first, and the reference to it is written after, by its address
// canon:rg6180 — Content comes into being on the first reference to it; searching creates none
// canon:1zq178 — A retired object is not citable by any path
export async function cite(
  contents: Contents,
  ctx: CallContext,
  document: Id<string>,
  place: JsonValue | null,
): Promise<Outcome<Content, DocumentUnknown | NotCitableNow | PlaceRefused | ObservationWithdrawn, PlaceFinding>> {
  const state = ContentState.of(contents);
  for (;;) {
    const viewer = new Viewer(state, ctx);
    const holder = viewer.holder(document);
    if (holder === null) return refuse("document_unknown");
    if (holder.is === "observation") {
      const read = placeInAccount(state, holder, place);
      return read.ok ? accept(cited(viewer, holder, read.value)) : read;
    }
    const read = await readPlace(viewer, holder, place, null);
    if (!read.ok) return read;
    const now = asRead(viewer, place, read.value);
    if (now !== null) return accept(cited(now.viewer, now.holder, read.value));
  }
}

/** The piece that was read, found or made; one found that runs alone had proposed is used by the call. */
function cited(viewer: Viewer, holder: Holder, read: Read): Content {
  const { state, ctx } = viewer;
  const found = pieceAt(state, idOf(holder.document), addressOf(read.making));
  const maker = makerOf(ctx);
  if (found !== null) {
    if (maker !== null && isUseKept(state, found, found, maker))
      state.write(null, (tx) => keepUse(viewer, tx, found, maker));
    return contentOf(viewer, found, holder);
  }
  if (maker === null) throw new TypeError("content: a piece is needed that this call makes none of");
  return contentOf(viewer, made(viewer, read, maker), holder);
}
