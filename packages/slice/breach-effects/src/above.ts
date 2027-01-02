// What the packages above are answered of a part of a harm, of a cure, and of a breach by both. What applies no sight is
// shown to nobody by this package.
import type { Id } from "@civicsmith/kernel-grammar";
import { determinationsMark, restsOnHeld } from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { cureShown, cureStands, cureStandsSeen, readUnder } from "./cures.ts";
import { consequenceSeen, cureSeen, wholeEyes } from "./eyes.ts";
import { allAddressed, consequenceShown, partRead } from "./harm.ts";
import {
  type ConsequenceKept,
  type CureKept,
  consequenceKept,
  cureKept,
  curesLinkedTo,
  partsRecordedOn,
  replacedBy,
  statementsOn,
} from "./kept.ts";
import { isBreach, isCleared, lineOf, normIn, readUnderIn, sameNorm, standingOf, withdrawnAt } from "./line.ts";
import { idOf, State } from "./state.ts";
import { datedBy, orderSeen, undoneNot } from "./undoing.ts";
import { accept, refuse } from "./values.ts";

type Asked = Parameters<typeof C.breachEnded>[3][number];
/** What settles each norm asked about: that the evidence now shows no breach of it, or a cure of it; and whether all that
 *  the breaches of those did was put right, by the sight of the whole record and by that of the call, wherever in the line a
 *  part is read. */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export const breachEnded: typeof C.breachEnded = (handle, ctx, determination, norms) => {
  const state = State.of(handle).during(ctx);
  const line = lineOf(state, determination);
  const newest = line.at(-1);
  if (newest === undefined) return null;
  const isLive = standingOf(state, newest.determination) === "live";
  // A line is of one act, so a norm that the newest leaves out reads for the act as the last that names it has it.
  const isClearedNow = (one: Asked): boolean => {
    const under = readUnderIn(line, one);
    const now = under === null ? undefined : normIn(under, one);
    return now !== undefined && isCleared(now);
  };
  const restored = norms.map((one) => ({
    norm: one.norm,
    portion: one.portion,
    by:
      isLive && isClearedNow(one)
        ? ("determination" as const)
        : cureStandsSeen(state, ctx, line, one)
          ? ("cure" as const)
          : null,
  }));
  const eyes = wholeEyes(state, determination);
  const parts = line
    .flatMap((one) => partsRecordedOn(state, one.determination))
    .filter((part) => norms.some((one) => sameNorm(one, part)));
  const addressed = allAddressed(parts.map((part) => consequenceShown(eyes, part)));
  const seen = parts.map((part) => {
    const one = consequenceSeen(state, ctx, part.consequence);
    return one?.eyes.tellsOfBreach(part) === true ? one : null;
  });
  const told = allAddressed(seen.flatMap((one) => (one === null ? [] : [consequenceShown(one.eyes, one.kept)])));
  // Where a part is kept from the call, that all is put right, or nothing recorded, may be otherwise.
  const addressedSeen = seen.includes(null) && told !== "not_addressed" ? "undetermined" : told;
  return { restored, addressed, addressedSeen };
};

// ---- one part, one cure ----

export const consequenceOf: typeof C.consequenceOf = (handle, ctx, id) => {
  const seen = consequenceSeen(State.of(handle).during(ctx), ctx, id);
  return seen === null ? refuse("consequence_unknown") : accept(consequenceShown(seen.eyes, seen.kept));
};
export const cureOf: typeof C.cureOf = (handle, ctx, id) => {
  const seen = cureSeen(State.of(handle).during(ctx), ctx, id);
  return seen === null ? refuse("cure_unknown") : accept(cureShown(seen.eyes.showing(), seen.kept));
};

type Outcome = NonNullable<ReturnType<typeof C.outcomeStands>>;
const isLive = (state: State, determination: string): boolean => standingOf(state, determination) === "live";
const isPending = (state: State, determination: string): boolean =>
  restsOnHeld(state.given.determinations, idOf(determination));
