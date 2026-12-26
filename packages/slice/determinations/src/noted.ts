// Which notes on a row are kept inside the team: asked here alone, for a call and for what a search reads.
import { keptFrom } from "@civicsmith/intake-text";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { State } from "./state.ts";

/** The pieces a row names, whether it is kept or only proposed. */
type Pieces = {
  readonly requires: { readonly document: string };
  readonly did: { readonly piece: { readonly document: string } } | { readonly calculation: string } | null;
};
/** Tells of a row whether a note on it is kept from a call, or from `anyone` who is no member: where a document that the
 *  row names holds a text kept inside the team, wherever in it, since nobody marks which words of the note are that text's. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function notesKept(state: State, ctx: CallContext, readBy?: "anyone"): (row: Pieces) => boolean {
  const keptIn = keptFrom(state.given.text, ctx, readBy);
  return ({ requires, did }) =>
    [requires, ...(did !== null && "piece" in did ? [did.piece] : [])].some(
      ({ document }) => keptIn(document) !== null,
    );
}
