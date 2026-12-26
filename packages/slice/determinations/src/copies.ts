// Whether the pieces that a determination and the harm under it name still stand in the newest copy of their document.
// No feed tells here that a document was captured anew, so a round of the consumer asks it of each piece, and keeps the
// answer for each pairing of a piece and a copy. A comparison waits, so it is made before the transaction that keeps it.
import { canonicalJson, type Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { affectedBy, type PieceNamed, survivesIn } from "@civicsmith/slice-content";
import type * as C from "../contract.ts";
import { newestCopy, pieceKey } from "./evidence.ts";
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
/** Compares the pieces of a determination and its harm with the newest copy of each one's document, up to so many, and
 *  says whether that was all of them. A pairing is compared once, or again at each round while it can't be told. */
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
    const copy = await newestCopy(state, piece);
    if (copy === null) continue;
    const row = state.row(
      sql`SELECT stands, at FROM ${IN_COPY} WHERE about = ${about} AND document = ${piece.document} AND address = ${piece.address} AND copy = ${copy}`,
    );
    if (row !== null && (row.stands !== null || String(row.at) >= began)) continue;
    if (found.length === most) return { found, isAll: false };
    const { contents, whole } = state.given;
    const survives = await survivesIn(contents, whole(), piece, copy);
    const becomes = survives.ok ? affectedBy(survives.value) : "undetermined";
    found.push({ about, piece, copy, stands: becomes === "undetermined" ? null : becomes === "unaffected" });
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

/** What a member who looks again pins of every piece that a determination and its harm name: the copies known before, and
 *  each that was compared since. One that came and wasn't compared yet stays to be told of, since the look couldn't
 *  show it. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
export function copiesAtLook(state: State, kept: DeterminationKept): ReadonlyMap<string, readonly Pinned[]> {
  const pins = new Map<string, Pinned[]>();
  for (const { about, piece } of namedWith(state, kept).values()) {
    const name = pieceKey(piece);
    const compared = state
      .rows(
        sql`SELECT copy FROM ${IN_COPY} WHERE about = ${about} AND document = ${piece.document} AND address = ${piece.address} AND stands IS NOT NULL`,
      )
      .map(({ copy }) => String(copy));
    const copies = new Set([...(copiesKnown(state, about, name) ?? []), ...compared]);
    pins.set(about, [...(pins.get(about) ?? []), { what: "piece", name, pin: written([...copies].sort()) }]);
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
