// What of a document's words is kept from a call, by `keptFrom` of `intake/text`, which alone says it. A place is judged
// with the places of the words that stand there: where nothing stands just at one, those around it are given.
import { type Extent, readExtent } from "@civicsmith/found-passages";
import { keptFrom } from "@civicsmith/intake-text";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { saidOf } from "./measured.ts";
import { type State, unitsAt } from "./state.ts";

/** Tells of a document whether words at a place in it are kept from the call; `null` for one none of whose are. */
type KeptAt = (document: string) => ((place: Extent) => boolean) | null;
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function keptAt(state: State, ctx: CallContext): KeptAt {
  const keptIn = keptFrom(state.given.text, ctx);
  return (document) => {
    const isKept = keptIn(document);
    if (isKept === null) return null;
    return (place) => {
      if (isKept(place)) return true;
      for (const unit of unitsAt(state, ctx, document, place) ?? []) if (isKept(unit.place)) return true;
      return false;
    };
  };
}

/** The places whose words a reading holds, or was held to. */
function placesOf(content: C.ReadingProposal["proposes"]): readonly JsonValue[] {
  if (content.of === "names") return content.names.map(({ place }) => place);
  if (content.of === "data") return content.data.flatMap((said) => saidOf(said).map(({ place }) => place));
  if (content.of === "parts") return content.parts.map(({ part }) => part);
  return [content.place];
}
/** Whether a reading holds words that a test says are kept. A place that can't be read is refused as it is judged. */
export const holdsKept = (
  isKept: ((place: Extent) => boolean) | null,
  content: C.ReadingProposal["proposes"],
): boolean =>
  isKept !== null &&
  placesOf(content).some((given) => {
    const read = readExtent(given);
    return read.ok && isKept(read.extent);
  });
