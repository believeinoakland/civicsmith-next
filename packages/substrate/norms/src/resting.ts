// What here rests on documents about to be limited to some projects, by no edge of the record. A norm is known by its
// citation, so it is never seen the less for a document it names, and is left behind by each that goes.
import type { Id } from "@civicsmith/kernel-grammar";
import { documentOutside, type KeptOnDocuments, type RestingReader, restingOutside } from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { eventsOutside } from "@civicsmith/substrate-time";
import type { Norms } from "../contract.ts";
import { standingFacts } from "./facts.ts";
import { eventsOf, restsOn } from "./find.ts";
import { text } from "./shapes.ts";
import { NormsState } from "./state.ts";
import { NORM } from "./tables.ts";

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function normsResting(norms: Norms): RestingReader {
  const state = NormsState.of(norms);
  return (documents, within, projects) => {
    state.serve();
    const asked = { documents, within, projects };
    const document = documentOutside(state.record, asked);
    const event = eventsOutside(state.given.time, asked);
    const seen = (norm: string): boolean => document(norm as Id<string>) !== "hidden";
    const goes = (passages: readonly CitedPassage[], events: readonly string[]): boolean =>
      passages.some((one) => document(one.document as Id<string>) === "goes") ||
      events.some((one) => event(one as Id<string>) === "goes");
    const resting = new Set<string>();
    for (const row of state.rows(sql`SELECT * FROM ${NORM}`))
      if (seen(text(row.id)) && goes(restsOn(state, row), eventsOf(state, row))) resting.add(text(row.id));
    // A fact that names several norms is seen only with them all.
    for (const fact of standingFacts(state))
      if (fact.norms.every(seen) && goes(fact.passages, fact.events)) resting.add(fact.norm);
    const kept: KeptOnDocuments[] = [...resting].map((id) => ({ id: id as Id<string>, on: ["apart", "goes"] }));
    return restingOutside(state.record, asked, kept);
  };
}
