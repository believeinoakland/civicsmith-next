// What every act on a step does alike: who may make it, the step as they see it, and what follows of it.
import type { ArgumentsMalformed, CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { askHoldOf, type Transaction } from "@civicsmith/kernel-store";
import type { StepUnknown } from "../contract.ts";
import { stepId } from "./ids.ts";
import { type Answer, accept, type Judged, refuse } from "./outcome.ts";
import { Eyes } from "./sight.ts";
import { actRefused, positionRefused, type StepsState } from "./state.ts";
import type { Step } from "./step.ts";

export type Barred = NotASession | CapabilityMissing | StepUnknown | PositionCode;
export type ActRefused = ArgumentsMalformed | Barred;

/** The step a member acts on, or why they may not: one in a project is acted on by those who joined it. */
export function actedOn(eyes: Eyes, id: unknown): Judged<Step, Barred> {
  const { state, ctx } = eyes;
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const read = stepId(id);
  const step = read === null ? null : eyes.step(read);
  if (step === null) return refuse("step_unknown");
  const position = positionRefused(state, ctx, step.bundle);
  return position === null ? accept(step) : refuse(position);
}

/** Runs an act on a step as it stands in the act's own transaction, and has what follows of it done. */
export async function act<T, C extends string>(
  state: StepsState,
  ctx: CallContext,
  id: unknown,
  work: (tx: Transaction, step: Step, eyes: Eyes) => Judged<T, C>,
): Answer<T, C | Barred> {
  const done = state.transact(ctx, (tx): Judged<T, C | Barred> => {
    const eyes = new Eyes(state, ctx);
    const step = actedOn(eyes, id);
    return step.ok ? work(tx, step.value, eyes) : step;
  });
  if (done.ok) await arm(state.given.scheduler);
  return done;
}

/** Does an act that removes something on no ground that it states, in an asking of the whole team, so that a locked copy
 *  stays while a hold stands that no one is told of. Where the holds can't be read it fails, and nothing goes. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const actRemoving = async <T, C extends string>(
  state: StepsState,
  ctx: CallContext,
  id: unknown,
  work: (tx: Transaction, step: Step, eyes: Eyes) => Judged<T, C>,
): Answer<T, C | Barred> =>
  await askHoldOf(state.given.store, { over: { form: "whole" } }, (hold, isJudged) => {
    if (isJudged && hold.stands === null) throw new Error("steps: whether a hold stands can't be read");
    // It commits before it waits for anything, so in the asking.
    return act(state, ctx, id, work);
  });
