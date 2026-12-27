// What the packages above are answered of a part of a harm, of a cure, and of a breach by both. What applies no sight is
// shown to nobody by this package.
import { determinationsMark, restsOnHeld } from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { cureShown, cureStands, cureStandsSeen, readUnder } from "./cures.ts";
import { consequenceSeen, cureSeen, wholeEyes } from "./eyes.ts";
import { allAddressed, consequenceShown, partReadUnder } from "./harm.ts";
import {
  type ConsequenceKept,
  type CureKept,
  consequenceKept,
  cureKept,
  partsRecordedOn,
  replacedBy,
  statementsOn,
} from "./kept.ts";
import { isBreach, lineOf, sameNorm, standingOf } from "./line.ts";
import { idOf, State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** What shows each norm restored that a determination, or one after it in its line, found broken; and whether all that
 *  those breaches did was put right, by the sight of the whole record, wherever in the line a part is read. */
// canon:v2vz12 — Ending is a member's act, refused unless every pursued norm is shown complied with again and the consequences read addressed, or there was no breach
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export const breachEnded: typeof C.breachEnded = (handle, ctx, determination) => {
  const state = State.of(handle).during(ctx);
  const line = lineOf(state, determination);
  const at = line.findIndex((one) => one.determination === determination);
  const newest = line.at(-1);
  if (at < 0 || newest === undefined) return null;
  const found = line.slice(at).flatMap(({ norms }) => norms.filter((one) => isBreach(one) || one.wasBroken));
  const broken = found.filter((one, at) => found.findIndex((other) => sameNorm(one, other)) === at);
  const complies =
    standingOf(state, newest.determination) === "live"
      ? newest.norms.filter((one) => one.determined === "compliant")
      : [];
  const restored = broken.map((one) => ({
    norm: one.norm,
    portion: one.portion,
    by: complies.some((other) => sameNorm(one, other))
      ? ("determination" as const)
      : cureStandsSeen(state, ctx, line, one)
        ? ("cure" as const)
        : null,
  }));
  const eyes = wholeEyes(state, determination);
  const parts = line
    .flatMap((one) => partsRecordedOn(state, one.determination))
    .filter((part) => broken.some((one) => sameNorm(one, part)))
    .map((part) => consequenceShown(eyes, part));
  return { restored, addressed: allAddressed(parts) };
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
/** A part: nobody replaced it, its latest statement says that it is addressed, and its determination is live. */
function partOutcome(state: State, part: ConsequenceKept): Outcome {
  const of = partReadUnder(state, part);
  const [latest] = statementsOn(state, part.consequence);
  const holds = replacedBy(state, part.consequence) === null && latest?.addressed === true;
  const stands = isPending(state, of) ? null : holds && isLive(state, of);
  return outcomeOf(state, [of], latest?.act ?? null, stands);
}
/** A cure: it stands, and the determination of its breach is live. Where a later determination of the curing act finds
 *  otherwise it doesn't, whatever that one rests on. */
function cureOutcome(state: State, cure: CureKept): Outcome {
  const { breach, by } = readUnder(state, cure);
  const pending = [breach, by].some((one) => isPending(state, one));
  const holds = () => standingOf(state, by) !== "superseded" && cureStands(state, cure) && isLive(state, breach);
  return outcomeOf(state, [breach, by], null, pending ? null : holds());
}
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export const outcomeStands: typeof C.outcomeStands = (handle, outcome) => {
  const state = State.of(handle);
  const part = consequenceKept(state, outcome);
  if (part !== null) return partOutcome(state, part);
  const cure = cureKept(state, outcome);
  return cure === null ? null : cureOutcome(state, cure);
};
