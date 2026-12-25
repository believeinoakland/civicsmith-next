// What calendar's acts and pages share: who may act, the entity an act names, a transaction in calendar's scope, and
// how many items a page holds.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction, transact } from "@civicsmith/kernel-store";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { PRODUCED_BY } from "./declare.ts";
import { type CalendarState, runIn } from "./state.ts";

/** The most items one page or set holds. */
export const PAGE_MAX = 500;

/** A limit from outside: a whole number from 1 to the most a page holds. */
export const limitOk = (limit: number): boolean => Number.isInteger(limit) && limit >= 1 && limit <= PAGE_MAX;

/** Whether the caller is a member acting in their own session: a machine never holds, confirms or decides. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** The entity named, where entities holds it. */
export function entityHeld(state: CalendarState, ctx: CallContext, value: unknown): EntityId | null {
  const found = entityOf(state.entities, ctx, value);
  return found.ok ? found.value.id : null;
}

/** The next number of a mutable table's sequence, read through the transaction. */
export function nextSeq(tx: Transaction, table: Parameters<typeof sql>[1]): number {
  const [row] = runIn(tx, sql`SELECT coalesce(max(seq), 0) + 1 AS n FROM ${table}`);
  return Number(row?.n ?? 1);
}

/** Runs the work as one transaction in calendar's scope, attributed to the caller. */
export function inTransaction<T, C extends string = never>(
  state: CalendarState,
  ctx: CallContext,
  work: (tx: Transaction) => Outcome<T, C>,
): Outcome<T, C> {
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, work);
}
