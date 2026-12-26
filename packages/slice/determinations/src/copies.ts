// Whether the pieces that a determination and the harm under it name still stand in the newest copy of their document.
// No feed tells here that a document was captured anew, so a round of the consumer asks it of each piece, and keeps the
// answer for each pairing of a piece and a copy. A comparison waits, so it is made before the transaction that keeps it.
import { canonicalJson, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import { readPassage } from "@civicsmith/kernel-passages";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { affectedBy, contentNamed, type PieceNamed, survivesIn } from "@civicsmith/slice-content";
import type * as C from "../contract.ts";
import { type ConsequenceKept, type DeterminationKept, determinationKept, statementsOn, supersededBy } from "./kept.ts";
import { harmReadUnder } from "./standing.ts";
import { runIn, type State } from "./state.ts";
import { IN_COPY } from "./tables.ts";

const inEvidence = (given: readonly C.Evidence[]): readonly PieceNamed[] =>
  given.flatMap((one) => ("piece" in one ? [one.piece] : []));
const piecesOfOwn = ({ shownBy, norms, causeShownBy }: DeterminationKept): readonly PieceNamed[] => [
  ...shownBy,
  ...norms.flatMap(({ rows }) =>
    rows.flatMap(({ requires, did }) => [requires, ...(did !== null && "piece" in did ? [did.piece] : [])]),
  ),
  ...inEvidence(causeShownBy ?? []),
];
const piecesOfPart = (state: State, { consequence, affected, extent }: ConsequenceKept): readonly PieceNamed[] => [
  ...(affected.is === "person" && affected.named !== null ? [affected.named.in] : []),
  ...(extent.state === "assessed" ? inEvidence(extent.restsOn) : []),
  ...statementsOn(state, consequence).flatMap(({ shownBy }) => inEvidence(shownBy)),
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

/** The newest copy of a piece's document, by its address, and the piece's place, whoever may see it. */
async function newestCopy(state: State, piece: PieceNamed): Promise<Id<string> | null> {
  const { record, contents, whole } = state.given;
  const [held = null] = contentNamed(contents, whole(), [piece]);
  if (held === null) return null;
  const passage = { document: piece.document, extent: held.place as unknown as JsonValue };
  const read = await readPassage(record, whole(), passage, null);
  return (read.ok ? read.value.newer : read.newer)?.document ?? null;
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
