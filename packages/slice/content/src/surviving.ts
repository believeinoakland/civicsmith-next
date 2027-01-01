// Whether a passage stands in another document or reading, by its words alone: worked out at each asking, kept nowhere.
import type { Extent, PdfPageExtent, Rect } from "@civicsmith/found-passages";
import { textStatesOf } from "@civicsmith/intake-acquisition";
import type { DocumentNotInUse, DocumentUnknown } from "@civicsmith/intake-capture";
import { newerDocuments } from "@civicsmith/intake-review";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type {
  Affected,
  Contents,
  ContentUnknown,
  NewerCopies,
  PieceAsked,
  PieceNamed,
  Survival,
  SurvivalUntold,
} from "../contract.ts";
import { readOn } from "./content.ts";
import { partsAt } from "./making.ts";
import { accept, refuse } from "./outcome.ts";
import { keptWith, type Piece } from "./pieces.ts";
import { held, NO_FACTS, WHOLE } from "./places.ts";
import { seenPiece } from "./reads.ts";
import { rowsAt } from "./registers.ts";
import { ContentState } from "./state.ts";
import { NEWER_COMPARED_MAX, plain, SIMILAR_AT, written } from "./values.ts";
import { type Holder, Viewer } from "./viewer.ts";
import { Gatherer, gather, joined, type Part } from "./words.ts";

// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
export function affectedBy(survival: Survival): Affected {
  if (survival.grade === "A" || survival.grade === "B") return "unaffected";
  return survival.grade === "undetermined" ? "undetermined" : "affected";
}

// ---- the text of the other ----

/** The text of the other document: read whole or in part, and where to find its pieces. */
interface Other {
  readonly isWhole: boolean;
  readonly at: (place: Extent) => Iterable<Part> | null;
  /** All of its text, one text after another: the document's own, and then each picture's whose words were read, since
   *  no other place gives those. */
  readonly texts: () => Iterable<Iterable<Part>>;
  readonly holds: (place: Extent) => boolean;
  /** The box of one of its pages, `null` where it isn't known. */
  readonly boxOf: (page: number) => Rect | null;
}

/** The rows of register files a comparison needs, which alone are waited for: the piece's own words, where more of them
 *  stand in its file than are kept; and the other document's, all of them and those at the place asked. Each is `null`
 *  where nothing was to be waited for or the rows were not to be had, `held` where they are out of use. */
interface Waited {
  readonly words: string | null;
  readonly there: { readonly all: readonly Part[]; readonly at: readonly Part[] | null } | "held" | null;
}

const isRows = ({ state }: Viewer, document: Id<string>): boolean => state.slots.rows?.holds(document) === true;

/** Waits for the rows a comparison needs, so that all else of it is asked at once, after the last wait. */
async function waitFor(viewer: Viewer, piece: Piece, document: Id<string>): Promise<Waited> {
  const { state, ctx } = viewer;
  const { rows } = state.slots;
  if (rows === null) return { words: null, there: null };
  let words: string | null = null;
  if (piece.rests === "rows" && keptWith(state, piece)?.words.length !== piece.characters) {
    const gatherer = new Gatherer(piece.place, Number.MAX_SAFE_INTEGER);
    const read = await rowsAt(rows, ctx, piece.document, piece.place, (part) => gatherer.add(part));
    const all = gatherer.all();
    words = read.ok && all.digest === piece.digest ? all.head : null;
  }
  if (!isRows(viewer, document)) return { words, there: null };
  const facts = new Viewer(state, ctx).current(document)?.facts ?? NO_FACTS;
  const [all, at]: Part[][] = [[], []];
  const read = await rowsAt(rows, ctx, document, WHOLE, (part) => all?.push(part));
  const isHeldThere = read.ok && held(piece.place, facts, null).ok;
  const readAt = isHeldThere ? await rowsAt(rows, ctx, document, piece.place, (part) => at?.push(part)) : read;
  if (!readAt.ok) return { words, there: readAt.code === "document_not_in_use" ? "held" : null };
  return { words, there: { all: all ?? [], at: isHeldThere ? (at ?? null) : null } };
}

