// What moved under a part of a harm since a member last looked: a figure, a piece that a newer copy no longer holds, or
// something under the record's flag on it; and what an act of a member's settles of that, which is whatever that member was
// shown, by name, and nothing else. What moved of a figure, which copies tell, and whom each thing under a flag may be told
// to are asked of `slice/determinations`. No feed tells that a document was captured anew, so its round has each piece
// compared, and the answer for each pairing of a piece and a copy is kept here.

import { canonicalJson, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { affectedBy, type PieceNamed, survivesIn } from "@civicsmith/slice-content";
import type * as D from "@civicsmith/slice-determinations";
import { copiesWithout, figureOnDetermination, flaggedUnder } from "@civicsmith/slice-determinations";
import { clearFlag } from "./acts.ts";
import { newerCopies, pieceKey } from "./evidence.ts";
import type { Eyes } from "./eyes.ts";
import {
  type ConsequenceKept,
  type ConsequenceStated,
  type CopiesPin,
  consequenceKept,
  copiesKnown,
  figuresPinned,
  keepStood,
  type Pinned,
  statementsOn,
} from "./kept.ts";
import { harmReadUnder, type InLine } from "./line.ts";
import { idOf, runIn, type State } from "./state.ts";
import { IN_COPY, STOOD } from "./tables.ts";
import { must, readAs, written } from "./values.ts";
import { NOWHERE } from "./went.ts";

// ---- a figure ----

/** The name by which a figure is pinned: the id of what it is from. */
export const figureName = (from: D.FigureFrom): string => ("calculation" in from ? from.calculation : from.fact);
/** A figure as a call reads it, whether it moved since `stood`, and what to keep of it. */
export const figureNow = ({ state, ctx, of }: Eyes, from: D.FigureFrom, stood: D.FigurePin | null) =>
  figureOnDetermination(state.given.determinations, ctx, of, from, stood);
/** Whether a figure that a record names moved, as the call sees it. Of one that moved unseen nothing is told. */
export const figuresMoved = (eyes: Eyes, about: string): boolean =>
  figuresPinned(eyes.state, about).some(({ from, pin }) => {
    const now = figureNow(eyes, from, pin);
    return now.ok && now.value.moved;
  });

/** The figures that a record names, pinned as this member settles them. */
export const figuresSettled = (eyes: Eyes, about: string): readonly Pinned[] =>
  figuresPinned(eyes.state, about).map(({ name, from, pin }) => ({
    what: "figure",
    name,
    pin: must(figureNow(eyes, from, pin), "a figure pinned before").pin satisfies D.FigurePin,
  }));

// ---- the record's flag ----

/** What stands under the flag on a part, or stood under that of the part it took the place of, but for what a look
 *  settled; and of each whether the call is told of it. */
function flagged({ state, ctx, of }: Eyes, bundle: string) {
  const kept = (what: "settled" | "flagged") =>
    state
      .rows(sql`SELECT DISTINCT name FROM ${STOOD} WHERE about = ${bundle} AND what = ${what} ORDER BY name`)
      .map(({ name }) => String(name));
  const known = { settled: kept("settled"), flagged: kept("flagged") };
  return flaggedUnder(state.given.determinations, ctx, of, idOf(bundle), known);
}
export const flagsTold = (eyes: Eyes, bundle: string) => flagged(eyes, bundle).filter(({ told }) => told);
/** What a part of a harm takes over that is made in the place of another: each thing under the flag
 *  on that one which its member was not told of, and somebody else may be, where it is about the act's own event or
 *  something that the new one names too. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export function leftUnderFlag(eyes: Eyes, whole: Eyes, bundle: string, names: ReadonlySet<string>): readonly Pinned[] {
  const told = new Set(flagsTold(eyes, bundle).map(({ name }) => name));
  return flagsTold(whole, bundle)
    .filter((one) => !told.has(one.name) && (one.ofTime || names.has(one.source)))
    .map(({ name }) => ({ what: "flagged", name, pin: "" }));
}
/** Settles by a look what the member was told of under the flag on a bundle. The flag goes once nothing is left under it
 *  that somebody else may be told of. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export function settleFlag(
  eyes: Eyes,
  whole: Eyes,
  tx: Transaction,
  bundle: Id<string>,
  act: D.DeterminationActId,
  look: D.DeterminationActId,
): void {
  const told = flagsTold(eyes, bundle);
  const names = new Set(told.map(({ name }) => name));
  const isAll = flagsTold(whole, bundle).every(({ name }) => names.has(name));
  // What it took over from another stands under no flag of its own, and so is settled by name whatever goes.
  keepStood(
    tx,
    act,
    bundle,
    told.map(({ name }) => ({ what: "settled", name, pin: "" })),
  );
  if (isAll) clearFlag(eyes, tx, bundle, look);
}
/** The note the record keeps where nobody is left who could look. */
const SPENT = "Nobody can be told any more of what moved, so nobody can look at it.";
/** Clears a flag under which nothing is left but what was settled or what nobody can be told of any more: no member is
 *  shown it, and it would age into a finding that nobody can answer. */
// canon:92rbqw — A flag older than the policy age is a surfaced finding
export function clearSpent(whole: Eyes, tx: Transaction, bundle: Id<string>): void {
  if (flagsTold(whole, bundle).length === 0) clearFlag(whole, tx, bundle, SPENT);
}

// ---- a piece ----

const inEvidence = (given: readonly D.Evidence[]): readonly PieceNamed[] =>
  given.flatMap((one) => ("piece" in one ? [one.piece] : []));
/** The pieces a part of a harm states. */
export const piecesStated = ({ affected, extent }: ConsequenceStated): readonly PieceNamed[] => [
  ...(affected.is === "person" && affected.named !== null ? [affected.named.in] : []),
  ...(extent.state === "assessed" ? inEvidence(extent.restsOn) : []),
];
const isThere = ({ address }: PieceNamed): boolean => String(address) !== NOWHERE;
/** Every piece that a part names, but for one of a document that is gone, of which nothing moves any more. */
const piecesOfPart = (state: State, part: ConsequenceKept): readonly PieceNamed[] =>
  [
    ...piecesStated(part),
    ...statementsOn(state, part.consequence).flatMap(({ shownBy }) => inEvidence(shownBy)),
  ].filter(isThere);
const NONE_SETTLED: CopiesPin = Object.freeze({ known: [], gone: [] });
/** The copies of a piece's document by which a reader is told that the piece, as a part names it, is gone. */
function goneIn(state: State, about: string, piece: string, sees: (document: string) => boolean): readonly string[] {
  const [document = "", address = ""] = readAs<readonly string[]>(piece);
  if (!sees(document)) return [];
  const { known, gone } = copiesKnown(state, about, piece) ?? NONE_SETTLED;
  const stands = new Map(
    state
      .rows(
        sql`SELECT copy, stands FROM ${IN_COPY} WHERE about = ${about} AND document = ${document} AND address = ${address} AND stands IS NOT NULL ORDER BY copy`,
      )
      .map((row) => [String(row.copy), Number(row.stands) === 1] as const),
  );
  return copiesWithout(state.given.determinations, document, { known, gone }, stands, sees);
}
/** The pieces a record names that are gone from the newest copy of their document that a reader sees, each with the
 *  copies by which they are told so (`goneIn`). */
function piecesGone(state: State, about: string, sees: (document: string) => boolean): readonly string[] {
  const compared = state.rows(sql`SELECT DISTINCT document, address FROM ${IN_COPY} WHERE about = ${about}`);
  return compared
    .map(({ document, address }) => pieceKey({ document: String(document), address: String(address) }))
    .map((piece) => ({ piece, copies: goneIn(state, about, piece, sees) }))
    .flatMap(({ piece, copies }) => (copies.length === 0 ? [] : [canonicalJson([piece, copies] as JsonValue)]))
    .sort();
}
const piecesTold = (eyes: Eyes, about: string): readonly string[] =>
  piecesGone(eyes.state, about, (document) => eyes.sees(document));
export const piecesShown = (eyes: Eyes, about: string): boolean => piecesTold(eyes, about).length > 0;
/** What is settled of the copies of a piece's document, as a record names it, once this member looked: what was before,
 *  and each copy by which they are told that the piece is gone. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
function copiesSettled(eyes: Eyes, about: string, piece: string): CopiesPin {
  const { known, gone } = copiesKnown(eyes.state, about, piece) ?? NONE_SETTLED;
  const told = goneIn(eyes.state, about, piece, (document) => eyes.sees(document));
  return { known, gone: [...new Set([...gone, ...told])].sort() };
}

type Named = { readonly about: string; readonly piece: PieceNamed };
const keyOf = ({ about, piece }: Named): string => canonicalJson([about, piece.document, piece.address]);
/** Every piece that the harm read under a determination names, once for each part. */
function namedWith(state: State, kept: InLine): ReadonlyMap<string, Named> {
  const named = harmReadUnder(state, kept).flatMap((part) =>
    piecesOfPart(state, part).map((piece) => ({ about: part.consequence as string, piece })),
  );
  return new Map(named.map((one) => [keyOf(one), one]));
}
export type Compared = Named & { readonly copy: string; readonly stands: boolean | null };
/** Compares the pieces of the harm read under a determination with every newer copy of each one's document that
 *  no look settled, up to so many, and says whether that was all of them: the newest of all may be one that a reader doesn't see. A
 *  pairing is compared once, or again at each round while it can't be told. */
// canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
export async function compared(
  state: State,
  kept: InLine,
  began: Instant,
  most: number,
): Promise<{ readonly found: readonly Compared[]; readonly isAll: boolean }> {
  const found: Compared[] = [];
  for (const { about, piece } of namedWith(state, kept).values()) {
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
export function keepCompared(state: State, tx: Transaction, kept: InLine, found: readonly Compared[]): void {
  const named = found.length === 0 ? null : namedWith(state, kept);
  for (const { about, piece, copy, stands } of found.filter((one) => named?.has(keyOf(one))))
    runIn(
      tx,
      sql`INSERT INTO ${IN_COPY} (about, document, address, copy, stands, at) VALUES (${about}, ${piece.document}, ${piece.address}, ${copy}, ${stands === null ? null : Number(stands)}, ${state.instant()}) ON CONFLICT (about, document, address, copy) DO UPDATE SET stands = excluded.stands, at = excluded.at`,
    );
}

/** What a member who looks again pins of every piece that the harm read under a determination names: the copies
 *  settled before, and each by which they were told that the piece is gone. Any other stays to be told of. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export function copiesAtLook(eyes: Eyes, kept: InLine): ReadonlyMap<string, readonly Pinned[]> {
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

// ---- an act in the place of another ----

/** The pins that an act makes in the place of those on `was`, `null` for one that takes no place: of a figure or a copy
 *  by which something moved that its member wasn't told of, what stood of it before. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
export function settledFrom(eyes: Eyes, was: string | null, pins: readonly Pinned[]): readonly Pinned[] {
  if (was === null) return pins;
  const { state } = eyes;
  const figures = new Map(figuresPinned(state, was).map((one) => [one.name, one]));
  return pins.map((one) => {
    if (one.what === "figure") {
      const before = figures.get(one.name);
      if (before === undefined) return one;
      return { ...one, pin: must(figureNow(eyes, before.from, before.pin), "a figure pinned before").pin };
    }
    if (one.what !== "piece" || copiesKnown(state, was, one.name) === null) return one;
    return { ...one, pin: written(copiesSettled(eyes, was, one.name)) };
  });
}
/** Takes over, for a record made in the place of another, how each piece that both name was found to stand in the newer
 *  copies of its document, so that what is still to be told of one is told at once. */
export function copiesTakenOver(
  state: State,
  tx: Transaction,
  was: string,
  now: string,
  pins: readonly Pinned[],
): void {
  for (const { name } of pins.filter(({ what }) => what === "piece")) {
    const [document = "", address = ""] = readAs<readonly string[]>(name);
    runIn(
      tx,
      sql`INSERT INTO ${IN_COPY} (about, document, address, copy, stands, at) SELECT ${now}, document, address, copy, stands, at FROM ${IN_COPY} WHERE about = ${was} AND document = ${document} AND address = ${address} ON CONFLICT DO NOTHING`,
    );
  }
}

// ---- for the stamp of how a determination read ----

/** Of one part of its harm: that something is flagged under it, each thing by itself, that a figure is not what it was,
 *  and that a piece is told to be gone. It goes by the first of the parts put in one another's place. So one recorded or
 *  revised changes nothing, though the new one takes over what others are still to be told of. */
export function partNow(eyes: Eyes, part: ConsequenceKept): readonly unknown[] {
  const { state } = eyes;
  const { consequence } = part;
  const firstOf = (one: ConsequenceKept): ConsequenceKept => {
    const before = one.replaces === null ? null : consequenceKept(state, one.replaces);
    return before === null ? one : firstOf(before);
  };
  const first = firstOf(part).consequence;
  const moved = figuresPinned(state, consequence).flatMap(({ name, from, pin }) => {
    const now = must(figureNow(eyes, from, pin), "a figure pinned before").now;
    return now === pin ? [] : [["figure", first, name, now]];
  });
  const flags = flagged(eyes, consequence);
  const pieces = piecesTold(eyes, consequence).map((piece) => ["piece", first, piece]);
  return [...moved, ...pieces, ...flags.map(({ name, told }) => ["flag", first, name, told])];
}
