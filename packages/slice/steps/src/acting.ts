// What every act on a step does alike: who may make it, the step as they see it, and what follows of it.
import type { ArgumentsMalformed, CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import type { Transaction } from "@civicsmith/kernel-store";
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
