// A cure as it is read, and whether it stands: a later act that followed the norm, or the act itself undone. A cure is seen
// by who sees what it joins, and to any other it is as none.

import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as D from "@civicsmith/slice-determinations";
import { tellOfBreach } from "@civicsmith/slice-determinations";
import { actsBecame, cureSeen, determinationSeen, type Eyes, type Showing } from "./eyes.ts";
import { type CureKept, curesLinkedBy, curesLinkedTo } from "./kept.ts";
import {
  breachPart,
  breachReads,
  curesPart,
  eventNow,
  type InLine,
  isBreach,
  lineOf,
  normIn,
  readUnderIn,
  sameNorm,
  standingOf,
} from "./line.ts";
import { runIn, type State } from "./state.ts";
import { CURE_TOLD } from "./tables.ts";
import { dateHeld, dateSeen, dayOf, isDayBefore, orderSeen, undoneNot } from "./undoing.ts";
import { actKept, reasonedBy, writtenIn } from "./words.ts";

const keptAt = (state: State, determination: string): InLine => {
  const kept = lineOf(state, determination).find((one) => one.determination === determination);
  if (kept === undefined) throw new TypeError("breach-effects: a cure of no determination");
  return kept;
};
/** Under which determinations a cure is read: the last of the breach's line that names the norm, and of the later act's
 *  the same; `null` where the act itself was undone. */
export function readUnder(
  state: State,
  { breach, by, norm, portion }: CureKept,
): { readonly breach: D.DeterminationId; readonly by: D.DeterminationId | null } {
  const under = (determination: D.DeterminationId) =>
    readUnderIn(lineOf(state, determination), { norm, portion })?.determination ?? determination;
  return { breach: under(breach), by: "followed" in by ? under(by.followed) : null };
}

/** The same as a call is told it: of a line, by the determinations that it is told are of one act. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function readUnderFor(state: State, ctx: CallContext, cure: CureKept): ReturnType<typeof readUnder> {
  const under = (determination: D.DeterminationId) => {
    const told = determinationSeen(state, ctx, determination)?.eyes.line;
    const line = lineOf(state, determination).filter((one) => told?.has(one.determination) ?? true);
    return readUnderIn(line, cure)?.determination ?? determination;
  };
  return { breach: under(cure.breach), by: "followed" in cure.by ? under(cure.by.followed) : null };
}

/** Whether an event was before another, by all dates held. */
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
export const isBefore = (state: State, one: string, other: string): boolean =>
  isDayBefore(dateHeld(state, one), dateHeld(state, other));
type Because = D.CureShown["because"];
/** Why a later act cures a breach no more: the newest of its line isn't live or doesn't read that it followed the norm on every
 *  part that was broken; or it is no later act, being this very one since the two events were merged, or by what the dates of both say. */
function followedNot(state: State, cure: CureKept, followed: string, act: InLine): Because {
  const under = readUnderIn(lineOf(state, cure.breach), cure);
  const breach = under === null ? undefined : normIn(under, cure);
  const newest = lineOf(state, followed).at(-1);
  const isLive = newest !== undefined && standingOf(state, newest.determination) === "live";
  if (!isLive || breach === undefined || !curesPart(normIn(newest, cure), breach)) return "act_reads_otherwise";
  const isSame = eventNow(state, newest.event) === eventNow(state, act.event);
  return isSame || isBefore(state, newest.event, act.event) ? "order_untold" : null;
}
/** Why a cure that nobody ended doesn't stand, to a call, or `null` where it does. What cures a breach is told in the
 *  contract's rule of that name, and judged here and as one is linked alone. It stands only while the breach does. It goes
 *  by all that is held, whoever asks, but that an act whose event was withdrawn for the call, or whose papers went, tells it
 *  nothing more, and an event so withdrawn not whose a document is. */
// canon:c3fsvd — Cure
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
function standsNot(state: State, ctx: CallContext, cure: CureKept): Because {
  const { breach, by } = cure;
  const became = actsBecame(state, ctx, cure);
  if (became !== null) return became;
  if (!isBreach(breachReads(state, breach, cure))) return "breach_reads_otherwise";
  const act = keptAt(state, breach);
  return "followed" in by ? followedNot(state, cure, by.followed, act) : undoneNot(state, ctx, by, act);
}
/** Whether the days that the call sees say of a cure's order otherwise than all that are held: of a document, that it is the
 *  later, the older, or neither; of a later act, whether it came before the breach. */
