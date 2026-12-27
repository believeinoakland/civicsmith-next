// Whether the pieces that a determination names still stand in the newer copies of their document.
// No feed tells here that a document was captured anew, so a round of the consumer asks it of each piece, and keeps the
// answer for each pairing of a piece and a copy. A comparison waits, so it is made before the transaction that keeps it.
import { canonicalJson, type Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { affectedBy, type PieceNamed, survivesIn } from "@civicsmith/slice-content";
import type * as C from "../contract.ts";
import { newerCopies, pieceKey } from "./evidence.ts";
import type { Eyes } from "./eyes.ts";
import {
  copiesKnown,
  type DeterminationKept,
  type DeterminationStated,
  determinationKept,
  type Pinned,
  supersededBy,
} from "./kept.ts";
import { copiesSettled, NONE_SETTLED } from "./shown.ts";
import { runIn, type State } from "./state.ts";
import { IN_COPY } from "./tables.ts";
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
type Named = { readonly about: string; readonly piece: PieceNamed };
const keyOf = ({ about, piece }: Named): string => canonicalJson([about, piece.document, piece.address]);
/** Every piece looked at with a determination, once for what names it: none, once another took its
 *  place. */
function namedWith(state: State, kept: DeterminationKept): ReadonlyMap<string, Named> {
  const own = supersededBy(state, kept.determination) === null ? piecesOfOwn(kept) : [];
  const named = own.map((piece) => ({ about: kept.determination as string, piece }));
  return new Map(named.map((one) => [keyOf(one), one]));
}

export type Compared = Named & { readonly copy: string; readonly stands: boolean | null };
/** Compares the pieces of a determination with every newer copy of each one's document that no look settled,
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

/** What a member who looks again pins of every piece that a determination names: the copies settled before,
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
