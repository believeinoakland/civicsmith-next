// What is left of how the papers' own sentences stand to each other once some of them are gone. Whoever is shown the others is told
// nothing by it of those that went, and none of the others passes for what it isn't: an old line never stands without the one that the
// AI says replaces it, and a heading or a condition never as an answer.

import type { AnswerSearched, SearchedLeft } from "../contract.ts";

/** Which sentences go, with those that are gone. One that another replaces goes with any of those that may have replaced it, unless
 *  another entry for it is whole, and whatever else needs it: with several nobody knows which was the one. And what stood only beneath
 *  sentences that are gone goes with them. Each that goes may take others along. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function wentAlong(
  gone: ReadonlySet<number>,
  { with: needed = [], replaced = [] }: Pick<AnswerSearched, "with" | "replaced">,
): ReadonlySet<number> {
  const went = new Set(gone);
  const isAlone = (at: number): boolean => {
    const entries = replaced.filter((one) => one.at === at);
    const above = needed.filter(({ needs }) => needs.includes(at));
    return (
      (entries.length > 0 && entries.every(({ by }) => by.some((one) => went.has(one)))) ||
      (above.length > 0 && above.every((one) => went.has(one.at)))
    );
  };
  const all = [...new Set([...replaced.map(({ at }) => at), ...needed.flatMap(({ needs }) => needs)])];
  for (let more = true; more; ) {
    const next = all.filter((at) => !went.has(at) && isAlone(at));
    for (const at of next) went.add(at);
    more = next.length > 0;
  }
  return went;
}

/** The notes and how the sentences stand to each other, of those that `isLeft` leaves, at their places among these. A list that would be
 *  empty isn't there, so that its absence says nothing. */
export function searchedLeft(
  { notes: all, with: needed, first, replaced }: Pick<AnswerSearched, "notes" | "with" | "first" | "replaced">,
  of: number,
  isLeft: (at: number) => boolean,
): { readonly searched: SearchedLeft; readonly stay: readonly number[] } {
  const gone = new Set([...Array(of).keys()].filter((at) => !isLeft(at)));
  const went = wentAlong(gone, { ...(needed && { with: needed }), ...(replaced && { replaced }) });
  const stay = [...Array(of).keys()].filter((at) => !went.has(at));
  const placesOf = (some: readonly number[]): readonly number[] =>
    some.flatMap((at) => (went.has(at) ? [] : [stay.indexOf(at)]));
  // A note is of its own sentence's page, and the same for each paper that has it, so it tells nothing of what goes.
  const notes = all.flatMap((note): typeof all => {
    const [at] = placesOf([note.at]);
    if (at === undefined) return [];
    if (note.why !== "next_shown") return [{ ...note, at }];
    const [next] = placesOf([note.next]);
    if (next !== undefined) return [{ ...note, at, next }];
    // The line that may change it stood there by another paper alone. One that asks something, or is a row, has its word.
    return all.some((other) => other.at === note.at && other !== note) ? [] : [{ at, why: "around" }];
  });
  const left = {
    with: (needed ?? []).flatMap((one) => {
      const needs = placesOf(one.needs);
      return needs.length === 0 ? [] : placesOf([one.at]).map((at) => ({ at, needs }));
    }),
    replaced: (replaced ?? []).flatMap(({ at, by }) =>
      by.some((one) => went.has(one)) ? [] : placesOf([at]).map((place) => ({ at: place, by: placesOf(by) })),
    ),
    first: placesOf(first ?? []),
  };
  return {
    stay,
    searched: {
      ...{ withheld: true, notes },
      ...(left.with.length === 0 ? {} : { with: left.with }),
      ...(left.replaced.length === 0 ? {} : { replaced: left.replaced }),
      ...(left.first.length === 0 ? {} : { first: left.first }),
    },
  };
}
