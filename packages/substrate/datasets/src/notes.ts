// The one place where datasets asks `kernel/passages` what a call is told went from a field. A caller that any word of the
// document is kept from is told nothing, since what went may have been one, which nothing says any more.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type KeepsNotes, type NotedField, type RemovedNote, removedNotes } from "@civicsmith/kernel-passages";
import type { DatasetsState } from "./state.ts";
import { EXPUNGED } from "./tables.ts";

/** What the call is told went from a field, given what it rests on, and how what `seenBy` names is judged, where that is no
 *  document. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function toldOf(
  state: DatasetsState,
  ctx: CallContext,
  of: string,
  field: string,
  { rests, ...what }: NotedField,
  sees?: KeepsNotes["sees"],
): readonly RemovedNote[] {
  const keptIn = state.keptFrom(ctx);
  const told = rests.filter(({ readIn }) => readIn.every((document) => keptIn(document) === null));
  const { store, record } = state;
  return removedNotes(
    { store, record, tables: EXPUNGED, ...(sees === undefined ? {} : { sees }) },
    ctx,
    { of: of as Id<string>, field },
    { ...what, rests: told },
  );
}
