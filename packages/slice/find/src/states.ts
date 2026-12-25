// Two states of the same data on one page of documents: the later leads, and the other stands right behind it.
import type { Id } from "@civicsmith/kernel-grammar";
import type { LaneAnswer } from "../contract.ts";
import type { Call } from "./call.ts";

/** A lane's page with the documents that hold the same data together, where the first of them stood. It is done once the
 *  page is made and its position taken, so no hit is on another page for it. */
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
export function statesTogether(call: Call, answer: LaneAnswer): LaneAnswer {
  if (!answer.searched || answer.of !== "documents" || answer.order.by === "field") return answer;
  const ids = answer.hits.map(({ document }) => document);
  call.facts.brought.ready(ids);
  const places = placesOf(ids, (id) => (call.facts.brought.of(id)?.later ?? []).map(({ document }) => document));
  return { ...answer, hits: places.flatMap((place) => answer.hits[place] ?? []) };
}

/** Where each document of a page stands in the page as it is given. */
function placesOf(ids: readonly Id<string>[], laterOf: (id: Id<string>) => readonly Id<string>[]): readonly number[] {
  const told = ids.map((id) => new Set<string>(laterOf(id)));
  // Of two that each hold something in a later state than the other, neither leads.
  const leads = ids.map((id, at) =>
    ids.flatMap((other, by) => (told[at]?.has(other) && !told[by]?.has(id) ? [by] : [])),
  );
  const behind = ids.map((_, at) => leads.flatMap((all, by) => (all.includes(at) ? [by] : [])));
  const given = new Set<number>();
  const gathered = new Set<number>();
  /** All that are linked with one, directly or by another. */
  const gather = (at: number): readonly number[] => {
    if (gathered.has(at)) return [];
    gathered.add(at);
    return [at, ...[...(leads[at] ?? []), ...(behind[at] ?? [])].flatMap(gather)];
  };
  const places: number[] = [];
  const give = (at: number): void => {
    if (given.has(at)) return;
    given.add(at);
    for (const by of leads[at] ?? []) give(by);
    places.push(at);
  };
  for (const at of ids.keys()) for (const one of [...gather(at)].sort((a, b) => a - b)) give(one);
  return places;
}
