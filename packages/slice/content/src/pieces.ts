// A piece of content as its row holds it: made or found at its address, never written again.
import type { UnitKind } from "@civicsmith/found-formats";
import { type CanonicalExtent, type ContentAddress, contentAddress, type Extent } from "@civicsmith/found-passages";
import type { CanonicalChain, ChainKind } from "@civicsmith/found-text-chain";
import { type Id, type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { BoundUntold, MadeBy, WordStretch } from "../contract.ts";
import { capOf, chainFrom, howOf } from "./chains.ts";
import { keyOf } from "./places.ts";
import { add, type ContentState, runIn } from "./state.ts";
import { PIECE, STALE } from "./tables.ts";
import { bit, idOf, isSet, json, jsonOrNull, KEPT_WORDS_MAX, textOrNull, written, writtenOrNull } from "./values.ts";
import { type Gathered, storedStretches, stretchesFrom } from "./words.ts";

/** What a piece's text rests on: the document's reading; the reading of a picture beside its text; the rows of a
 *  register's kept file; a member's typing; a member's own account; or nothing, being cited as its bytes. */
export type Rests = "reading" | "picture" | "rows" | "typed" | "own" | "bytes";

export interface Piece {
  readonly document: Id<string>;
  readonly address: ContentAddress;
  readonly capture: Sha256Hex;
  readonly place: Extent;
  readonly canon: CanonicalExtent;
  readonly rests: Rests;
  readonly chain: CanonicalChain | null;
  readonly how: ChainKind | null;
  readonly part: UnitKind | null;
  readonly hidden: boolean;
  readonly machineRead: boolean;
  readonly madeBy: MadeBy;
  readonly unchecked: BoundUntold | null;
  readonly characters: number;
  readonly digest: Sha256Hex | null;
  /** The reading its words were taken from, `null` where they are of none. */
  readonly reading: string | null;
  /** Whether its words are those of a part wider than its place. */
  readonly wider: boolean;
  /** Whether more stood at its place than was read, or may have, when it was made. */
  readonly readInPart: boolean;
  /** The words of the pages its text is of, as they stood then: see `PagesRead`. */
  readonly pages: PagesRead;
  readonly stale: boolean;
  /** When its document last ceased to be read as it is of, `null` where it never did. */
  readonly staleSince: Instant | null;
}

/** Pages of a document, each with the digest of all its words, so that of two pieces it can be told whether the words of
 *  a page were the same when each was made, since pages land one by one under one chain. `null` for a piece that lies on
 *  no page, whose reading tells it, and for one longer than is kept, which nobody attests. */
export type PagesRead = readonly (readonly [page: number, digest: Sha256Hex])[] | null;

/** The words kept with a piece, `null` where there are more than are kept, or none. Of a register's kept file, which is
 *  never read again, the first of them are kept however many there are. */
export type Kept = { readonly words: string; readonly stretches: readonly WordStretch[] } | null;

export const pieceOf = (row: Row): Piece => ({
  document: idOf(row.document),
  address: String(row.address) as ContentAddress,
  capture: String(row.capture) as Sha256Hex,
  place: json<Extent>(row.place),
  canon: String(row.canon) as CanonicalExtent,
  rests: String(row.rests) as Rests,
  chain: textOrNull<CanonicalChain>(row.chain),
  how: textOrNull<ChainKind>(row.how),
  part: textOrNull<UnitKind>(row.part),
  hidden: isSet(row.hidden),
  machineRead: isSet(row.machine),
  madeBy: String(row.made_by) as MadeBy,
  unchecked: jsonOrNull<BoundUntold>(row.unchecked),
  characters: Number(row.characters),
  digest: textOrNull<Sha256Hex>(row.digest),
  reading: textOrNull(row.reading),
  wider: isSet(row.wider),
  readInPart: isSet(row.in_part),
  pages: jsonOrNull<PagesRead>(row.pages),
  stale: row.stale_at !== null,
  staleSince: textOrNull<Instant>(row.stale_at),
});

/** The piece of an address in a document, whoever asks, or `null`. */
export function pieceAt(state: ContentState, document: string, address: string): Piece | null {
  const row = state.row(
    sql`SELECT p.document, p.address, p.capture, p.place, p.canon, p.rests, p.chain, p.how, p.part, p.hidden, p.machine, p.made_by, p.unchecked, p.characters, p.digest, p.reading, p.wider, p.in_part, p.pages, s.at AS stale_at FROM ${PIECE} p LEFT JOIN ${STALE} s ON s.document = p.document AND s.address = p.address WHERE p.document = ${document} AND p.address = ${address}`,
  );
  return row === null ? null : pieceOf(row);
}

/** The words kept with a piece. */
export function keptWith(state: ContentState, { document, address }: Pick<Piece, "document" | "address">): Kept {
  const row = state.row(
    sql`SELECT words, stretches FROM ${PIECE} WHERE document = ${document} AND address = ${address}`,
  );
  return row === null || row.words === null
    ? null
    : { words: String(row.words), stretches: stretchesFrom(row.stretches) };
}

/** A piece to be made or found: what its address is taken over, and what is kept with it. */
export interface Making {
  readonly document: Id<string>;
  readonly capture: Sha256Hex;
  readonly place: Extent;
  readonly rests: Rests;
  readonly chain: CanonicalChain | null;
  readonly unchecked: BoundUntold | null;
  readonly order: string;
  /** The reading its words are taken from, `null` where they are of none. */
  readonly reading: string | null;
  /** Whether more stands at its place than was read, or may; left out where no reading gives its words. */
  readonly readInPart?: boolean;
  /** The words of the pages its text is of; left out where it is of none. */
  readonly pages?: PagesRead;
}

// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
export const addressOf = ({ capture, place, chain }: Pick<Making, "capture" | "place" | "chain">): ContentAddress =>
  contentAddress(capture, place, chain, sha256);

/** Makes a piece in the caller's transaction, or finds the one that stands at its address, as it was first made. Its
 *  place reads as the reader that knows the document writes it, where the place is one of its units. */
// canon:rg6180 — Content comes into being on the first reference to it; searching creates none
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export function makePiece(tx: Transaction, making: Making, gathered: Gathered, madeBy: MadeBy): ContentAddress {
  const address = addressOf(making);
  const [found] = runIn(
    tx,
    sql`SELECT address FROM ${PIECE} WHERE document = ${making.document} AND address = ${address}`,
  );
  if (found !== undefined) return address;
  const { rests, chain, unchecked } = making;
  const place = gathered.ref === null ? making.place : { ...making.place, ref: gathered.ref };
  const steps = chainFrom(chain);
  const cap = capOf(rests, steps, place);
  const isKept = gathered.characters > 0 && (gathered.characters <= KEPT_WORDS_MAX || rests === "rows");
  add(tx, PIECE, {
    document: making.document,
    address,
    capture: making.capture,
    place: written(place),
    place_kind: place.kind,
    canon: keyOf(place),
    place_order: making.order,
    rests,
    chain,
    how: howOf(steps, place),
    cap: cap.cap === "letter" ? cap.letter : cap.cap,
    part: gathered.part,
    hidden: bit(gathered.hidden),
    machine: bit(gathered.machineRead),
    made_by: madeBy,
    unchecked: writtenOrNull(unchecked),
    characters: gathered.characters,
    digest: gathered.digest,
    reading: making.reading,
    wider: bit(gathered.wider),
    in_part: bit(making.readInPart === true),
    pages: writtenOrNull(making.pages),
    words: isKept ? gathered.head : null,
    stretches: isKept ? storedStretches(gathered.stretches) : null,
  });
  return address;
}
