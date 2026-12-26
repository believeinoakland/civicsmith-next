// One page of what the three packages of a project keep. Each is asked for its part, from the place reached in it, and
// what they give is put in one order. The position names a place in each of the three, always: where the part's page began
// that the last thing given of it was on, and a mark of that thing. The part is asked again from there, and what stands up
// to the marked thing is passed over. It is so of a part that ended and of one that goes on, so nothing in the position
// tells the two apart, and it holds no word of a member's.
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
const positionOf = (places: readonly Place[]): string => JSON.stringify(places.map(({ from, given }) => [from, given]));

/** The mark of a thing: its name and which it is of the things of that name, counted from the place its part is asked
 *  from. */
const markOf = (from: string | null, name: string, nth: number): string =>
  sha256(JSON.stringify([from, name, nth])).slice(0, 24);

/** Counts the things of each name, from the first. */
function counting(): (name: string) => number {
  const known = new Map<string, number>();
  return (name) => {
    const nth = (known.get(name) ?? 0) + 1;
    known.set(name, nth);
    return nth;
  };
}

type Reached<T> = { readonly item: T; readonly from: string | null; readonly mark: string };
/** What one part has past a place, at least so many where it has them, each with the position its page was asked by and
 *  its mark. Where what was marked is there no more, the part is told again from where that page began. */
function reached<T>(part: Part<T>, place: Place, nameOf: (item: T) => string, most: number) {
  const found: Reached<T>[] = [];
  const since = counting();
  let past = place.given === null ? 0 : -1;
  const left = { withheld: false, sourceWithheld: false };
  let from = place.from;
  for (;;) {
    const page = part(from, most);
    left.withheld ||= page.withheld;
    left.sourceWithheld ||= page.sourceWithheld;
    const [asked, onPage] = [from, counting()];
    for (const item of page.items) {
      const name = nameOf(item);
      found.push({ item, from: asked, mark: markOf(asked, name, onPage(name)) });
      if (markOf(place.from, name, since(name)) === place.given) past = found.length;
    }
    // What was marked was on one page, however few are asked for now.
    if (page.next === null || found.length >= (past === -1 ? PROJECTS_PAGE_MAX + 1 : past + most))
      return { found: found.slice(Math.max(past, 0)), left };
    from = page.next;
  }
}

/** A page over the parts. `first` says of two things of different parts which stands before the other: whichever is
 *  first, the order within a part is its own. `nameOf` tells the things of one part apart, or answers alike two that
 *  always stand in one order, and says nothing that may change between two pages. */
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
  const passed = reads.map(({ found }, i): Place => {
    const last = found[(taken[i] ?? 0) - 1];
    return last === undefined ? (places.value[i] ?? START) : { from: last.from, given: last.mark };
  });
  return accept({
    items,
    next: nextPart() === -1 ? null : positionOf(passed),
    withheld: reads.some(({ left }) => left.withheld),
    sourceWithheld: reads.some(({ left }) => left.sourceWithheld),
  });
}
