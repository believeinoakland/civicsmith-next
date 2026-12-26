// Who may be told of a change that the feed tells of with no sight: whoever may see all that it was on, as things stand
// now, or could see what is gone since. A document's own sight outlives it in the record; an event's goes with what
// attested it, so the documents by which an event was seen are kept with the change.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory } from "@civicsmith/kernel-record";
import { datedFactOf, eventListed } from "@civicsmith/substrate-time";
import type { BindingState } from "./state.ts";

/** How a call sees a document and an event. */
export type Sees = { readonly document: (id: string) => boolean; readonly event: (id: string) => boolean };
/** Of each event a fact names, the documents of each attestation it was seen by: none for one open to every member. */
export type SeenBy = Readonly<Record<string, readonly (readonly string[])[]>>;

/** By what the member who acts sees these events now, to be kept with the change. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function seenBy(state: BindingState, ctx: CallContext, events: readonly string[]): SeenBy {
  const { time } = state.given;
  return Object.fromEntries(
    events.map((event) => {
      const held = eventListed(time, ctx, event as Id<string>);
      const attested = (held?.attestations ?? []).flatMap(({ by }) => {
        if (!("datedFact" in by)) return [[]];
        const dated = datedFactOf(time, ctx, by.datedFact)?.passage.document;
        const stating = by.passage?.document;
        return dated === undefined ? [] : [[...new Set([dated, ...(stating === undefined ? [] : [stating])])]];
      });
      return [event, attested];
    }),
  );
}

/** What of a change a call may see, or could once: a document deleted or expunged, by who could see it as it went, and
 *  none that was purged; and an event also by the documents kept with the change. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export function seenOnce(state: BindingState, ctx: CallContext, kept: SeenBy): Sees {
  const document = (id: string): boolean =>
    state.sees(ctx, id) || bundleHistory(state.given.record, ctx, id as Id<string>, 0, 1).ok;
  return {
    document,
    event: (id) => state.seesEvent(ctx, id) || (kept[id] ?? []).some((documents) => documents.every(document)),
  };
}
