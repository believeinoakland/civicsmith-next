// A step as a call reads it: what a list shows, what its page adds, and what of either the call may not see left out.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { costsOf, totalsOf } from "./costs.ts";
import { dayNow, daysBetween } from "./days.ts";
import { STEP_NEARS_DAYS } from "./limits.ts";
import { Eyes } from "./sight.ts";
import { isSession, type StepsState } from "./state.ts";
import { type Step, takenIn, written } from "./step.ts";
import { FOUND, LOOK, OUTCOME, REMINDER } from "./tables.ts";
import { bit, textOrNull } from "./values.ts";
import { isWaiting, waitShown, waitsSeen } from "./waits.ts";
import { stepNow } from "./write.ts";

/** A later look that found what a look of the step's did not. `told` is when it was brought to the step. */
type Later = { readonly at: Instant; readonly told: Instant };

/** The later finds of a step that the call may see, each with the earlier look it answers. */
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
function latersOf(eyes: Eyes, step: string): readonly Later[] {
  return eyes.state
    .rows(
      sql`SELECT look, logged FROM ${LOOK} WHERE step = ${step} AND look IN (SELECT look FROM ${FOUND} WHERE step = ${step})`,
    )
    .flatMap(({ look, logged }) => {
      const later = eyes.look(String(logged)) === null ? null : eyes.later(String(look));
      return later === null
        ? []
        : [{ at: String(later.row.found_at) as Instant, told: String(later.row.told_at) as Instant }];
    });
}

const isAfter = (one: string, other: string): boolean => Date.parse(one) > Date.parse(other);

/** What the step is judged to have done for one of its questions. */
// canon:e4s6q4 — Each question a step serves records its own outcome, by someone working on the question, never by the system
// canon:jehs3j — After later data, a member working on a question may revise the step's outcome for it
function outcomeShown(state: StepsState, step: string, question: QuestionId, laters: readonly Later[]): C.OutcomeShown {
  const row = state.row(sql`SELECT * FROM ${OUTCOME} WHERE step = ${step} AND question = ${question}`);
  if (row === null) return { question, outcome: null, judged: null, foundSince: false };
  const at = String(row.at) as Instant;
  return {
    question,
    outcome: String(row.outcome) as C.StepOutcome,
    judged: {
      by: String(row.by_actor) as Actor,
      at,
      note: bit(row.noted) ? written(state, String(row.act) as C.StepActId) : null,
    },
    foundSince: laters.some((one) => isAfter(one.told, at)),
  };
}
export const outcomeOf = (eyes: Eyes, step: string, question: QuestionId): C.OutcomeShown =>
  outcomeShown(eyes.state, step, question, latersOf(eyes, step));

/** Whether an action the call may see holds a day for a step in its own clock. A reader that fails says no. */
// canon:xenz0n — One date gives one reminder
export function isHeldByAction(eyes: Eyes, step: C.StepId, day: string): boolean {
  try {
    return eyes.state.actions?.holdsDay(eyes.ctx, step, day) === true;
  } catch {
    return false;
  }
}

// canon:2227vx — A step's date changes only how the step looks as it nears, and an overdue one is reported once
function dayShown(eyes: Eyes, step: Step): C.StepDay | null {
  if (step.day === null) return null;
  const { day, act, why, by } = step.day;
  const left = daysBetween(dayNow(eyes.state), day);
  const isOpen = step.state === "planned" || step.state === "under_way";
  return {
    day,
    why: why ? written(eyes.state, act) : null,
    setBy: by,
    stands: !isOpen ? null : left < 0 ? "past" : left <= STEP_NEARS_DAYS ? "near" : "ahead",
    heldByAction: isHeldByAction(eyes, step.id, day),
  };
}

/** Where a step was taken, its questions those the call may see. */
function placeShown(step: Step, questions: readonly QuestionId[]): C.StepPlace {
  if (step.place === "project") return { on: "project", project: step.bundle as Id<string> };
  return { on: step.place, questions };
}

/** A step as a list shows it, but for whether it waits. */
export function listedAtOnce(eyes: Eyes, step: Step): Omit<C.StepListed, "waiting"> {
  const { state } = eyes;
  const questions = eyes.questions(step.id);
  const laters = latersOf(eyes, step.id);
  return {
    step: step.id,
    work: written(state, step.workAct),
    place: placeShown(step, questions),
    takenIn: eyes.named(takenIn(state, step.id)),
    plannedBy: step.plannedBy,
    proposed: step.proposed,
    doer: step.doer,
    state: step.state,
    day: dayShown(eyes, step),
    outcomes: questions.map((question) => outcomeShown(state, step.id, question, laters)),
    foundLater: laters.reduce<Instant | null>((last, { at }) => (last === null || isAfter(at, last) ? at : last), null),
    at: step.at,
    ended: step.closed?.at ?? null,
  };
}
export const listed = async (eyes: Eyes, step: Step): Promise<C.StepListed> => ({
  ...listedAtOnce(eyes, step),
  waiting: await isWaiting(eyes, step.id),
});

/** A step as its page reads it. */
export async function shown(eyes: Eyes, step: Step): Promise<C.StepShown> {
  const { state, ctx } = eyes;
  const waits: C.StepWaitShown[] = [];
  for (const row of waitsSeen(eyes, step.id)) waits.push(await waitShown(eyes, row));
  const costs = costsOf(state, step.id);
  const reminder = isSession(ctx)
    ? state.row(sql`SELECT on_day FROM ${REMINDER} WHERE step = ${step.id} AND member = ${ctx.caller}`)
    : null;
  const { closed } = step;
  return {
    ...listedAtOnce(eyes, step),
    waiting: waits.some((one) => one.state !== "met"),
    closed:
      closed === null
        ? null
        : {
            by: closed.by,
            at: closed.at,
            note: closed.act === null ? null : written(state, closed.act),
            stopped: closed.stopped,
          },
    waits,
    costs,
    totals: totalsOf(costs),
    reminder: textOrNull(reminder?.on_day),
  };
}

/** The step an act has just written, as the member who wrote it reads it. */
export const shownOf = (state: StepsState, ctx: CallContext, id: string): Promise<C.StepShown> =>
  shown(new Eyes(state, ctx), stepNow(state, id));
export const listedOf = (state: StepsState, ctx: CallContext, id: string): Promise<C.StepListed> =>
  listed(new Eyes(state, ctx), stepNow(state, id));
