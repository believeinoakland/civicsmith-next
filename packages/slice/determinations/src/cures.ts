// A cure as it is read, and whether it stands. A cure is seen by who sees both its determinations, and to any other it
// is as none.
import { compare } from "@civicsmith/found-civil-time";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { eventDateHeld } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { EFFECTS, type EffectOf } from "./effects.ts";
import { cureSeen, type Eyes, type Showing } from "./eyes.ts";
import { tell } from "./feed.ts";
import type { CuresShown } from "./forms.ts";
import {
  type CureKept,
  curesLinkedBy,
  curesLinkedTo,
  type DeterminationKept,
  determinationKept,
  lineOf,
} from "./kept.ts";
import { sameNorm } from "./spelling.ts";
import { breachReadUnder, lastFinding, standingOf } from "./standing.ts";
import type { State } from "./state.ts";
import { actKept, reasonedBy, writtenIn } from "./words.ts";

const keptAt = (state: State, determination: string): DeterminationKept => {
  const kept = determinationKept(state, determination);
  if (kept === null) throw new TypeError("determinations: a cure of no determination");
  return kept;
};
/** The line that a determination a cure names is in. Which one of it the cure is read under is worked out, as that of a
 *  breach is. */
const lineWith = (state: State, determination: string): readonly DeterminationKept[] =>
  lineOf(state, keptAt(state, determination).line);
/** Under which determinations a cure is read: the last of the breach's line that finds the breach, and the last of the
 *  curing line that finds its act compliant. */
function readUnder(
  state: State,
  cure: CureKept,
): { readonly breach: C.DeterminationId; readonly by: C.DeterminationId } {
  const breach = breachReadUnder(lineWith(state, cure.breach), cure);
  const by = lastFinding(lineWith(state, cure.by), cure, "compliant");
  return { breach: breach?.determination ?? cure.breach, by: by?.determination ?? cure.by };
}

/** Whether a date is before another by what the two say: where they overlap, or either is unknown, they don't say. */
export const isBefore = (state: State, one: string, other: string): boolean => {
  const [first, second] = [eventDateHeld(state.given.time, one), eventDateHeld(state.given.time, other)];
  return first !== null && second !== null && compare(first, second) === "before";
};
/** Whether a cure stands, for whoever asks: nobody ended it; the newest of the curing line is live and finds its act
 *  compliant with the norm; and the dates of the two acts don't say that it came before the breach. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export function cureStands(state: State, cure: CureKept): boolean {
  if (cure.ended !== null) return false;
  const newest = lineWith(state, cure.by).at(-1);
  if (newest === undefined || standingOf(state, newest).is !== "live") return false;
  const complies = newest.norms.some((one) => one.outcome === "compliant" && sameNorm(one, cure));
  return complies && !isBefore(state, newest.event, keptAt(state, cure.breach).event);
}

/** Whether a breach, by its line and norm, has a cure standing that a call may see. One it doesn't see is told by
 *  nothing. */
export const cureStandsSeen = (
  state: State,
  ctx: CallContext,
  line: readonly DeterminationKept[],
  norm: { readonly norm: string; readonly portion: string | null },
): boolean =>
  line
    .flatMap(({ determination }) => curesLinkedTo(state, determination))
    .some((cure) => sameNorm(cure, norm) && cureSeen(state, ctx, cure.cure) !== null && cureStands(state, cure));

/** Reads which cures by a line stand, before an act that may change that, and returns what tells the breach of each
 *  that stands otherwise once the act is written. */
export function watchCuresBy(state: State, line: string, did: EffectOf): (tx: Transaction) => void {
  if (!EFFECTS[did].ofCured) return () => {};
  const linked = () => lineOf(state, line).flatMap(({ determination }) => curesLinkedBy(state, determination));
  const stood = new Map(linked().map((cure) => [cure.cure, cureStands(state, cure)]));
  return (tx) => {
    for (const cure of linked()) {
      if (cureStands(state, cure) === stood.get(cure.cure)) continue;
      const { breach } = readUnder(state, cure);
      tell(state, tx, { determination: breach, project: keptAt(state, breach).project }, "cure_moved");
    }
  };
}

/** A cure as a call that sees it is told it; `eyes` are those on the breach's project. */
export function cureShown(showing: Showing, cure: CureKept): C.CureShown {
  const { eyes } = showing;
  const { state } = eyes;
  const linked = actKept(state, cure.cure);
  if (linked === null) throw new TypeError("determinations: a cure no act linked");
  const norm = showing.thing(cure.norm);
  return {
    cure: cure.cure,
    ...readUnder(state, cure),
    norm,
    portion: norm === null ? null : cure.portion,
    linkedBy: linked.by,
    at: linked.at,
    why: writtenIn(eyes, cure.cure, "reason"),
    ended: cure.ended === null ? null : reasonedBy(eyes, cure.ended),
    stands: cureStands(state, cure),
    withheld: showing.withheld,
  };
}
const shownTo = (eyes: Eyes, cures: readonly CureKept[]): readonly C.CureShown[] =>
  cures.flatMap(({ cure }) => {
    const seen = cureSeen(eyes.state, eyes.ctx, cure);
    return seen === null ? [] : [cureShown(seen.eyes.showing(), seen.kept)];
  });
export const curesShown: CuresShown = (eyes, kept) => {
  const { state } = eyes;
  const line = lineOf(state, kept.line);
  const ofLine = (linked: (state: State, determination: string) => readonly CureKept[]) =>
    line.flatMap(({ determination }) => linked(state, determination));
  return {
    curedBy: shownTo(
      eyes,
      ofLine(curesLinkedTo).filter((cure) => readUnder(state, cure).breach === kept.determination),
    ),
    cures: shownTo(
      eyes,
      ofLine(curesLinkedBy).filter((cure) => readUnder(state, cure).by === kept.determination),
    ),
  };
};