// canon:m3nb22 — A count is a disclosure
function isDateWithheld({ state, ctx }: Eyes, { breach, by }: CureKept): boolean {
  const act = keptAt(state, breach);
  if ("undone" in by) {
    const { document } = by.undone;
    return orderSeen(state, ctx, document, act) !== orderSeen(state, state.given.whole(), document, act);
  }
  const newest = lineOf(state, by.followed).at(-1);
  if (newest === undefined || eventNow(state, newest.event) === eventNow(state, act.event)) return false;
  const isSeenBefore = isDayBefore(dateSeen(state, ctx, newest.event), dateSeen(state, ctx, act.event));
  return isSeenBefore !== isBefore(state, newest.event, act.event);
}
/** Whether a cure stands, to a call, or for the whole record where none is named: nobody ended it, and it still is one. */
export const cureStands = (state: State, cure: CureKept, ctx: CallContext = state.given.whole()): boolean =>
  cure.ended === null && standsNot(state, ctx, cure) === null;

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
    .some((cure) => sameNorm(cure, norm) && cureSeen(state, ctx, cure.cure) !== null && cureStands(state, cure, ctx));

/** Every cure of a breach of a line, and by a later act of it. */
const curesAlong = (state: State, line: string): readonly CureKept[] => {
  const found = lineOf(state, line).flatMap(({ determination }) => [
    ...curesLinkedTo(state, determination),
    ...curesLinkedBy(state, determination),
  ]);
  return [...new Map(found.map((cure) => [cure.cure, cure])).values()];
};
/** Tells the breach of each cure along a line that stands otherwise than was last told: whoever writes what may move one,
 *  an act or the consumer, asks it once that is written. Of one of which nothing was told yet, as of one just linked, it
 *  only keeps how it stands. */
export function tellCures(state: State, tx: Transaction, line: string): void {
  for (const cure of curesAlong(state, line)) {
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

/** A cure as a call that sees it is told it; `eyes` are those on the breach's project. What cured the breach is told by
 *  its kind alone: an act undone is never told as the norm followed. */
// canon:c3fsvd — Cure
export function cureShown(showing: Showing, cure: CureKept): D.CureShown {
  const { eyes } = showing;
  const { state, ctx } = eyes;
  const linked = actKept(state, cure.cure);
  if (linked === null) throw new TypeError("breach-effects: a cure no act linked");
  const norm = showing.thing(cure.norm);
  const { breach, by } = readUnderFor(state, ctx, cure);
  const because = cure.ended === null ? standsNot(state, ctx, cure) : null;
  const turnsOnOrder = cure.ended === null && (because === null || because === "order_untold");
  if (turnsOnOrder && isDateWithheld(eyes, cure)) showing.leaveOut();
  return {
    cure: cure.cure,
    breach,
    norm,
    portion: norm === null ? null : cure.portion,
    part: norm === null || !eyes.tellsOfBreach(cure) ? null : breachPart(state, cure.breach, cure),
    by:
      "undone" in cure.by
        ? { undone: cure.by.undone, on: dayOf(state, cure.by) }
        : { followed: by ?? cure.by.followed },
    linkedBy: linked.by,
    at: linked.at,
    why: writtenIn(eyes, cure.cure, "reason"),
    ended: cure.ended === null ? null : reasonedBy(eyes, cure.ended),
    stands: cure.ended === null && because === null,
    because,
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
  const { state, ctx } = eyes;
  const line = lineOf(state, kept.determination).filter(({ determination }) => eyes.line.has(determination));
  const ofLine = (linked: (state: State, determination: string) => readonly CureKept[]) =>
    line.flatMap(({ determination }) => linked(state, determination));
  return {
    curedBy: shownTo(
      eyes,
      ofLine(curesLinkedTo).filter((cure) => readUnderFor(state, ctx, cure).breach === kept.determination),
    ),
    cures: shownTo(
      eyes,
      ofLine(curesLinkedBy).filter((cure) => readUnderFor(state, ctx, cure).by === kept.determination),
    ),
  };
};