/** The other document's text as it is held now, to be asked of the place given or of the whole; or why there is none to
 *  look in. */
// canon:cs5gc8 — An undetermined answer names its cause, and keeps facts about the document apart from facts about the record
function otherOf(viewer: Viewer, document: Id<string>, { there }: Waited): Outcome<Other, SurvivalUntold> {
  const { state, ctx } = viewer;
  const holder = viewer.document(document);
  if (holder === null || holder.capture === null) return refuse("there_unread");
  if (holder.heldFrom !== null) return refuse("there_held");
  const current = viewer.current(document);
  const holds = (place: Extent): boolean => held(place, current?.facts ?? NO_FACTS, null).ok;
  const boxOf = (page: number): Rect | null => current?.facts.pageBoxes?.get(page) ?? null;
  if (current?.rows === true) {
    if (there === null || there === "held") return refuse(there === null ? "there_unread" : "there_held");
    return accept({ isWhole: true, holds, boxOf, at: () => there.at, texts: () => [there.all] });
  }
  const [told] = textStatesOf(state.given.acquiring, ctx, [document]);
  switch (told?.state.text) {
    case "held":
      return refuse("there_held");
    case "reading":
      return refuse("there_being_read");
    case "not_read":
      return refuse("there_refused");
    case "read": {
      const pictured = current?.pictured ?? [];
      if (current === null || (current.chain === null && pictured.length === 0))
        return refuse(told.state.complete === "none" ? "there_without_text" : "there_unread");
      const at = (place: Extent) => (holds(place) ? partsAt(state, ctx, document, place) : null);
      return accept({
        isWhole: told.state.complete === "whole",
        holds,
        boxOf,
        at,
        *texts() {
          for (const place of [WHOLE, ...pictured]) yield at(place) ?? [];
        },
      });
    }
    default:
      return refuse("there_unread");
  }
}

// ---- likeness ----

type Bag = { readonly words: ReadonlyMap<string, number>; readonly size: number };

/** The words of a text and how often each occurs: what stands between white space, exactly as written. */
function bagOf(text: string): Bag {
  const words = new Map<string, number>();
  let size = 0;
  for (const word of text.split(/\s+/u)) {
    if (word === "") continue;
    words.set(word, (words.get(word) ?? 0) + 1);
    size += 1;
  }
  return { words, size };
}

/** The share of words, counted as often as each occurs, that two texts have in common, to a thousandth. */
function likenessOf(one: Bag, other: Bag): number {
  let common = 0;
  for (const [word, times] of one.words) common += Math.min(times, other.words.get(word) ?? 0);
  return shareOf(common, one.size + other.size);
}
const shareOf = (common: number, size: number): number => (size === 0 ? 0 : Math.floor((2000 * common) / size) / 1000);

// ---- looking for the words ----

/** Whether what stands beside found words lets them be the same passage: for cells, that each is a whole cell; for any
 *  other text, that no word was cut. */
function isApart(beside: string | undefined, edge: string | undefined, isCells: boolean): boolean {
  if (beside === undefined || beside === "\n") return true;
  if (isCells) return beside === "\t";
  return !(/[\p{L}\p{N}]/u.test(beside) && edge !== undefined && /[\p{L}\p{N}]/u.test(edge));
}

const CELLS: readonly Extent["kind"][] = ["sheet-cell", "sheet-range", "doc-table"];

/** Where identical words stand: the place of the piece of text they begin in, and from where to where in it. */
type Stands = { readonly place: Extent; readonly from: number; readonly to: number };
/** Where identical words stand in a text, or `null`. No more of the text is held at once than the words may stand
 *  across. */
