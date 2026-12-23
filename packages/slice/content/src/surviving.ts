// Whether a passage stands in another document or reading, by its words alone: worked out at each asking, kept nowhere.
import type { Extent } from "@civicsmith/found-passages";
import { textStatesOf } from "@civicsmith/intake-acquisition";
import { type DocumentNotInUse, type DocumentUnknown, newerDocuments } from "@civicsmith/intake-capture";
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
import { partsAt } from "./making.ts";
import { accept, refuse } from "./outcome.ts";
import { keptWith, type Piece } from "./pieces.ts";
import { held, NO_FACTS, WHOLE } from "./places.ts";
import { seenPiece } from "./reads.ts";
import { rowsAt } from "./registers.ts";
import { isCurrent } from "./standing.ts";
import { ContentState } from "./state.ts";
import { NEWER_COMPARED_MAX, plain, SIMILAR_AT } from "./values.ts";
import { type Holder, Viewer } from "./viewer.ts";
import { gather, joined, type Part } from "./words.ts";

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
  readonly holds: (place: Extent) => boolean;
}

/** The other document's text as it is held now, to be asked of the place given or of the whole; or why there is none to
 *  look in. */
// canon:cs5gc8 — An undetermined answer names its cause, and keeps facts about the document apart from facts about the record
async function otherOf(viewer: Viewer, document: Id<string>, asked: Extent): Promise<Outcome<Other, SurvivalUntold>> {
  const { state, ctx } = viewer;
  const holder = viewer.document(document);
  if (holder === null || holder.capture === null) return refuse("there_unread");
  if (holder.heldFrom !== null) return refuse("there_held");
  const current = viewer.current(document);
  const holds = (place: Extent): boolean => held(place, current?.facts ?? NO_FACTS).ok;
  const { rows } = state.slots;
  if (current?.rows && rows !== null) {
    const read = async (place: Extent): Promise<readonly Part[] | null> => {
      const parts: Part[] = [];
      const taken = await rowsAt(rows, ctx, document, place, (part) => parts.push(part));
      return taken.ok ? parts : null;
    };
    const [all, there] = [await read(WHOLE), holds(asked) ? await read(asked) : null];
    if (all === null) return refuse("there_held");
    return accept({ isWhole: true, holds, at: (place) => (place === asked ? there : all) });
  }
  const [told] = textStatesOf(state.given.acquiring, ctx, [document]);
  switch (told?.state.text) {
    case "held":
      return refuse("there_held");
    case "reading":
      return refuse("there_being_read");
    case "not_read":
      return refuse("there_refused");
    case "read":
      if (current === null || current.chain === null) return refuse("there_without_text");
      return accept({
        isWhole: told.state.complete === "whole",
        holds,
        at: (place) => (holds(place) ? partsAt(state, ctx, document, place) : null),
      });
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
  if (one.size + other.size === 0) return 0;
  let common = 0;
  for (const [word, times] of one.words) common += Math.min(times, other.words.get(word) ?? 0);
  return Math.floor((2000 * common) / (one.size + other.size)) / 1000;
}

// ---- looking for the words ----

/** Whether what stands beside found words lets them be the same passage: for cells, that each is a whole cell; for any
 *  other text, that no word was cut. */
function isApart(beside: string | undefined, edge: string | undefined, isCells: boolean): boolean {
  if (beside === undefined || beside === "\n") return true;
  if (isCells) return beside === "\t";
  return !(/[\p{L}\p{N}]/u.test(beside) && edge !== undefined && /[\p{L}\p{N}]/u.test(edge));
}

const CELLS: readonly Extent["kind"][] = ["sheet-cell", "sheet-range", "doc-table"];

/** Where identical words stand in a text, by the place of the piece they begin in, or `null`. No more of the text is
 *  held at once than the words may stand across. */
// canon:e1dcb1 — That the extent exists in the newer capture signals a candidate, never that the passage is the same
function identicalIn(parts: Iterable<Part>, words: string, isCells: boolean): Extent | null {
  let text = "";
  let pieces: { readonly from: number; readonly place: Extent }[] = [];
  let looked = 0;
  const look = (isEnd: boolean): Extent | null => {
    for (let at = text.indexOf(words, looked); at >= 0; at = text.indexOf(words, at + 1)) {
      const end = at + words.length;
      // What follows is not known yet: it is looked at again once it is.
      if (end === text.length && !isEnd) {
        looked = at;
        return null;
      }
      if (isApart(text[at - 1], words[0], isCells) && isApart(text[end], words.at(-1), isCells))
        return pieces.findLast(({ from }) => from <= at)?.place ?? null;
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

/** The piece of a text most like the words, where one is like enough. */
function likestIn(
  other: Other,
  piece: Piece,
  words: string,
): { readonly at: Extent; readonly likeness: number } | null {
  const wanted = bagOf(words);
  const textOf = (parts: Iterable<Part>): string => {
    let text = "";
    for (const { before, part } of joined(parts)) text += before + part.text;
    return text;
  };
  const there = other.at(piece.place);
  let best = { at: piece.place, likeness: there === null ? 0 : likenessOf(wanted, bagOf(textOf(there))) };
  if (piece.place.kind !== "document")
    for (const part of other.at(WHOLE) ?? []) {
      const likeness = likenessOf(wanted, bagOf(part.text));
      if (likeness > best.likeness) best = { at: part.place, likeness };
    }
  return best.likeness >= SIMILAR_AT ? best : null;
}

const untold = (why: SurvivalUntold): Survival => ({ grade: "undetermined", why });

/** The words of a piece to look for, all of them, or why there are none. */
function wordsToFind(viewer: Viewer, piece: Piece): Outcome<string, "no_words" | "words_not_kept"> {
  if (piece.rests === "bytes" || piece.digest === null) return refuse("no_words");
  const kept = keptWith(viewer.state, piece);
  if (kept !== null) return accept(kept.words);
  const isRead = piece.rests !== "rows" && isCurrent(piece, viewer.current(piece.document));
  const parts = isRead ? partsAt(viewer.state, viewer.ctx, piece.document, piece.place) : null;
  return parts === null ? refuse("words_not_kept") : accept(gather(parts, Number.MAX_SAFE_INTEGER).head);
}

/** How a piece stands in another document's current reading. */
// canon:mvv1h5 — The relation between a cited passage and a newer capture is graded A, B, C, not found or undetermined
// canon:rqrw41 — The grade is computed from the text held for both captures, never from whether the extent still exists
// canon:xcncd6 — "Unaffected" is said only on positive evidence, and "not found" only where the newer text is held whole
export async function survivalOf(viewer: Viewer, piece: Piece, document: Id<string>): Promise<Survival> {
  if (piece.rests === "bytes" || piece.digest === null) return untold("no_words");
  const read = await otherOf(viewer, document, piece.place);
  if (!read.ok) return untold(read.code);
  const other = read.value;
  const there = other.at(piece.place);
  // By the digest, so that a passage longer than is kept is known for the same all the same.
  if (there !== null && gather(there, 0).digest === piece.digest) return { grade: "A" };
  const words = wordsToFind(viewer, piece);
  if (!words.ok) return untold(words.code);
  const same = identicalIn(other.at(WHOLE) ?? [], words.value, CELLS.includes(piece.place.kind));
  if (same !== null) return { grade: "B", at: plain(same) };
  const like = likestIn(other, piece, words.value);
  if (like !== null) return { grade: "C", at: plain(like.at), likeness: like.likeness };
  if (piece.rests === "typed") return untold("typed");
  if (other.isWhole) return { grade: "not_found" };
  return untold(other.holds(piece.place) ? "there_read_in_part" : "outside_there");
}

// ---- what is asked ----

const isHeld = (holder: Holder): boolean => holder.is === "document" && holder.heldFrom !== null;

// canon:vvqztt — Whether a cited passage survives into a newer capture is computed, never stored
// canon:pr6j14 — "No newer version" is said only where the version history was read
// canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
export async function newerCopiesOf(
  state: ContentState,
  ctx: CallContext,
  asked: PieceAsked,
): Promise<Outcome<NewerCopies, ContentUnknown | DocumentNotInUse>> {
  const viewer = new Viewer(state, ctx);
  const seen = seenPiece(viewer, asked);
  if (seen === null) return refuse("content_unknown");
  const { piece, holder } = seen;
  if (holder.is === "observation") return accept({ historyRead: true, newer: [], more: false });
  if (isHeld(holder)) return refuse("document_not_in_use");
  const later = newerDocuments(state.given.capturing)(piece.document);
  if (later === null) return accept({ historyRead: false, newer: [], more: false });
  const newer: NewerCopies["newer"][number][] = [];
  for (const document of later) {
    const found = viewer.document(document);
    if (found === null || found.capture === null) continue;
    if (newer.length === NEWER_COMPARED_MAX) return accept({ historyRead: true, newer, more: true });
    const survives = await survivalOf(viewer, piece, document);
    newer.push({ document: found.held.document, capture: found.capture, survives, affected: affectedBy(survives) });
  }
  return accept({ historyRead: true, newer, more: false });
}

export async function survivesIn(
  contents: Contents,
  ctx: CallContext,
  named: PieceNamed,
  document: Id<string>,
): Promise<Outcome<Survival, ContentUnknown | DocumentNotInUse | DocumentUnknown>> {
  const viewer = new Viewer(ContentState.of(contents), ctx);
  const seen = seenPiece(viewer, named);
  if (seen === null) return refuse("content_unknown");
  if (isHeld(seen.holder)) return refuse("document_not_in_use");
  if (viewer.document(document) === null) return refuse("document_unknown");
  return accept(await survivalOf(viewer, seen.piece, document));
}
