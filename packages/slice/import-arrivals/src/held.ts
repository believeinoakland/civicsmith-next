// What `slice/import-keeping` holds of imported cases, as this package asks for it: a case, and an edition.
import {
  type CaseInHand,
  casesInHand,
  type EditionInHand,
  type EditionRefused,
  editionInHand,
  type ImportedAsked,
  type ImportedEditionId,
  type ImportedRef,
  type ImportUnknown,
} from "@civicsmith/slice-import-keeping";
import { accept, type Judged, refuse } from "./outcome.ts";
import type { ArrivalsState } from "./state.ts";

export type Edition = EditionInHand;
export type Imported = CaseInHand;

export function importedOf(state: ArrivalsState, imported: string): Imported | null {
  for (const one of casesInHand(state.given.held, { imported })) return one;
  return null;
}
export function importAsked(state: ArrivalsState, imported: string): Judged<Imported, ImportUnknown> {
  const held = importedOf(state, imported);
  return held === null ? refuse("import_unknown") : accept(held);
}
export const editionAsked = (state: ArrivalsState, at: ImportedAsked): Judged<Edition, EditionRefused> =>
  editionInHand(state.given.held, at);
/** An edition by its own id, `null` once it is gone. */
export function editionOf(state: ArrivalsState, id: string): Edition | null {
  const held = editionInHand(state.given.held, id as ImportedEditionId);
  return held.ok ? held.value : null;
}
export const refOf = ({ imported, edition }: Edition): ImportedRef => ({ imported, edition });
