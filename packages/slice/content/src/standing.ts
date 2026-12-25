// What a piece is worth to whoever cites it, and the piece as it is told: worked out from the document, the chain and
// the attestations at each asking, and kept nowhere.
import { citedAs, type Extent, extentCovers } from "@civicsmith/found-passages";
import type { CanonicalChain } from "@civicsmith/found-text-chain";
import { type GradeLetter, type Instant, weakerGrade } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { Bound } from "@civicsmith/slice-basis";
import type { AttestationId, AttestationShown, ContentShown, ContentStanding, Withdrawn } from "../contract.ts";
import { capOf, chainFrom, chainShown } from "./chains.ts";
import { isReadInPart } from "./content.ts";
import type { PagesRead, Piece, Rests } from "./pieces.ts";
import { asText, keyOf } from "./places.ts";
import type { ContentState } from "./state.ts";
import { ATTESTATION, ATTESTATION_STALE, ATTESTATION_WITHDRAWN, PIECE } from "./tables.ts";
import { isSet, json, jsonOrNull, plain, textOrNull } from "./values.ts";
import type { Current, Holder, Viewer } from "./viewer.ts";

// ---- attestations ----

export interface Attested {
  readonly id: AttestationId;
  readonly document: string;
  readonly address: string;
  readonly place: Extent;
  readonly rests: Rests;
  readonly chain: CanonicalChain | null;
  /** The reading, and the words of the pages, of the piece it was made of. */
  readonly reading: string | null;
  readonly pages: PagesRead;
  readonly by: Actor;
  readonly at: Instant;
  readonly compared: string;
  readonly stale: boolean;
  readonly withdrawn: Withdrawn | null;
}

const attestedOf = (row: Row): Attested => ({
  id: String(row.id) as AttestationId,
  document: String(row.document),
  address: String(row.address),
  place: json<Extent>(row.place),
  rests: String(row.rests) as Rests,
  chain: textOrNull<CanonicalChain>(row.chain),
  reading: textOrNull(row.reading),
  pages: jsonOrNull<PagesRead>(row.pages),
  by: String(row.by_member) as Actor,
  at: String(row.at) as Instant,
  compared: String(row.compared),
  stale: isSet(row.stale),
  withdrawn: withdrawnOf(row),
});

/** When and why something was taken back, as its row joined to the withdrawal has it. */
export const withdrawnOf = (row: Row): Withdrawn | null =>
  row.withdrawn_at === null || row.withdrawn_at === undefined
    ? null
    : { at: String(row.withdrawn_at) as Instant, reason: String(row.withdrawn_reason) };

/** The attestations made of a document's text, oldest first, whoever asks. */
export const attestationsOf = (state: ContentState, document: string): readonly Attested[] =>
  state
    .rows(
      sql`SELECT a.*, p.reading, p.pages, s.at IS NOT NULL AS stale, w.at AS withdrawn_at, w.reason AS withdrawn_reason FROM ${ATTESTATION} a JOIN ${PIECE} p ON p.document = a.document AND p.address = a.address LEFT JOIN ${ATTESTATION_STALE} s ON s.id = a.id LEFT JOIN ${ATTESTATION_WITHDRAWN} w ON w.id = a.id WHERE a.document = ${document} ORDER BY a.write_order`,
    )
    .map(attestedOf);

export const attestedAs = (state: ContentState, attestation: string): Attested | null => {
  const row = state.row(
    sql`SELECT a.*, p.reading, p.pages, s.at IS NOT NULL AS stale, w.at AS withdrawn_at, w.reason AS withdrawn_reason FROM ${ATTESTATION} a JOIN ${PIECE} p ON p.document = a.document AND p.address = a.address LEFT JOIN ${ATTESTATION_STALE} s ON s.id = a.id LEFT JOIN ${ATTESTATION_WITHDRAWN} w ON w.id = a.id WHERE a.id = ${attestation}`,
  );
  return row === null ? null : attestedOf(row);
};

export const attestationStands = ({ stale, withdrawn }: Attested): boolean => !stale && withdrawn === null;

/** Whether an attestation bears on a piece, standing or not: it is of the same text, over a place that has any of the
 *  piece's in it. One of a typing is of that typing alone. */
// canon:mqvx9r — An attestation of the machine text does not raise a typing, nor a typing's attestation the machine text
function isOfText(attested: Attested, piece: Piece): boolean {
  if (attested.rests !== piece.rests || attested.chain !== piece.chain) return false;
  return piece.rests !== "typed" || attested.address === piece.address;
}

/** Whether the words an attestation speaks for are those a piece within its place was read from: for a piece of a page,
 *  that the page had the same words, since pages are read again one by one under one chain; for any other part of a
 *  document's text, that both are of one reading. */
// canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
function isOfWords(attested: Attested, { address, rests, place, pages, reading }: Piece): boolean {
  if (attested.address === address || rests !== "reading") return true;
  if (place.kind !== "pdf-page") return attested.reading === reading;
  const [, digest] = pages?.[0] ?? [];
  return digest !== undefined && attested.pages?.some((one) => one[0] === place.page && one[1] === digest) === true;
}

/** Whether an attestation's place holds the whole of a piece of the same text. */
// canon:6k9gjx — Nothing outside an attested extent inherits the attestation
const isOver = (attested: Attested, piece: Piece): boolean =>
  isOfText(attested, piece) && extentCovers(attested.place, piece.place) && isOfWords(attested, piece);

