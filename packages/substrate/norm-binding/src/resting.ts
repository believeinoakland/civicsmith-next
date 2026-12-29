// What here rests on documents about to be limited to some projects, by no edge of the record: a norm, by a standing
// adoption, imposition, reliance or office outside it that names a passage of one, or an event that goes with one. A norm
// is known by its citation, so it is never seen the less for a document named beside it, and is left behind by each that
// goes. So are the two bodies of a record that an office is outside all of a body, which names no norm: that record is
// told itself.
import type { Id } from "@civicsmith/kernel-grammar";
import { documentOutside, type KeptOnDocuments, type RestingReader, restingOutside } from "@civicsmith/kernel-passages";
import { eventsOutside } from "@civicsmith/substrate-time";
import type { NormBindings } from "../contract.ts";
import { standingFacts } from "./facts.ts";
import { BindingState } from "./state.ts";

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function bindingResting(bindings: NormBindings): RestingReader {
  const state = BindingState.of(bindings);
  return (documents, within, projects) => {
    state.serve();
    const asked = { documents, within, projects };
    const document = documentOutside(state.given.record, asked);
    const event = eventsOutside(state.given.time, asked);
    const resting = new Set<string>();
    for (const { id, norms, passages, events } of standingFacts(state)) {
      const goes =
        passages.some((one) => document(one.document as Id<string>) === "goes") ||
        events.some((one) => event(one as Id<string>) === "goes");
      // A fact is seen only with everything it names.
      const seen =
        [...norms, ...passages.map((one) => one.document)].every((one) => document(one as Id<string>) !== "hidden") &&
        events.every((one) => event(one as Id<string>) !== "hidden");
      if (goes && seen) resting.add(norms[0] ?? id);
    }
    const kept: KeptOnDocuments[] = [...resting].map((id) => ({ id: id as Id<string>, on: ["apart", "goes"] }));
    return restingOutside(state.given.record, asked, kept);
  };
}