// canon:e1dcb1 — That the extent exists in the newer capture signals a candidate, never that the passage is the same
function identicalIn(parts: Iterable<Part>, words: string, isCells: boolean): Stands | null {
  let text = "";
  let pieces: { readonly from: number; readonly place: Extent }[] = [];
  let looked = 0;
  const look = (isEnd: boolean): Stands | null => {
    for (let at = text.indexOf(words, looked); at >= 0; at = text.indexOf(words, at + 1)) {
      const end = at + words.length;
      // What follows is not known yet: it is looked at again once it is.
      if (end === text.length && !isEnd) {
        looked = at;
        return null;
      }
      if (!isApart(text[at - 1], words[0], isCells) || !isApart(text[end], words.at(-1), isCells)) continue;
      const piece = pieces.findLast(({ from }) => from <= at);
      return piece === undefined ? null : { place: piece.place, from: at - piece.from, to: end - piece.from };
    }
    looked = Math.max(looked, text.length - words.length);
    return null;
  };
  for (const { before, part } of joined(parts)) {
    text += before;
    pieces.push({ from: text.length, place: part.place });
    text += part.text;
    const found = look(false);
    if (found !== null) return found;
    const cut = Math.max(0, Math.min(looked, text.length) - 1);
    if (cut === 0) continue;
    text = text.slice(cut);
    looked -= cut;
    const first = pieces.findLastIndex(({ from }) => from <= cut);
    pieces = pieces.slice(Math.max(0, first)).map((one) => ({ ...one, from: one.from - cut }));
  }
  return look(true);
}

// ---- the lines of a page ----

/** Whether a piece is some lines of a PDF's page. */
const isLines = ({ place }: Piece): boolean => place.kind === "pdf-page" && place.rect !== undefined;
/** A text without its blank lines, which a passage of some lines doesn't have. */
const unblanked = (text: string): string =>
  text
    .split("\n")
    .filter((line) => line.trim() !== "")
    .join("\n");
function* withoutBlanks(parts: Iterable<Part>): Generator<Part> {
  for (const part of parts) yield { ...part, text: unblanked(part.text) };
}
/** The box of some rectangles. */
const around = (all: readonly Rect[]): Rect => [
  Math.min(...all.map((one) => Math.min(one[0], one[2]))),
  Math.min(...all.map((one) => Math.min(one[1], one[3]))),
  Math.max(...all.map((one) => Math.max(one[0], one[2]))),
  Math.max(...all.map((one) => Math.max(one[1], one[3]))),
];
const EVERYWHERE: Rect = [-1e9, -1e9, 1e9, 1e9];
/** Some lines of a page of the other document, by their numbers among its lines given, which are those that aren't blank:
 *  the rectangle they stand in, or the page, where that isn't known or holds other words with them. */
// canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
function linesOf(other: Other, page: PdfPageExtent, lines: readonly string[], first: number, last: number): Extent {
  const box = other.boxOf(page.page) ?? EVERYWHERE;
  const at = (rect: Rect): PdfPageExtent => ({ ...page, ref: `${page.ref}, region`, rect, space: "user" });
  const all = [...(other.at(at(box)) ?? [])];
  // A page that an engine read may begin with words of its own, which stand in none of the engine's lines.
  const before = lines.length - all.length;
  const meant = lines.slice(first, last + 1);
  const rects = meant.flatMap((words, n) => {
    const one = all[first + n - before];
    return one?.text === words && one.place.kind === "pdf-page" && one.place.rect !== undefined ? [one.place.rect] : [];
  });
  if (rects.length !== meant.length) return page;
  const place = at(around(rects));
  const there = [...(other.at(place) ?? [])].map(({ text }) => text).join("\n");
  return there === meant.join("\n") ? place : page;
}
/** The lines of a page that hold identical words, which were looked for without its blank ones. */
function placeOf(other: Other, { place, from, to }: Stands): Extent {
  if (place.kind !== "pdf-page" || place.run !== undefined) return place;
  const [page] = other.at(place) ?? [];
  const text = unblanked(page?.text ?? "");
  // Words that go on over the page's end stand in no lines of one page.
  if (to > text.length) return place;
  const before = (at: number): number => text.slice(0, at).split("\n").length - 1;
  return linesOf(other, place, text.split("\n"), before(from), before(to));
}

