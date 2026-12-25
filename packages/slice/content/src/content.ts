// The words of a piece, as they stood when it was made, and the piece as the packages that cite it are given it.
import type { Id } from "@civicsmith/kernel-grammar";
import type { Content, ContentWords } from "../contract.ts";
import { partsAt } from "./making.ts";
import { keptWith, type Piece } from "./pieces.ts";
import { isCurrent } from "./standing.ts";
import type { ContentState } from "./state.ts";
import { KEPT_WORDS_MAX } from "./values.ts";
import type { Holder, Viewer } from "./viewer.ts";
import { cutTo, gather, type Part } from "./words.ts";

/** The words kept with a piece that always has some, as an account or a typing. */
export function wordsKept(state: ContentState, document: Id<string>, address: string): string {
  const kept = keptWith(state, { document, address: address as Piece["address"] });
  if (kept === null) throw new TypeError("content: the words of an account or a typing are not kept");
  return kept.words;
}

/** The pieces of the words of one longer than is kept, from the document's current reading; `null` where that is not the
 *  one it was made from. Another reading by the same steps may have other words, so those of any but that very reading
 *  are held to the piece's digest. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export function readOn(viewer: Viewer, piece: Piece): Iterable<Part> | null {
  const { rests, reading, digest, document, place } = piece;
  const current = viewer.current(document);
  if ((rests !== "reading" && rests !== "picture") || !isCurrent(piece, current)) return null;
  const parts = partsAt(viewer.state, viewer.ctx, document, place);
  if (parts === null || (rests === "reading" && current?.reading === reading)) return parts;
  return gather(parts, place, 0).digest === digest ? parts : null;
}

/** Whether more stands at a piece's place than was read, or may: of a piece of its document's current reading as that
 *  is now, since a picture read later settles it under the same chain; of any other as it was when it was made. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function isReadInPart(viewer: Viewer, piece: Piece): boolean {
  const { rests, document, place, readInPart } = piece;
  if ((rests !== "reading" && rests !== "picture") || !isCurrent(piece, viewer.current(document))) return readInPart;
  return (partsAt(viewer.state, viewer.ctx, document, place)?.read ?? (readInPart ? "in_part" : "whole")) !== "whole";
}

/** A piece's words, at most so many characters of them, or why there are none. Those of one longer than is kept are
 *  read from the document's current reading while that is the one it was made from. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export function wordsOf(viewer: Viewer, piece: Piece, holder: Holder, most: number = KEPT_WORDS_MAX): ContentWords {
  const { digest, rests, characters, place } = piece;
  if (holder.is === "document" && holder.heldFrom !== null) return { words: null, why: "held" };
  if (rests === "bytes") return { words: null, why: "cited_as_itself" };
  if (digest === null) return { words: null, why: isReadInPart(viewer, piece) ? "not_read" : "no_text" };
  const kept = keptWith(viewer.state, piece);
  if (kept !== null) return { ...cutTo(kept.words, kept.stretches, most), digest, whole: characters <= most };
  const parts = readOn(viewer, piece);
  if (parts === null) return { words: null, why: "not_kept", digest };
  const { head, stretches } = gather(firstOf(parts, most), place, most);
  return { words: head, stretches, digest, whole: false };
}

/** As many of the pieces as hold so many characters, so that no more of a long text is read than is shown. */
function* firstOf<T extends { readonly text: string }>(parts: Iterable<T>, most: number): Generator<T> {
  let given = 0;
  for (const part of parts) {
    if (given > most) return;
    given += part.text.length;
    yield part;
  }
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
