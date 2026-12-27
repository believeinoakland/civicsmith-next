// A cure as it is read, and whether it stands. A cure is seen by who sees both its determinations, and to any other it
// is as none.

import { compare } from "@civicsmith/found-civil-time";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as D from "@civicsmith/slice-determinations";
import { tellOfBreach } from "@civicsmith/slice-determinations";
import { eventDateHeld } from "@civicsmith/substrate-time";
import { cureSeen, type Eyes, type Showing } from "./eyes.ts";
import { type CureKept, curesLinkedBy, curesLinkedTo } from "./kept.ts";
import { breachReadUnder, type InLine, lastFinding, lineOf, sameNorm, standingOf } from "./line.ts";
import { runIn, type State } from "./state.ts";
import { CURE_TOLD } from "./tables.ts";
import { actKept, reasonedBy, writtenIn } from "./words.ts";

const keptAt = (state: State, determination: string): InLine => {
  const kept = lineOf(state, determination).find((one) => one.determination === determination);
  if (kept === undefined) throw new TypeError("breach-effects: a cure of no determination");
  return kept;
};
/** Under which determinations a cure is read: the last of the breach's line that finds the breach, and the last of the
 *  curing line that finds its act compliant. */
export function readUnder(
  state: State,
  cure: CureKept,
): { readonly breach: D.DeterminationId; readonly by: D.DeterminationId } {
  const breach = breachReadUnder(lineOf(state, cure.breach), cure);
  const by = lastFinding(lineOf(state, cure.by), cure, "compliant");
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
  const newest = lineOf(state, cure.by).at(-1);
  if (newest === undefined || standingOf(state, newest.determination) !== "live") return false;
  const complies = newest.norms.some((one) => one.determined === "compliant" && sameNorm(one, cure));
  return complies && !isBefore(state, newest.event, keptAt(state, cure.breach).event);
}

/** Whether a breach, by its line and norm, has a cure standing that a call may see. One it doesn't see is told by
 *  nothing. */
export const cureStandsSeen = (
  state: State,
  ctx: CallContext,
  line: readonly InLine[],
  norm: { readonly norm: string; readonly portion: string | null },
): boolean =>
  line
    .flatMap(({ determination }) => curesLinkedTo(state, determination))
    .some((cure) => sameNorm(cure, norm) && cureSeen(state, ctx, cure.cure) !== null && cureStands(state, cure));

/** Tells the breach of each cure by a line that stands otherwise than was last told: whoever writes what may move one, an
 *  act or the consumer, asks it once that is written. Of one of which nothing was told yet, as of one just linked, it
 *  only keeps how it stands. */
export function tellCures(state: State, tx: Transaction, line: string): void {
  for (const cure of lineOf(state, line).flatMap(({ determination }) => curesLinkedBy(state, determination))) {
    if (cure.ended !== null) continue;
    const stands = cureStands(state, cure) ? 1 : 0;
    const told = state.row(sql`SELECT stands FROM ${CURE_TOLD} WHERE cure = ${cure.cure}`);
    if (told?.stands === stands) continue;
    runIn(
      tx,
      sql`INSERT INTO ${CURE_TOLD} (cure, breach, stands) VALUES (${cure.cure}, ${cure.breach}, ${stands}) ON CONFLICT (cure) DO UPDATE SET stands = excluded.stands`,
    );
    if (told === null) continue;
    const { breach } = readUnder(state, cure);
    tellOfBreach(state.given.determinations, tx, breach, "cure_moved");
  }
}

/** A cure as a call that sees it is told it; `eyes` are those on the breach's project. */
export function cureShown(showing: Showing, cure: CureKept): D.CureShown {
  const { eyes } = showing;
  const { state } = eyes;
  const linked = actKept(state, cure.cure);
  if (linked === null) throw new TypeError("breach-effects: a cure no act linked");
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
const shownTo = (eyes: Eyes, cures: readonly CureKept[]): readonly D.CureShown[] =>
  cures.flatMap(({ cure }) => {
    const seen = cureSeen(eyes.state, eyes.ctx, cure);
    return seen === null ? [] : [cureShown(seen.eyes.showing(), seen.kept)];
  });
/** The cures shown on a determination's page: those of its breaches, and those of others' by it. */
export const curesShown = (eyes: Eyes, kept: InLine): Pick<D.DeterminationHeld, "curedBy" | "cures"> => {
  const { state } = eyes;
  const line = lineOf(state, kept.determination);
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
