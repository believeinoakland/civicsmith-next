// The states of the same data on one page: the later leads, and the others stand right behind it.
import type { Id } from "@civicsmith/kernel-grammar";
import type { LaneAnswer } from "../contract.ts";
import type { Call } from "./call.ts";
import { isDocumentId } from "./reading.ts";

/** A lane's page with the documents that hold the same data together. */
export function laneTogether(call: Call, answer: LaneAnswer): LaneAnswer {
  if (!answer.searched || answer.of !== "documents" || answer.order.by === "field") return answer;
  return { ...answer, hits: statesTogether(call, answer.hits, ({ document }) => document) };
}

/** What a page lists with the documents that hold the same data together, where the first of them stood. It is done once
 *  the page is made and its position taken, so nothing is on another page for it. */
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
export function statesTogether<T>(call: Call, page: readonly T[], idOf: (one: T) => Id<string>): readonly T[] {
  const ids = page.map(idOf);
  call.facts.data.ready(ids.filter(isDocumentId));
  /** The others of the page that hold the same data as one, each with whether it is the later or the earlier. */
  const told = ids.map((id) => {
    const states = isDocumentId(id) ? (call.facts.data.of(id)?.states ?? []) : [];
    const found = new Map<string, Set<string>>();
    for (const { document, state } of states) found.set(document, (found.get(document) ?? new Set()).add(state));
    return found;
  });
  // Each tells of so many others at most, so one may tell of another that does not tell of it: it holds of both.
  const isLater = (at: number, by: number): boolean =>
    told[at]?.get(ids[by] ?? "")?.has("later") === true || told[by]?.get(ids[at] ?? "")?.has("earlier") === true;
  const among = ids.map((_, at) => ids.flatMap((__, by) => (told[at]?.has(ids[by] ?? "") ? [by] : [])));
  const linked = among.map((some, at) => [...some, ...among.flatMap((all, by) => (all.includes(at) ? [by] : []))]);
  // Of two that each hold something in a later state than the other, neither leads.
  const leads = linked.map((some, at) => some.filter((by) => isLater(at, by) && !isLater(by, at)));

  const gathered = new Set<number>();
  /** All that are linked with one, directly or by another. */
  const gather = (at: number): readonly number[] => {
    if (gathered.has(at)) return [];
    gathered.add(at);
    return [at, ...(linked[at] ?? []).flatMap(gather)];
  };
  const given = new Set<number>();
  const places: number[] = [];
  const give = (at: number): void => {
    if (given.has(at)) return;
    given.add(at);
    for (const by of leads[at] ?? []) give(by);
    places.push(at);
  };
  for (const at of ids.keys()) for (const one of [...gather(at)].sort((a, b) => a - b)) give(one);
  return places.flatMap((place) => page[place] ?? []);
}
