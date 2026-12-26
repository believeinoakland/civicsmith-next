// What changes of the documents that rows name, by no change to a norm, so that a note on such a row may stand no longer
// in what a search reads (`bundles.ts`). Which rows it reaches isn't told: the consumer owes a round, in which each
// determination is written anew. That a note may be shown again waits for the daily round.
import { type CaptureFeedPosition, factsChanged, filesArrived } from "@civicsmith/intake-capture";
import { keptFrom } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import { openToAll } from "@civicsmith/slice-project-stances";
import type { State } from "./state.ts";

type Place = string | number | null;
type Page = { readonly bears: boolean; readonly next: CaptureFeedPosition | null };

/** Tells whether a text kept inside the team lies in a document. One that ties another to such a text, being a copy of
 *  it, a part of it or what holds it, has the text kept in itself, so it is enough to ask of the one that came. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function keptIn(state: State): (document: Id<string>) => boolean {
  const kept = keptFrom(state.given.text, state.given.whole(), "anyone");
  return (document) => kept(document) !== null;
}
/** Whether a file came in by which a document may have come to be kept. */
export function arrivalsKept(state: State, after: Place, limit: number): Page {
  const { files, next } = filesArrived(state.given.capturing, after as CaptureFeedPosition | null, limit);
  const isKept = keptIn(state);
  return { bears: files.some(({ document }) => isKept(document)), next };
}
/** Whether a document that was held already came to be kept, as by coming in again from another, or was limited to
 *  projects, and with it whatever goes by its sight. */
export function documentsClosed(state: State, after: Place, limit: number): Page {
  const { capturing, stances } = state.given;
  const { changed, next } = factsChanged(capturing, after as CaptureFeedPosition | null, limit);
  const isKept = keptIn(state);
  return { bears: changed.some(({ document }) => isKept(document) || !openToAll(stances, document)), next };
}
