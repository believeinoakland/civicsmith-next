// The words of a piece, as they stood when it was made, and the piece as the packages that cite it are given it.
import type { Id } from "@civicsmith/kernel-grammar";
import type { Content, ContentWords } from "../contract.ts";
import { partsAt } from "./making.ts";
import { keptWith, type Piece } from "./pieces.ts";
import { isCurrent } from "./standing.ts";
import type { ContentState } from "./state.ts";
import { KEPT_WORDS_MAX } from "./values.ts";
import type { Holder, Viewer } from "./viewer.ts";
import { cutTo, type Gathered, gather } from "./words.ts";

/** The words kept with a piece that always has some, as an account or a typing. */
export function wordsKept(state: ContentState, document: Id<string>, address: string): string {
  const kept = keptWith(state, { document, address: address as Piece["address"] });
  if (kept === null) throw new TypeError("content: the words of an account or a typing are not kept");
  return kept.words;
}

/** The words of a piece longer than is kept, at most so many characters of them, from the document's current reading;
 *  `null` where that gives them otherwise than they were when it was made. They are held to the piece's digest whichever
 *  reading that is, since another may have the same steps, and more pages of one land in place. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export function readOn(viewer: Viewer, piece: Piece, most: number): Gathered | null {
  const { rests, digest, document, place } = piece;
  if ((rests !== "reading" && rests !== "picture") || !isCurrent(piece, viewer.current(document))) return null;
  const parts = partsAt(viewer.state, viewer.ctx, document, place);
  const read = parts === null ? null : gather(parts, place, most);
  return read?.digest === digest ? read : null;
}

/** Whether more stands at a piece's place than was read, or may: of a piece whose words its document's current reading
 *  gives, as that is now, since a picture read later settles it under the same chain; of any other as it was when it was
 *  made, for a page read later under the same chain gives words that the piece lacks. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function isReadInPart(viewer: Viewer, piece: Piece): boolean {
  const { rests, document, place, readInPart } = piece;
  if ((rests !== "reading" && rests !== "picture") || !isCurrent(piece, viewer.current(document))) return readInPart;
  const parts = partsAt(viewer.state, viewer.ctx, document, place);
  const isNow = parts === null ? readInPart : parts.read !== "whole";
  return parts === null || isNow === readInPart || gather(parts, place, 0).digest === piece.digest ? isNow : readInPart;
}

/** A piece's words, at most so many characters of them, or why there are none. Those of one longer than is kept are
 *  read from the document's current reading while that gives them as they were. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function wordsOf(viewer: Viewer, piece: Piece, holder: Holder, most: number = KEPT_WORDS_MAX): ContentWords {
  const { digest, rests, characters } = piece;
  if (holder.is === "document" && holder.heldFrom !== null) return { words: null, why: "held" };
  if (rests === "bytes") return { words: null, why: "cited_as_itself" };
  if (digest === null) return { words: null, why: isReadInPart(viewer, piece) ? "not_read" : "no_text" };
  if (holder.is === "document" && viewer.isKept(piece.document, piece.place))
    return { words: null, why: "held", membersOnly: true };
  const kept = keptWith(viewer.state, piece);
  if (kept !== null) return { ...cutTo(kept.words, kept.stretches, most), digest, whole: characters <= most };
  const read = readOn(viewer, piece, most);
  if (read === null) return { words: null, why: "not_kept", digest };
  return { words: read.head, stretches: read.stretches, digest, whole: false };
}

/** A piece as a package that cites it is given it. */
export function contentOf(viewer: Viewer, piece: Piece, holder: Holder): Content {
  const { address, document, capture, place, canon, chain, stale, unchecked, wider } = piece;
  const current = isCurrent(piece, holder.is === "observation" ? null : viewer.current(document));
  return {
    address,
    document,
    capture,
    place,
    canonical: canon,
    chain,
    text: wordsOf(viewer, piece, holder),
    readInPart: isReadInPart(viewer, piece),
    wordsWider: wider,
    stale,
    current,
    earlierSince: current ? null : piece.staleSince,
    withdrawn: holder.is === "observation" && holder.withdrawn,
    unchecked,
    useLimit: holder.is === "document" ? holder.useLimit : null,
  };
}
