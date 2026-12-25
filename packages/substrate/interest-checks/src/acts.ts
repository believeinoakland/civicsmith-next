// What every act and read of the checks shares: who may act, who has joined a project, and the one transaction each act
// writes in.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Transaction, transact } from "@civicsmith/kernel-store";
import { PRODUCED_BY } from "./declare.ts";
import type { ChecksState } from "./state.ts";

/** Whether the call is a member acting in their own session. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether the call is a member in their own session who administers. */
export const administers = (ctx: CallContext): boolean => isMember(ctx) && ctx.sight.administers;

/** Whether the call's sight holds a project (never as a skeleton), which is not to have joined it. */
export const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);

/** Whether the caller has joined a project, by their own position in it, never by what they see: an administrator who
 *  never joined has not. No one has until the position reader is registered. */
// canon:9vkpjy — Every act on a project checks the actor's own position
export function joined(state: ChecksState, ctx: CallContext, project: string): boolean {
  const position = state.position?.(ctx, project as Id<string>);
  return position === "joined" || position === "owner";
}

/** Runs the work as one transaction in the checks' scope, attributed to the caller. */
export function inTransaction<T, C extends string = never>(
  state: ChecksState,
  ctx: CallContext,
  work: (tx: Transaction) => Outcome<T, C>,
): Outcome<T, C> {
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, work);
}