/** An outcome of these determinations, marked while a case may state it, and them with it. */
function outcomeOf(
  state: State,
  of: Outcome["of"],
  statement: Outcome["statement"],
  stands: Outcome["stands"],
): Outcome {
  return { of, statement, stands, mark: stands === true ? determinationsMark(state.given.determinations, of) : null };
}
/** A part: its norm reads that it wasn't followed, nobody replaced it, its latest statement says that it is addressed, and
 *  its determination is live. */
function partOutcome(state: State, part: ConsequenceKept): Outcome {
  const { determination: of, breachReads } = partRead(state, part);
  const [latest] = statementsOn(state, part.consequence);
  const holds = () =>
    replacedBy(state, part.consequence) === null &&
    latest?.addressed === true &&
    isBreach(breachReads) &&
    isLive(state, of);
  return outcomeOf(state, [of], latest?.act ?? null, isPending(state, of) ? null : holds());
}
/** A cure: it stands, and the determination of its breach is live. Where a later determination of the curing act finds
 *  otherwise it doesn't, whatever that one rests on. */
function cureOutcome(state: State, cure: CureKept): Outcome {
  const { breach, by } = readUnder(state, cure);
  const of = by === null ? [breach] : [breach, by];
  const pending = of.some((one) => isPending(state, one));
  const isReplaced = by !== null && standingOf(state, by) === "superseded";
  const holds = () => !isReplaced && cureStands(state, cure) && isLive(state, breach);
  return outcomeOf(state, of, null, pending ? null : holds());
}
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export const outcomeStands: typeof C.outcomeStands = (handle, outcome) => {
  const state = State.of(handle);
  const part = consequenceKept(state, outcome);
  if (part !== null) return partOutcome(state, part);
  const cure = cureKept(state, outcome);
  return cure === null ? null : cureOutcome(state, cure);
};
/** The cures linked along a line that nobody ended, each with what it goes by. */
// canon:c3fsvd — Cure
export const curesLinked: typeof C.curesLinked = (handle, sight, determination) => {
  const state = State.of(handle);
  return lineOf(state, determination)
    .flatMap((act) => curesLinkedTo(state, act.determination).map((one) => ({ ...one, act })))
    .filter(({ ended }) => ended === null)
    .flatMap(({ cure, norm, portion, by, act }) => {
      const later = "undone" in by ? undefined : lineOf(state, by.followed).at(-1);
      // A document's by the id kept: what was withdrawn of an event before it was joined to another is found by that alone.
      const event = "undone" in by ? by.shownIn : later?.event;
      const document =
        "undone" in by
          ? {
              id: by.undone.document as Id<string>,
              isOwnStill: undoneNot(state, sight, by, act) !== "not_the_office",
            }
          : null;
      if (event === undefined) return [];
      const { project } = later ?? act;
      return [{ cure, norm, portion, event, document, later: later?.determination ?? null, project }];
    });
};
export const eventWithdrawnAt: typeof C.eventWithdrawnAt = (handle, sight, event) =>
  withdrawnAt(State.of(handle), sight, event);
/** Where the office's own document shows an act undone, and where it gives its day. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export const undoingOf: typeof C.undoingOf = (handle, id) => {
  const state = State.of(handle);
  const cure = cureKept(state, id);
  if (cure === null || !("undone" in cure.by)) return null;
  const fact = datedBy(state, cure.by);
  return fact === null ? null : { shows: cure.by.undone, dated: fact.passage, on: fact.value.value };
};
/** Whether the days that a sight sees, and all that are held, say that the office's document came before the act. */
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
export const isUndoingBefore: typeof C.isUndoingBefore = (handle, sight, id) => {
  const state = State.of(handle);
  const cure = cureKept(state, id);
  if (cure === null || !("undone" in cure.by)) return false;
  const act = lineOf(state, cure.breach).find(({ determination }) => determination === cure.breach);
  const { document } = cure.by.undone;
  return (
    act !== undefined && [sight, state.given.whole()].every((by) => orderSeen(state, by, document, act) === "earlier")
  );
};
