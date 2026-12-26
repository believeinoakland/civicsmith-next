// Whether the amount that a fact adjusts counts: worked out over the facts and figures that the asker reads, so that every
// package which adds money facts judges an adjustment alike.
import { type Figure, statesCounted } from "@civicsmith/found-calc";
import type { MoneyFactId } from "@civicsmith/substrate-money";
import type { AdjustedReader } from "../contract.ts";

type Read = NonNullable<ReturnType<AdjustedReader["fact"]>>;

/** Whether two facts state one amount, as `found/calc` reads it. */
function isOneAmount(one: Read, other: Read): boolean {
  const given = ({ id, figure }: Read) => ({
    id,
    figure: figure as Figure,
    standing: "undetermined" as const,
    place: null,
  });
  return one.id === other.id || statesCounted([given(one), given(other)], null).ok;
}

// What a fact adjusts is never of its own figure, nor above it, so this ends.
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export function adjustedCounts(
  { adjusts }: Pick<Read, "adjusts">,
  reader: AdjustedReader,
): readonly MoneyFactId[] | null {
  if (adjusts === null) return [];
  const adjusted = reader.fact(adjusts);
  if (adjusted === null) return null;
  const figure = reader.figure(adjusts);
  if (figure.isAsked) {
    if (figure.counts === "waits") return [adjusts];
    const counts = figure.counts === null ? null : reader.fact(figure.counts);
    return counts !== null && isOneAmount(counts, adjusted) ? [adjusts, counts.id] : null;
  }
  // Several states may give one amount, each adjusting its own source's state of another; the one named is told first.
  for (const id of figure.states.toSorted((a, b) => Number(b === adjusts) - Number(a === adjusts))) {
    const state = reader.fact(id);
    if (state === null || !isOneAmount(state, adjusted)) continue;
    const by = adjustedCounts(state, reader);
    if (by !== null) return [...by, adjusts, id];
  }
  return null;
}
