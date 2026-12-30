// Whether a portion of a norm stood on a day, by what ended it or moved it to another place alone.
import type { InForceAnswer } from "@civicsmith/substrate-norms";
import type { Ends } from "./act.ts";

type FactId = Extract<InForceAnswer["reason"], { readonly movedBy: unknown }>["movedBy"];
/** Something by which it stands no more, or no longer at its place: the first and the last day that may be the first on
 *  which that is so, each `null` where it isn't known; and the relation that says so, `null` for the norm's own end.
 *  `isPart`: it was done to a part of the portion, or to something that it may be part of, so that the most it leaves is
 *  that it isn't known whether the portion stands as it did. `hasLeft`: it ended a section that holds the portion, which
 *  may have been moved out of it by then, and so ended nothing of it. `isUndated`: it comes at an event that no paper gives
 *  a day. `isUndone`: whether what it goes by had been taken back by a day, or may have been, so that from then on it ends
 *  nothing for certain. */
export type Turn = Ends & {
  readonly id: FactId | null;
  readonly isMove: boolean;
  readonly isPart: boolean;
  readonly hasLeft?: boolean;
  readonly isUndated?: boolean;
  readonly isUndone?: (date: string) => boolean;
};

/** A day some days after another, or before it. */
export const dayBeside = (day: string, days: number): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

const isBefore = (one: Turn, other: Turn): boolean =>
  one.last !== null && other.first !== null && one.last < other.first;
/** Whether an end may have come with a move; one of which no day is known is held to be none. */
const mayBeOne = (end: Turn, move: Turn): boolean =>
  (move.first !== null || move.last !== null) && !isBefore(end, move) && !isBefore(move, end);

/** What that comes to on a day; `null` where nothing had begun by then. What moved it ends nothing, nor does an end that
 *  may have come with the move: from then on it isn't known here whether it stands. */
// canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
export function endedOn(turns: readonly Turn[], date: string): InForceAnswer | null {
  const [moves, ends] = [turns.filter(({ isMove }) => isMove), turns.filter(({ isMove }) => !isMove)];
  const over = ends.find(
    (one) =>
      !one.isPart &&
      one.hasLeft !== true &&
      one.last !== null &&
      date >= one.last &&
      one.isUndone?.(date) !== true &&
      !moves.some((move) => mayBeOne(one, move)),
  );
  if (over !== undefined)
    return { answer: "not_in_force", reason: { excludedBy: "end", boundBy: over.id }, version: null };
  const hasBegun = ({ first }: Turn): boolean => first === null || date >= first;
  const by = moves.find(hasBegun)?.id ?? null;
  if (by !== null) return { answer: "undetermined", reason: { movedBy: by }, version: null };
  return ends.some(hasBegun) ? { answer: "undetermined", reason: { boundNotStated: "end" }, version: null } : null;
}
