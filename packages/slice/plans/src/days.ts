// The plan's own days (the contract's rule of that name): which day each comes, whose it is and until when it stands. The
// page, the items and whoever is told of a member who left ask here, and nothing of it is kept: a day ends by the act that
// ends it, a row of the plan's.
import { expandRecurrence } from "@civicsmith/found-civil-time";
import { compareInstants } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { PhaseStood } from "./answers.ts";
import { laidOf, phasesOf } from "./phases.ts";
import { type PlanRows, type ScenarioHeld, type TakenHeld, thingTaken, type WordsAt } from "./rows.ts";
import type { Door } from "./sight.ts";
import type { Claim } from "./told.ts";
import { daysAfter } from "./values.ts";

/** Which days are due while the plan is paused: its day to look again alone. */
// canon:2r91pg — A paused plan carries a reason and an optional date to look again, and what it set running continues
export const DUE_WHILE_PAUSED = {
  checkpoint_due: false,
  review_due: false,
  look_again: true,
  preparation_due: false,
} as const satisfies Record<C.PlanDueCode, boolean>;

/** A day of a plan that hasn't ended, come or still to come: what it is on, and whose. */
export type DayHeld = Claim & {
  readonly day: string;
  /** What, beside the day, makes it the same day: a condition in other words asks anew. */
  readonly same: readonly string[];
} & (
    | {
        readonly code: "checkpoint_due";
        readonly scenario: C.ScenarioId;
        readonly phase: string;
        readonly condition: WordsAt;
      }
    | { readonly code: "review_due" }
    | { readonly code: "look_again" }
    | { readonly code: "preparation_due"; readonly item: C.PlanActId; readonly option: C.OptionId }
  );

/** Who took a thing up last, since an act that a taking up from before doesn't reach over. */
const takenSince = (rows: PlanRows, thing: string, since: number): TakenHeld | null => {
  const taken = rows.takenLast(thing);
  return taken === null || rows.act(taken.act).n < since ? null : taken;
};
const actorOf = (rows: PlanRows, act: string): readonly Actor[] => {
  const { by } = rows.act(act);
  return by === null ? [] : [by];
};

/** Whose a phase's checkpoint is: of who took it up while the phase was there, then of who laid it out. */
export function checkpointClaim(rows: PlanRows, scenario: ScenarioHeld, { phase, turnedOn }: PhaseStood): Claim {
  const thing = thingTaken({ scenario: scenario.scenario, phase: phase.key });
  const taken = takenSince(rows, thing, laidOf(rows, scenario.scenario, phase).there.n);
  return {
    first: [...(taken === null ? [] : actorOf(rows, taken.act)), ...actorOf(rows, scenario.written)],
    on: turnedOn,
  };
}
/** Whose the reviews are: of who took them up, then of who set the rhythm. */
export function reviewClaim(rows: PlanRows): Claim {
  const taken = rows.takenLast(thingTaken({ reviews: true }));
  const set = rows.rhythm === null ? [] : actorOf(rows, rows.rhythm);
  return { first: [...(taken === null ? [] : actorOf(rows, taken.act)), ...set], on: [] };
}
/** Whose a paused plan's day to look again is: of who took it up during this pause, then of who paused the plan. */
export function lookAgainClaim(rows: PlanRows): Claim {
  const taken = takenSince(rows, thingTaken({ lookAgain: true }), rows.act(rows.moved).n);
  return { first: [...(taken === null ? [] : actorOf(rows, taken.act)), ...actorOf(rows, rows.moved)], on: [] };
}

/** The years in which the next day of a rhythm is looked for: a recurrence is expanded two at a time. */
const AHEAD = 50;
/** The next review's day: the first of the rhythm after the later of the last review, the rhythm's setting and the plan's
 *  going on, so that all that came since are one, the first of them. `null` for a plan with no rhythm, with none left of
 *  it, or paused, and where no zone is held. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export function nextReview(rows: PlanRows): string | null {
  const { state } = rows;
  if (rows.rhythm === null || rows.is !== "open") return null;
  const { at, said } = rows.actThat(rows.rhythm, "rhythm");
  const zone = state.given.zone();
  const since = [at, rows.act(rows.moved).at, rows.lastReview ?? at].toSorted(compareInstants).at(-1) ?? at;
  const day = state.today(since);
  if (said.rhythm === null || zone === null || day === null) return null;
  const { rule, from: first } = said.rhythm;
  const on = (value: string) => ({ value, precision: "day", zone }) as const;
  let from = [daysAfter(day, 1), first].toSorted().at(-1) ?? first;
  for (let years = 0; years < AHEAD; years += 2) {
    const to = daysAfter(from, 729);
    const expanded = expandRecurrence({ rrule: rule, dtstart: on(first), zone, from: on(from), to: on(to) });
    if (!("instances" in expanded)) return null;
    const [next] = expanded.instances;
    if (next !== undefined) return next.value.slice(0, 10);
    from = to;
  }
  return null;
}

/** Every day of a plan that hasn't ended, as a door sees them; none that turns on what it may not see. Whether one is due
 *  is `isDue`'s to say. */
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
export async function daysOf(door: Door): Promise<readonly DayHeld[]> {
  const { rows } = door;
  if (rows.is === "closed") return [];
  const inUse = rows.scenarios.filter(({ aside }) => aside === null);
  const checkpoints = await Promise.all(
    inUse.map(async (scenario) =>
      (await phasesOf(door, scenario)).flatMap((stood): readonly DayHeld[] => {
        const { phase, due: day, judged } = stood;
        if (day === null || judged !== null || phase.checkpoint === null) return [];
        const { condition } = phase.checkpoint;
        const its = { scenario: scenario.scenario, phase: phase.key, condition };
        const same = [scenario.scenario, phase.key, condition.act, condition.slot];
        return [{ code: "checkpoint_due", ...its, day, same, ...checkpointClaim(rows, scenario, stood) }];
      }),
    ),
  );
  const review = nextReview(rows);
  const moved = rows.act(rows.moved);
  const again = moved.did === "paused" ? moved.said.lookAgain : null;
  const preparation = rows.preparation.flatMap(({ item, option, stands }): readonly DayHeld[] => {
    const taken = rows.takenLast(thingTaken({ preparation: item }));
    if (stands !== "wanted" || taken === null || taken.by === null) return [];
    const its = { code: "preparation_due", item, option: option as C.OptionId } as const;
    return [{ ...its, day: taken.by, same: [item], first: actorOf(rows, taken.act), on: [] }];
  });
  return [
    ...checkpoints.flat(),
    ...(review === null ? [] : [{ code: "review_due", day: review, same: [], ...reviewClaim(rows) } as const]),
    ...(again === null ? [] : [{ code: "look_again", day: again, same: [], ...lookAgainClaim(rows) } as const]),
    ...preparation,
  ];
}
/** Whether a day has come, in a plan as it goes on: while it is paused only the day to look again is due. */
export function isDue({ is, state }: PlanRows, { code, day }: Pick<DayHeld, "code" | "day">): boolean {
  const today = state.today();
  return today !== null && day <= today && (is === "open" || (is === "paused" && DUE_WHILE_PAUSED[code]));
}
