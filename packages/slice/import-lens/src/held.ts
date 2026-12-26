// What `slice/import-keeping` holds of an edition and its findings, as this package asks for it.

import type { LensStatement } from "@civicsmith/slice-case-document";
import {
  type EditionInHand,
  type EditionRefused,
  editionInHand,
  editionPage,
  type FindingInHand,
  findingsInHand,
  type ImportedAsked,
  type ImportedEditionId,
  type ImportedRef,
} from "@civicsmith/slice-import-keeping";
import type { Judged } from "./outcome.ts";
import type { LensState } from "./state.ts";

export type Edition = EditionInHand;

export const editionAsked = (state: LensState, at: ImportedAsked): Judged<Edition, EditionRefused> =>
  editionInHand(state.given.held, at);
/** An edition by its own id, `null` once it is gone. */
export function editionOf(state: LensState, id: string): Edition | null {
  const held = editionInHand(state.given.held, id as ImportedEditionId);
  return held.ok ? held.value : null;
}
export const refOf = ({ imported, edition }: Edition): ImportedRef => ({ imported, edition });
/** The statements of its own lens that an edition prints. */
export const printedBy = (state: LensState, { id }: Edition): readonly LensStatement[] =>
  editionPage(state.given.held, id).sourceLens.statements;

export const findingsHeld = (state: LensState, { id }: Edition): Iterable<FindingInHand> =>
  findingsInHand(state.given.held, id);
export function findingHeld(state: LensState, edition: Edition, finding: string): FindingInHand | null {
  for (const one of findingsHeld(state, edition)) if (one.ref.finding === finding) return one;
  return null;
}
