// One page of what the three packages of a project keep. Each is asked for its part, from the place reached in it, and
// what they give is put in one order. The position names a place in each of the three, always: where that part is next
// asked from, and a mark of the last thing given of it. A part that ended is asked again from where its last page began,
// and what the mark knows is passed over; of one that goes on the mark knows nothing. So nobody can tell the two apart,
// and the position holds no word of a member's.
import { type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { type PositionMalformed, PROJECTS_PAGE_MAX, type ProjectsPage } from "@civicsmith/slice-project-stances";
import type { Asked } from "./pages.ts";
import { accept, limitOf, refuse } from "./values.ts";

export type PartPage<T> = {
  readonly items: readonly T[];
  readonly next: string | null;
  readonly withheld: boolean;
  readonly sourceWithheld: boolean;
};
/** Asks a package for its part: what it has after a position of its own, at most so much. */
export type Part<T> = (after: string | null, limit: number) => PartPage<T>;

type Place = { readonly from: string | null; readonly given: string | null };
const START: Place = { from: null, given: null };

const isPlace = (one: unknown): one is readonly [string | null, string | null] =>
  Array.isArray(one) && one.length === 2 && one.every((part) => part === null || typeof part === "string");
function placesOf(after: string | null, parts: number): Outcome<readonly Place[], PositionMalformed> {
  if (after === null) return accept(Array.from({ length: parts }, () => START));
  try {
    const read: unknown = JSON.parse(after);
    if (Array.isArray(read) && read.length === parts && read.every(isPlace))
      return accept(read.map(([from, given]) => ({ from, given })));
  } catch {
    // No position that a page gave.
  }
  return refuse("position_malformed");
}
const positionOf = (places: readonly Place[]): string =>
  JSON.stringify(places.map(({ from, given }) => [from, given]));

/** The mark of a thing on a page asked for from a place: known again on that page alone. */
const markOf = (from: string | null, name: string): string => sha256(JSON.stringify([from, name])).slice(0, 24);

type Reached<T> = { readonly item: T; readonly from: string | null; readonly nth: number };
/** What one part has from a place on, at least so many where it has them, each with the position its page was asked by
 *  and how many of that page it completes. */
function reached<T>(part: Part<T>, place: Place, nameOf: (item: T) => string, most: number) {
  const found: Reached<T>[] = [];
  const left = { withheld: false, sourceWithheld: false };
  let from = place.from;
  for (;;) {
    const page = part(from, most);
    left.withheld ||= page.withheld;
    left.sourceWithheld ||= page.sourceWithheld;
    const asked = from;
    found.push(...page.items.map((item, i) => ({ item, from: asked, nth: i + 1 })));
    if (asked === place.from) {
      const last = found.findLastIndex(({ item }) => markOf(asked, nameOf(item)) === place.given);
      if (last !== -1) found.splice(0, last + 1);
    }
    if (page.next === null || found.length >= most) return { found, left };
    from = page.next;
  }
}

/** A page over the parts. `first` says of two things of different parts which stands before the other: whichever is
 *  first, the order within a part is its own. `nameOf` tells the things of one part apart,
 *  or answers two alike that stand side by side. */
export function joinedPage<T>(
  parts: readonly Part<T>[],
  asked: Asked,
  first: (a: T, b: T) => boolean,
  nameOf: (item: T) => string,
): Outcome<ProjectsPage<T>, PositionMalformed> {
  const places = placesOf(asked.after, parts.length);
  if (!places.ok) return places;
  const limit = limitOf(asked.limit, PROJECTS_PAGE_MAX);
  const reads = parts.map((part, i) => reached(part, places.value[i] ?? START, nameOf, limit + 1));
  const taken = parts.map(() => 0);
  const items: T[] = [];
  const headOf = (i: number): T | undefined => reads[i]?.found[taken[i] ?? 0]?.item;
  const nextPart = (): number =>
    parts.reduce((best, _, i) => {
      const head = headOf(i);
      if (head === undefined) return best;
      const other = best === -1 ? undefined : headOf(best);
      return other === undefined || first(head, other) ? i : best;
    }, -1);
  for (let i = nextPart(); i !== -1 && items.length < limit; i = nextPart()) {
    items.push(headOf(i) as T);
    taken[i] = (taken[i] ?? 0) + 1;
  }
  const passed = (part: Part<T>, i: number): Place => {
    const last = reads[i]?.found[(taken[i] ?? 0) - 1];
    if (last === undefined) return places.value[i] ?? START;
    const next = part(last.from, last.nth).next;
    return { from: next ?? last.from, given: markOf(last.from, nameOf(last.item)) };
  };
  return accept({
    items,
    next: nextPart() === -1 ? null : positionOf(parts.map(passed)),
    withheld: reads.some(({ left }) => left.withheld),
    sourceWithheld: reads.some(({ left }) => left.sourceWithheld),
  });
}
