// What every act and read of organisations shares: who may act, who sees members' ties, the hypothesis check, and the
// one transaction each act writes in.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, type Transaction, transact } from "@civicsmith/kernel-store";
import { PRODUCED_BY } from "./declare.ts";
import { refuse } from "./outcome.ts";
import { stringsIn } from "./shapes.ts";
import type { OrgState } from "./state.ts";

/** Whether the call is a member acting in their own session. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether the call is a member in their own session who administers. */
export const administers = (ctx: CallContext): boolean => isMember(ctx) && ctx.sight.administers;

/** Whether the call may see a member's declared ties: that member, or an administrator, each in their own session or
 *  while away; never a caller of the assistant's class, whoever it acts for. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export const seesTiesOf = (ctx: CallContext, member: Actor | string): boolean =>
  (isMember(ctx) || ctx.away) && (ctx.caller === member || ctx.sight.administers);

/** Whether the call's sight holds a project (never as a skeleton), which is not to have joined it. */
export const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);

/** Whether the caller has joined a project, by their own position in it, never by what they see: an administrator who
 *  never joined has not. No one has until the position reader is registered. */
// canon:9vkpjy — Every act on a project checks the actor's own position
export function joined(state: OrgState, ctx: CallContext, project: string): boolean {
  const position = state.slots.position?.(ctx, project as Id<string>);
  return position === "joined" || position === "owner";
}

/** Whether a value from outside names a hypothesis anywhere; refused `hypotheses_unreadable` until the test is
 *  registered, and `hypothesis_cited` naming the id where it does. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
export function hypothesisIn(
  state: OrgState,
  value: unknown,
): Outcome<true, "hypotheses_unreadable" | "hypothesis_cited", OffendingItems> {
  const test = state.slots.hypothesis;
  if (test === null) return refuse("hypotheses_unreadable");
  const named = stringsIn(value).find((one) => test(one as Id<string>));
  return named === undefined ? { ok: true, value: true } : refuse("hypothesis_cited", { items: [named as Id<string>] });
}

/** Runs the work as one transaction in organisations' scope, attributed to the caller. */
export function inTransaction<T, C extends string = never>(
  state: OrgState,
  ctx: CallContext,
  work: (tx: Transaction) => Outcome<T, C>,
): Outcome<T, C> {
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, work);
}
