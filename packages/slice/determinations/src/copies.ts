// Whether the pieces that a determination and the harm under it name still stand in the newer copies of their document.
// No feed tells here that a document was captured anew, so a round of the consumer asks it of each piece, and keeps the
// answer for each pairing of a piece and a copy. A comparison waits, so it is made before the transaction that keeps it.
import { canonicalJson, type Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { affectedBy, type PieceNamed, survivesIn } from "@civicsmith/slice-content";
import type * as C from "../contract.ts";
import { newerCopies, pieceKey } from "./evidence.ts";
import type { Eyes } from "./eyes.ts";
import {
  type ConsequenceKept,
  type ConsequenceStated,
  consequenceKept,
  copiesKnown,
  type DeterminationKept,
  type DeterminationStated,
  determinationKept,
  type Pinned,
  statementsOn,
  supersededBy,
} from "./kept.ts";
import { copiesSettled, NONE_SETTLED } from "./shown.ts";
import { harmReadUnder } from "./standing.ts";
import { runIn, type State } from "./state.ts";
import { IN_COPY, STOOD } from "./tables.ts";
import { written } from "./values.ts";

const inEvidence = (given: readonly C.Evidence[]): readonly PieceNamed[] =>
  given.flatMap((one) => ("piece" in one ? [one.piece] : []));
/** The pieces a determination states. */
export const piecesOfOwn = ({ shownBy, norms, causeShownBy }: DeterminationStated): readonly PieceNamed[] => [
  ...shownBy,
  ...norms.flatMap(({ rows }) =>
    rows.flatMap(({ requires, did }) => [requires, ...(did !== null && "piece" in did ? [did.piece] : [])]),
  ),
  ...inEvidence(causeShownBy ?? []),
];
/** The pieces a part of a harm states. */
export const piecesStated = ({ affected, extent }: ConsequenceStated): readonly PieceNamed[] => [
  ...(affected.is === "person" && affected.named !== null ? [affected.named.in] : []),
  ...(extent.state === "assessed" ? inEvidence(extent.restsOn) : []),
];
const piecesOfPart = (state: State, part: ConsequenceKept): readonly PieceNamed[] => [
  ...piecesStated(part),
  ...statementsOn(state, part.consequence).flatMap(({ shownBy }) => inEvidence(shownBy)),
];
type Named = { readonly about: string; readonly piece: PieceNamed };
const keyOf = ({ about, piece }: Named): string => canonicalJson([about, piece.document, piece.address]);
/** Every piece looked at with a determination, once for what names it: its own, unless another took its place; and those
 *  of the harm read under it. */
function namedWith(state: State, kept: DeterminationKept): ReadonlyMap<string, Named> {
  const own = supersededBy(state, kept.determination) === null ? piecesOfOwn(kept) : [];
  const named = [
    ...own.map((piece) => ({ about: kept.determination as string, piece })),
    ...harmReadUnder(state, kept).flatMap((part) =>
      piecesOfPart(state, part).map((piece) => ({ about: part.consequence as string, piece })),
    ),
  ];
  return new Map(named.map((one) => [keyOf(one), one]));
}

export type Compared = Named & { readonly copy: string; readonly stands: boolean | null };
/** Compares the pieces of a determination and its harm with every newer copy of each one's document that no look settled,
 *  up to so many, and says whether that was all of them: the newest of all may be one that a reader doesn't see. A
 *  pairing is compared once, or again at each round while it can't be told. */
// canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
export async function compared(
  state: State,
  determination: string,
  began: Instant,
  most: number,
): Promise<{ readonly found: readonly Compared[]; readonly isAll: boolean }> {
  const kept = determinationKept(state, determination);
  const found: Compared[] = [];
  for (const { about, piece } of kept === null ? [] : namedWith(state, kept).values()) {
    const { known, gone } = copiesKnown(state, about, pieceKey(piece)) ?? NONE_SETTLED;
    const settled = new Set([...known, ...gone]);
    for (const copy of (newerCopies(state, piece.document) ?? []).filter((one) => !settled.has(one))) {
      const row = state.row(
        sql`SELECT stands, at FROM ${IN_COPY} WHERE about = ${about} AND document = ${piece.document} AND address = ${piece.address} AND copy = ${copy}`,
      );
      if (row !== null && (row.stands !== null || String(row.at) >= began)) continue;
      if (found.length === most) return { found, isAll: false };
      const { contents, whole } = state.given;
      const survives = await survivesIn(contents, whole(), piece, copy);
      // One removed since is no copy to tell of.
      if (!survives.ok && survives.code === "document_unknown") continue;
      const becomes = survives.ok ? affectedBy(survives.value) : "undetermined";
      found.push({ about, piece, copy, stands: becomes === "undetermined" ? null : becomes === "unaffected" });
    }
  }
  return { found, isAll: true };
}
/** Keeps what was found, but of a piece that is named no more, as where it named a person who was expunged meanwhile. */
export function keepCompared(state: State, tx: Transaction, kept: DeterminationKept, found: readonly Compared[]): void {
  const named = found.length === 0 ? null : namedWith(state, kept);
  for (const { about, piece, copy, stands } of found.filter((one) => named?.has(keyOf(one))))
    runIn(
      tx,
      sql`INSERT INTO ${IN_COPY} (about, document, address, copy, stands, at) VALUES (${about}, ${piece.document}, ${piece.address}, ${copy}, ${stands === null ? null : Number(stands)}, ${state.instant()}) ON CONFLICT (about, document, address, copy) DO UPDATE SET stands = excluded.stands, at = excluded.at`,
    );
}

// ---- what a look settles ----

/** What a member who looks again pins of every piece that a determination and its harm name: the copies settled before,
 *  and each by which they were told that the piece is gone. Any other stays to be told of. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export function copiesAtLook(eyes: Eyes, kept: DeterminationKept): ReadonlyMap<string, readonly Pinned[]> {
  const pins = new Map<string, Pinned[]>();
  for (const { about, piece } of namedWith(eyes.state, kept).values()) {
    const name = pieceKey(piece);
    const pin = written(copiesSettled(eyes, about, name));
    pins.set(about, [...(pins.get(about) ?? []), { what: "piece", name, pin }]);
  }
  return pins;
}
/** Takes out what is kept of the pieces that a part of a harm names no more, once the person one named was expunged. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function forgetUnnamed(state: State, tx: Transaction, consequence: string): void {
  const part = consequenceKept(state, consequence);
  const named = new Set(part === null ? [] : piecesOfPart(state, part).map(pieceKey));
  for (const { document, address } of state.rows(
    sql`SELECT document, address FROM ${IN_COPY} WHERE about = ${consequence}`,
  ))
    if (!named.has(pieceKey({ document: String(document), address: String(address) })))
      runIn(
        tx,
        sql`DELETE FROM ${IN_COPY} WHERE about = ${consequence} AND document = ${String(document)} AND address = ${String(address)}`,
      );
  for (const { name } of state.rows(
    sql`SELECT DISTINCT name FROM ${STOOD} WHERE about = ${consequence} AND what = 'piece'`,
  ))
    if (!named.has(String(name)))
      runIn(tx, sql`DELETE FROM ${STOOD} WHERE about = ${consequence} AND what = 'piece' AND name = ${String(name)}`);
}
