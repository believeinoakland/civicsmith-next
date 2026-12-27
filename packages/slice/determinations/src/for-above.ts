// What the packages above are answered of a finding, a figure and a breach. Each names a record or a pin of theirs, and
// what applies no sight is shown to nobody by this package.
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { cureShown, cureStands, cureStandsSeen, readUnder } from "./cures.ts";
import { consequenceSeen, cureSeen, eyesOn, wholeEyes } from "./eyes.ts";
import { figureNow as figureOf, figurePin } from "./figures.ts";
import { findingNow, judgeFinding as judge } from "./findings.ts";
import { allAddressed, consequenceShown, partReadUnder } from "./harm.ts";
import {
  type ConsequenceKept,
  type CureKept,
  consequenceKept,
  cureKept,
  determinationKept,
  latestLook,
  lineOf,
  partsRecordedOn,
  replacedBy,
  restsAt,
  statementsOn,
  supersededBy,
} from "./kept.ts";
import { markOf } from "./reading.ts";
import { isOurs, sameNorm } from "./spelling.ts";
import { breachStandsOf, isBreach, standingOf, standingShown } from "./standing.ts";
import { State } from "./state.ts";
import { DETERMINATION, RESTS } from "./tables.ts";
import { accept, refuse } from "./values.ts";

export const judgeFinding: typeof C.judgeFinding = async (handle, ctx, project, asked) => {
  const judged = await judge(State.of(handle), ctx, project, asked);
  return judged.ok ? accept({ rests: judged.value.rests, pin: judged.value.pin }) : judged;
};
export const findingStands: typeof C.findingStands = (handle, pin) => {
  const { rests, because } = findingNow(State.of(handle), pin);
  return { rests, because };
};
/** To a call that may not read the project's work, a figure of it reads as one it may not see. */
export const figureNow: typeof C.figureNow = (handle, ctx, project, from, stood) => {
  const state = State.of(handle);
  const eyes = eyesOn(state, ctx, project);
  if (eyes !== null) return figureOf(eyes, from, stood);
  if (stood === null) return refuse("calculation" in from ? "calculation_unknown" : "fact_unknown");
  return accept({
    figure: { from: null, value: null, grade: null, removed: [] },
    moved: false,
    pin: figurePin(state, from),
  });
};
export const breachStands: typeof C.breachStands = (handle, determination: Id<string>) => {
  const state = State.of(handle);
  const kept = determinationKept(state, determination);
  return kept === null ? null : breachStandsOf(state, kept);
};

/** What shows each norm restored that a determination, or one after it in its line, found broken; and whether all that
 *  those breaches did was put right, by the sight of the whole record, wherever in the line a part is read. */
// canon:v2vz12 — Ending is a member's act, refused unless every pursued norm is shown complied with again and the consequences read addressed, or there was no breach
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export const breachEnded: typeof C.breachEnded = (handle, ctx, determination) => {
  const state = State.of(handle);
  const kept = determinationKept(state, determination);
  if (kept === null) return null;
  const line = lineOf(state, kept.line);
  const newest = line.at(-1) ?? kept;
  const found = line.filter(({ n }) => n >= kept.n).flatMap(({ norms }) => norms.filter(isBreach));
  const broken = found.filter((one, at) => found.findIndex((other) => sameNorm(one, other)) === at);
  const complies =
    standingOf(state, newest).is === "live" ? newest.norms.filter((one) => one.outcome === "compliant") : [];
  const restored = broken.map((one) => ({
    norm: one.norm,
    portion: one.portion,
    by: complies.some((other) => sameNorm(one, other))
      ? ("determination" as const)
      : cureStandsSeen(state, ctx, line, one)
        ? ("cure" as const)
        : null,
  }));
  const eyes = wholeEyes(state, kept.project);
  const parts = line
    .flatMap((one) => partsRecordedOn(state, one.determination))
    .filter((part) => broken.some((one) => sameNorm(one, part)))
    .map((part) => consequenceShown(eyes, part));
  return { restored, addressed: allAddressed(parts) };
};

// ---- one part, one cure ----

export const consequenceOf: typeof C.consequenceOf = (handle, ctx, id) => {
  const seen = consequenceSeen(State.of(handle), ctx, id);
  return seen === null ? refuse("consequence_unknown") : accept(consequenceShown(seen.eyes, seen.kept));
};
export const cureOf: typeof C.cureOf = (handle, ctx, id) => {
  const seen = cureSeen(State.of(handle), ctx, id);
  return seen === null ? refuse("cure_unknown") : accept(cureShown(seen.eyes.showing(), seen.kept));
};

// ---- for a case, which may ask in turn ----

/** Whether one rests on a held finding not yet known to be published: known from the consumer's round on, which has the
 *  finding rest on the edition from then on. The prepared case isn't asked, since it may be what is asking. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
const isPending = (state: State, determination: string): boolean =>
  restsAt(state, latestLook(state, determination).act).some(({ arm }) => arm === "held");

export const determinationsOnFindings: typeof C.determinationsOnFindings = (handle, project, findings) => {
  const state = State.of(handle);
  const found = new Set<string>();
  for (const finding of new Set(findings))
    for (const row of state.rows(
      sql`SELECT DISTINCT d.n, d.determination FROM ${RESTS} r JOIN ${DETERMINATION} d ON d.determination = r.determination WHERE d.project = ${project} AND r.finding = ${finding} AND r.arm <> 'accepted' ORDER BY d.n`,
    ))
      found.add(String(row.determination));
  const asked = new Set<string>(findings);
  return [...found].flatMap((id): ReturnType<typeof C.determinationsOnFindings> => {
    const kept = determinationKept(state, id);
    if (kept === null || supersededBy(state, id) !== null) return [];
    const rests = restsAt(state, latestLook(state, id).act);
    if (!rests.some((one) => isOurs(one) && asked.has(one.finding))) return [];
    const { determination } = kept;
    if (isPending(state, id)) return [{ determination, standing: null, mark: null }];
    const standing = standingShown(wholeEyes(state, kept.project).showing(), kept);
    return [{ determination, standing, mark: markOf(state, [kept]) }];
  });
};

type Outcome = NonNullable<ReturnType<typeof C.outcomeStands>>;
const isLive = (state: State, determination: string): boolean => {
  const kept = determinationKept(state, determination);
  return kept !== null && standingOf(state, kept).is === "live";
};
/** An outcome of these determinations, marked while a case may state it, and them with it. */
function outcomeOf(
  state: State,
  of: Outcome["of"],
  statement: Outcome["statement"],
  stands: Outcome["stands"],
): Outcome {
  const read = of.flatMap((id) => determinationKept(state, id) ?? []);
  return { of, statement, stands, mark: stands === true ? markOf(state, read) : null };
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
  const holds = () => supersededBy(state, by) === null && cureStands(state, cure) && isLive(state, breach);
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