const isCovered = (attestations: readonly Attested[], piece: Piece): boolean =>
  attestations.some((one) => attestationStands(one) && isOver(one, piece));

export const attestationShown = (attested: Attested, piece: Piece): AttestationShown => ({
  attestation: attested.id,
  by: attested.by,
  at: attested.at,
  place: plain(attested.place),
  compared: attested.compared,
  stale: attested.stale,
  withdrawn: attested.withdrawn,
  covers: isOver(attested, piece),
});

/** The attestations that bear on a piece: those of its text whose place holds it, or lies in it, and those made of it. */
export const bearing = (attestations: readonly Attested[], piece: Piece): readonly AttestationShown[] =>
  attestations
    .filter(
      (one) =>
        one.address === piece.address ||
        (isOfText(one, piece) && (extentCovers(one.place, piece.place) || extentCovers(piece.place, one.place))),
    )
    .map((one) => attestationShown(one, piece));

// ---- how far a piece stands ----

/** Whether a piece's text is that of its document's current reading, or rests on none. */
// canon:10xrxj — Reading a capture again under a different chain yields new content, and the earlier is marked stale
export function isCurrent(piece: Piece, current: Current | null): boolean {
  if (piece.rests === "typed" || piece.rests === "own" || piece.rests === "bytes") return true;
  if (current === null) return false;
  if (piece.rests === "rows") return current.rows;
  if (piece.rests === "picture")
    return piece.place.kind === "image" && current.pictures.get(keyOf(asText(piece.place))) === piece.chain;
  return !current.rows && current.chain === piece.chain;
}

const letter = (one: GradeLetter): { readonly scale: "capture"; readonly letter: GradeLetter } => ({
  scale: "capture",
  letter: one,
});
export const weaker = (one: GradeLetter, other: GradeLetter): GradeLetter =>
  weakerGrade(letter(one), letter(other)).letter;

/** What bounds a letter claimed on a piece of a document: how well its bytes are established, and its text's fidelity,
 *  or the member's word for it where an attestation covers it and is worth more. */
// canon:z92465 — A leg citing content may claim no more than the weaker of the capture grade and the derivation cap
// canon:ccv46r — A covering attestation raises what a leg citing that extent may claim to B, never to A
// canon:qdr5q5 — OCR never raises a capture grade
export function boundsOf(
  piece: Piece,
  document: GradeLetter,
  attestations: readonly Attested[],
): { readonly bounds: readonly Bound[]; readonly attested: boolean } {
  const cap = capOf(piece.rests, chainFrom(piece.chain), piece.place);
  const capture: Bound = { kind: "document_capture", letter: document };
  if (cap.cap === "does_not_apply") return { bounds: [capture], attested: false };
  const attested = isCovered(attestations, piece);
  const measured = cap.cap === "letter" ? cap.letter : null;
  const isRaised = attested && measured !== "A" && measured !== "B";
  return {
    bounds: [
      capture,
      isRaised ? { kind: "attested_text", letter: "B" } : { kind: "text_derivation", letter: measured },
    ],
    attested,
  };
}

/** The weakest of what bounds a letter, `null` where one of them is undetermined. */
// canon:xxh3eq — There is no third scale: fidelity bounds the capture grade as its weakest link
const weakest = (bounds: readonly Bound[]): GradeLetter | null =>
  bounds.reduce<GradeLetter | null>(
    (so, bound) => (so === null || bound.letter === null ? null : weaker(so, bound.letter)),
    "A",
  );

function standingOf(piece: Piece, holder: Holder, attestations: readonly Attested[]): ContentStanding {
  const cap = capOf(piece.rests, chainFrom(piece.chain), piece.place);
  // canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
  if (holder.is === "observation")
    return { axis: "testimony", document: null, cap, attested: false, mayClaim: holder.withdrawn ? null : "D" };
  const { bounds, attested } = boundsOf(piece, holder.grade.letter, attestations);
  return { axis: "capture", document: holder.grade, cap, attested, mayClaim: weakest(bounds) };
}

/** A piece as it is told to a call that sees what holds it. */
export function shownPiece(
  viewer: Viewer,
  piece: Piece,
  holder: Holder,
  attestations: readonly Attested[] = attestationsOf(viewer.state, piece.document),
): ContentShown {
  const { document, address, capture, place, part, hidden, how, machineRead, madeBy, stale, unchecked, wider } = piece;
  return {
    address,
    document: document as ContentShown["document"],
    capture,
    place: plain(place),
    citedAs: citedAs(place),
    part,
    hidden,
    readInPart: isReadInPart(viewer, piece),
    wordsWider: wider,
    chain: chainShown(chainFrom(piece.chain)),
    how,
    machineRead,
    typed: piece.rests === "typed",
    madeBy,
    stale,
    current: isCurrent(piece, piece.rests === "own" ? null : viewer.current(document)),
    withdrawn: holder.is === "observation" ? withdrawnOf(holder.row) : null,
    unchecked,
    standing: standingOf(piece, holder, attestations),
    useLimit: holder.is === "document" ? holder.useLimit : null,
    heldFrom: holder.is === "document" ? holder.heldFrom : null,
  };
}
