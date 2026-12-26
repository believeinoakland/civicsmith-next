// What of a reading's references is kept from a call, by the one slot that the composition root fills with what tells
// which texts are kept inside the team.
import { readExtent } from "@civicsmith/found-passages";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { DocumentId, Entities, KeptReader, Resolution, Unresolved } from "../contract.ts";
import { EntitiesState } from "./state.ts";

export function registerKeptReader(entities: Entities, kept: KeptReader): void {
  const state = EntitiesState.of(entities);
  if (state.kept !== null)
    throw new TypeError("entities: what tells of texts kept inside the team is registered already");
  state.kept = kept;
}

/** Whether nothing is ever kept from a call: a member's own session, a member who is away, and the scheduler's own call,
 *  which answers nobody. */
const isGivenAll = ({ class: is, session, away }: CallContext): boolean =>
  away || is === "scheduler" || (is === "interface" && session !== null);

/** Whether a resolution or an unresolved reference is kept from the call, by where its words stand; `null` for a
 *  document of which nothing is. The place of one that a later reading no longer gives is of an earlier reading, and
 *  nothing tells where that is by the current one, so it is kept wherever anything of its document is. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function keptIn(
  state: EntitiesState,
  ctx: CallContext,
): (document: DocumentId) => ((one: Resolution | Unresolved) => boolean) | null {
  // Until the slot is filled nothing says which texts are kept, so all are.
  const places = state.kept?.(ctx) ?? (isGivenAll(ctx) ? () => null : () => () => true);
  return (document) => {
    const isKept = places(document);
    if (isKept === null) return null;
    return ({ reference, stale }) => {
      const place = readExtent(reference.passage.extent);
      return stale !== undefined || !place.ok || isKept(place.extent);
    };
  };
}