/** The stretch of so many lines of a page that is most like the words: where it begins, and how like. */
function likestLines(
  text: readonly string[],
  wanted: Bag,
  count: number,
): { readonly first: number; readonly likeness: number } {
  const lines = text.map(bagOf);
  const held = new Map<string, number>();
  let [size, common] = [0, 0];
  const take = ({ words }: Bag, by: 1 | -1): void => {
    for (const [word, times] of words) {
      const [was, most] = [held.get(word) ?? 0, wanted.words.get(word) ?? 0];
      held.set(word, was + by * times);
      common += Math.min(was + by * times, most) - Math.min(was, most);
      size += by * times;
    }
  };
  let best = { first: 0, likeness: 0 };
  for (const [at, line] of lines.entries()) {
    take(line, 1);
    const gone = lines[at - count];
    if (gone !== undefined) take(gone, -1);
    const likeness = shareOf(common, wanted.size + size);
    if (likeness > best.likeness) best = { first: Math.max(0, at - count + 1), likeness };
  }
  return best;
}

/** The piece of a text most like the words, where one is like enough. */
function likestIn(
  other: Other,
  piece: Piece,
  words: string,
): { readonly at: Extent; readonly likeness: number } | null {
  const wanted = bagOf(words);
  const count = words.split("\n").length;
  const textOf = (parts: Iterable<Part>): string => {
    let text = "";
    for (const { before, part } of joined(parts)) text += before + part.text;
    return text;
  };
  const there = other.at(piece.place);
  let best = { at: piece.place, likeness: there === null ? 0 : likenessOf(wanted, bagOf(textOf(there))) };
  if (piece.place.kind !== "document")
    for (const text of other.texts())
      for (const part of text) {
        const { place } = part;
        if (!isLines(piece) || place.kind !== "pdf-page") {
          const likeness = likenessOf(wanted, bagOf(part.text));
          if (likeness > best.likeness) best = { at: place, likeness };
          continue;
        }
        const lines = unblanked(part.text).split("\n");
        const { first, likeness } = likestLines(lines, wanted, count);
        if (likeness <= best.likeness) continue;
        const last = Math.min(lines.length, first + count) - 1;
        best = { at: place.run === undefined ? linesOf(other, place, lines, first, last) : place, likeness };
      }
  return best.likeness >= SIMILAR_AT ? best : null;
}

const untold = (why: SurvivalUntold): Survival => ({ grade: "undetermined", why });

/** The words of a piece to look for, all of them, `null` where they are not to be had. */
function wordsToFind(viewer: Viewer, piece: Piece, waited: Waited): string | null {
  const kept = keptWith(viewer.state, piece);
  if (kept !== null && kept.words.length === piece.characters) return kept.words;
  return piece.rests === "rows" ? waited.words : (readOn(viewer, piece, Number.MAX_SAFE_INTEGER)?.head ?? null);
}

/** How a piece stands in another document's current reading, by what is held as it is asked, with the rows waited for. */
// canon:mvv1h5 — The relation between a cited passage and a newer capture is graded A, B, C, not found or undetermined
// canon:rqrw41 — The grade is computed from the text held for both captures, never from whether the extent still exists
// canon:xcncd6 — "Unaffected" is said only on positive evidence, and "not found" only where the newer text is held whole
function survivalOf(viewer: Viewer, piece: Piece, document: Id<string>, waited: Waited): Survival {
  if (piece.rests === "bytes" || piece.digest === null) return untold("no_words");
  const read = otherOf(viewer, document, waited);
  if (!read.ok) return untold(read.code);
  const other = read.value;
  const there = other.at(piece.place);
  // By the digest, so that a passage longer than is kept is known for the same all the same.
  if (there !== null && gather(there, piece.place, 0).digest === piece.digest) return { grade: "A" };
  const words = wordsToFind(viewer, piece, waited);
  if (words === null) return untold("words_not_kept");
  for (const text of other.texts()) {
    if (isLines(piece)) {
      const same = identicalIn(withoutBlanks(text), unblanked(words), false);
      if (same !== null) return { grade: "B", at: plain(placeOf(other, same)) };
      continue;
    }
    const same = identicalIn(text, words, CELLS.includes(piece.place.kind));
    if (same !== null) return { grade: "B", at: plain(same.place) };
  }
  // Only some of its words are of its place, so that what differs may lie outside it.
  if (piece.wider) return untold("words_wider");
  const like = likestIn(other, piece, words);
  if (like !== null) return { grade: "C", at: plain(like.at), likeness: like.likeness };
  if (piece.rests === "typed") return untold("typed");
  if (other.isWhole) return { grade: "not_found" };
  return untold(other.holds(piece.place) ? "there_read_in_part" : "outside_there");
}

