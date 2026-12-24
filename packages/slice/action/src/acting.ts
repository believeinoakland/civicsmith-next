// What every act on an action does alike: who may make it, the action as they see it, and what follows of it.
import type { ArgumentsMalformed, CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import type { Transaction } from "@civicsmith/kernel-store";
import type { ActionMoved, ActionSeen, ActionUnknown, TextMalformed } from "../contract.ts";
import type { Action } from "./action.ts";
import { actionId } from "./ids.ts";
import { type Answer, accept, type Judged, refuse } from "./outcome.ts";
import { Eyes } from "./sight.ts";
import { type ActionState, actRefused, positionRefused } from "./state.ts";

export type Barred = NotASession | CapabilityMissing | ActionUnknown | PositionCode;
export type ActRefused = ArgumentsMalformed | Barred | TextMalformed;

/** The action a member acts on, or why they may not: one made in a project is acted on by those who joined it. */
export function actedOn(eyes: Eyes, id: unknown): Judged<Action, Barred> {
  const { state, ctx } = eyes;
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const read = actionId(id);
  const action = read === null ? null : eyes.action(read);
  if (action === null) return refuse("action_unknown");
  const position = positionRefused(state, ctx, action.project);
  return position === null ? accept(action) : refuse(position);
}

/** Runs an act in its own transaction, over what the caller sees there, and has what follows of it done. */
export async function act<T, C extends string>(
  state: ActionState,
  ctx: CallContext,
  work: (tx: Transaction, eyes: Eyes) => Judged<T, C>,
): Answer<T, C> {
  const done = state.transact(ctx, (tx): Judged<T, C> => work(tx, new Eyes(state, ctx)));
  if (done.ok) await arm(state.given.scheduler);
  return done;
}

/** Runs an act on an action as it stands in the act's own transaction. */
export const actOn = <T, C extends string>(
  state: ActionState,
  ctx: CallContext,
  id: unknown,
  work: (tx: Transaction, action: Action, eyes: Eyes) => Judged<T, C>,
): Answer<T, C | Barred> =>
  act(state, ctx, (tx, eyes): Judged<T, C | Barred> => {
    const action = actedOn(eyes, id);
    return action.ok ? work(tx, action.value, eyes) : action;
  });

/** How an action reads, by what stands in the place of something else on it. */
// canon:343836 — A write over a stale base is never silently applied
export const seenAs = (state: ActionState, { id, rev }: Action): ActionSeen =>
  sha256(`${state.secret()}\n${id}\n${rev}`).slice(0, 32) as ActionSeen;
export const hasMoved = (state: ActionState, action: Action, seen: string): ActionMoved | null =>
  seenAs(state, action) === seen ? null : "action_moved";
