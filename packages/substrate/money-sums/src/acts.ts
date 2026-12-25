// What every act here shares: who may act, and the one transaction each act writes in.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Transaction, transact } from "@civicsmith/kernel-store";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { PRODUCED_BY } from "./declare.ts";
import type { SumsState } from "./state.ts";

/** Whether the call is a member acting in their own session. */
// canon:j63jg6 — Who does what in money: the member, the system and the assistant
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Runs the work as one transaction in this package's scope, attributed to the caller. */
export function inTransaction<T, C extends string = never>(
  state: SumsState,
  ctx: CallContext,
  work: (tx: Transaction) => Outcome<T, C>,
): Outcome<T, C> {
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, work);
}

/** Whether the call may see a project whose detectors it reads. */
export const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);

/** A contract the call names, an entity of kind `contract`, or `not_a_contract`. */
export function contractOf(state: SumsState, ctx: CallContext, id: string): EntityId | "not_a_contract" {
  const held = entityOf(state.entities, ctx, id);
  return held.ok && held.value.kind === "contract" ? held.value.id : "not_a_contract";
}
