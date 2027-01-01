// Who may be told of a change that the feed tells of with no sight: whoever may see all that it was on, as things stand
// now, or could see what is gone since. A document's own sight outlives it in the record, and time answers by which
// documents an event was attested, though they are gone.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory } from "@civicsmith/kernel-record";
import { knownBy } from "@civicsmith/substrate-time";
import type { BindingState } from "./state.ts";

/** How a call sees a document, and an event that a row made at an instant names. */
export type Sees = {
  readonly document: (id: string) => boolean;
  readonly event: (id: string, at: Instant) => boolean;
};

/** What of a change a call may see, or could once: a document deleted or expunged, by who could see it as it went, and
 *  none that was purged; and an event by the documents of any one attestation by which the call knew it as the row was made
 *  (`knownBy`). */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export function seenOnce(state: BindingState, ctx: CallContext): Sees {
  const { record, time } = state.given;
  const document = (id: string): boolean =>
    state.sees(ctx, id) || bundleHistory(record, ctx, id as Id<string>, 0, 1).ok;
  return {
    document,
    event: (id, at) =>
      state.seesEvent(ctx, id, at) ||
      knownBy(time, ctx, id as Id<string>, at).some((documents) => documents.every(document)),
  };
}