// ---- what is asked ----

const isHeld = (holder: Holder): boolean => holder.is === "document" && holder.heldFrom !== null;

/** Whether what was compared is still seen, and in use or out of it, as it was: a document may be removed, held or
 *  limited while rows are waited for. */
// canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
const isAsItWas = (was: Viewer, now: Viewer, document: Id<string>): boolean =>
  written(was.document(document)?.heldFrom) === written(now.document(document)?.heldFrom);

// canon:vvqztt — Whether a cited passage survives into a newer capture is computed, never stored
// canon:pr6j14 — "No newer version" is said only where the version history was read
// canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
export async function newerCopiesOf(
  state: ContentState,
  ctx: CallContext,
  asked: PieceAsked,
): Promise<Outcome<NewerCopies, ContentUnknown | DocumentNotInUse>> {
  for (;;) {
    const viewer = new Viewer(state, ctx);
    const seen = seenPiece(viewer, asked);
    if (seen === null) return refuse("content_unknown");
    const { piece, holder } = seen;
    if (holder.is === "observation") return accept({ historyRead: true, newer: [], more: false });
    if (isHeld(holder)) return refuse("document_not_in_use");
    const later = newerDocuments(state.given.reviewing)(piece.document);
    if (later === null) return accept({ historyRead: false, newer: [], more: false });
    const newer: NewerCopies["newer"][number][] = [];
    const compared: { readonly document: Id<string>; readonly by: Viewer }[] = [];
    let more = false;
    for (const document of later) {
      const found = viewer.document(document);
      if (found === null || found.capture === null) continue;
      more = newer.length === NEWER_COMPARED_MAX;
      if (more) break;
      const waited = await waitFor(viewer, piece, document);
      const by = new Viewer(state, ctx);
      const survives = survivalOf(by, piece, document, waited);
      compared.push({ document, by });
      newer.push({ document: found.held.document, capture: found.capture, survives, affected: affectedBy(survives) });
    }
    const now = new Viewer(state, ctx);
    if (
      seenPiece(now, asked) !== null &&
      isAsItWas(viewer, now, piece.document) &&
      compared.every(({ document, by }) => now.document(document) !== null && isAsItWas(by, now, document))
    )
      return accept({ historyRead: true, newer, more });
  }
}

export async function survivesIn(
  contents: Contents,
  ctx: CallContext,
  named: PieceNamed,
  document: Id<string>,
): Promise<Outcome<Survival, ContentUnknown | DocumentNotInUse | DocumentUnknown>> {
  const state = ContentState.of(contents);
  const judged = (viewer: Viewer): Outcome<Piece, ContentUnknown | DocumentNotInUse | DocumentUnknown> => {
    const seen = seenPiece(viewer, named);
    if (seen === null) return refuse("content_unknown");
    if (isHeld(seen.holder)) return refuse("document_not_in_use");
    return viewer.document(document) === null ? refuse("document_unknown") : accept(seen.piece);
  };
  const before = new Viewer(state, ctx);
  const asked = judged(before);
  if (!asked.ok) return asked;
  const waited = await waitFor(before, asked.value, document);
  const now = new Viewer(state, ctx);
  const read = judged(now);
  return read.ok ? accept(survivalOf(now, read.value, document, waited)) : read;
}
