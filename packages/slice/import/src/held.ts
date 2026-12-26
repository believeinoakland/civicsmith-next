// What `slice/import-keeping` holds of imported cases, as this package asks for it: a case, an edition, a finding with
// what it lacks, and what its publisher did since an acceptance took it in.
import {
  type CaseInHand,
  casesInHand,
  type EditionInHand,
  editionInHand,
  editionPage,
  type FindingInHand,
  findingsInHand,
  gapsInHand,
  type MoveNumber,
  movesInHand,
} from "@civicsmith/slice-import-keeping";
import type * as C from "../contract.ts";
import { GAPS_SHOWN } from "./limits.ts";
import { accept, type Judged, refuse } from "./outcome.ts";
import type { ImportState } from "./state.ts";

export type Edition = EditionInHand;
export type Imported = CaseInHand;

export function importedOf(state: ImportState, imported: string): Imported | null {
  for (const one of casesInHand(state.given.held, { imported })) return one;
  return null;
}
export function importAsked(state: ImportState, imported: string): Judged<Imported, C.ImportUnknown> {
  const held = importedOf(state, imported);
  return held === null ? refuse("import_unknown") : accept(held);
}
export const editionAsked = (state: ImportState, at: C.ImportedAsked): Judged<Edition, C.EditionRefused> =>
  editionInHand(state.given.held, at);
/** Whether an edition waits to be checked, or is being, the reading of its publisher's keys for a new check included. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const isChecking = (state: ImportState, { id, checking }: Edition): boolean =>
  checking || (state.arrivals?.awaited(id) ?? false);
/** An edition by its own id, `null` once it is gone. */
export function editionOf(state: ImportState, id: string): Edition | null {
  const held = editionInHand(state.given.held, id as C.ImportedEditionId);
  return held.ok ? held.value : null;
}
export const refOf = ({ imported, edition }: Edition): C.ImportedRef => ({ imported, edition });

// ---- findings ----

export const findingsHeld = (state: ImportState, { id }: Edition): Iterable<FindingInHand> =>
  findingsInHand(state.given.held, id);
export function findingHeld(state: ImportState, edition: Edition, finding: string): FindingInHand | null {
  for (const one of findingsHeld(state, edition)) if (one.ref.finding === finding) return one;
  return null;
}

/** What a finding lacks, each with since when. */
export const gapsHeld = (state: ImportState, edition: string, finding: string): ReturnType<typeof gapsInHand> =>
  gapsInHand(state.given.held, edition as C.ImportedEditionId, finding as C.ImportedFindingId);
/** How many things a finding lacks, and the first of them. */
export function gapsShown(state: ImportState, edition: string, finding: string): C.ImportedFinding["gaps"] {
  const all = gapsHeld(state, edition, finding);
  return { all: all.length, first: all.slice(0, GAPS_SHOWN).map(({ gap, is }) => ({ gap, is })) };
}
export const isCaveat = (is: C.Gap["is"]): is is C.Caveat =>
  ["publisher_not_shown", "key_revoked", "edition_not_checked", "rests_on_ours"].includes(is.code);

/** What the publisher of a case says of itself, as an edition's page has it. */
export const saysOf = (state: ImportState, { id }: Edition): C.PublisherSays | null =>
  editionPage(state.given.held, id).says;

// ---- what its publisher did ----

export type Raised = { readonly number: MoveNumber; readonly move: C.PublisherMove };
/** What a publisher did to an edition that stands, past the last move that an act on it took in. A document deleted from
 *  an edition that stands raises nothing. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
export const raisedSince = (state: ImportState, { id }: Edition, settled: number): readonly Raised[] =>
  movesInHand(state.given.held, id).filter(
    ({ number, move, stands }) => stands && number > settled && move.happened !== "document_deleted",
  );
/** The last move that reached an edition, 0 for none. */
export const lastMove = (state: ImportState, { id }: Edition): number =>
  Math.max(0, ...movesInHand(state.given.held, id).map(({ number }) => number));
