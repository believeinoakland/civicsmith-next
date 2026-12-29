// The wrap of a member's act on a plan. It judges the call first and may then wait for what must be waited for
// (`prepare`); and in the transaction that writes it judges all of it again, without waiting, by rows and eyes made
// anew (the contract's rule "acts that meet"). So an act on a plan closed meanwhile is refused, one over an earlier
// reading too, and nothing writes back words expunged meanwhile, since what it works on was read after them.
import type { CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { PlanRows } from "./rows.ts";
import { seenOf } from "./seen.ts";
import { type Door, doorOf, type Eyes } from "./sight.ts";
import type { State } from "./state.ts";
import { tellRecord } from "./surface.ts";
import { accept, naming, refuse, telling } from "./values.ts";
import { beginAct, type Writing } from "./words.ts";

/** What an act writes by: the open transaction, the plan as it stands in it and what the caller sees. */
export type Working = {
  readonly tx: Transaction;
  readonly state: State;
  readonly ctx: CallContext;
  readonly door: Door;
  readonly rows: PlanRows;
  readonly eyes: Eyes;
  readonly at: Instant;
  /** Whether the plan still reads as the caller gave it back; `true` where the act was given no reading. Only an act
   *  that takes an earlier reading (`overStale`) ever finds it `false`. */
  readonly stillSo: boolean;
  /** Begins an act of the caller's. */
  readonly begin: () => Writing;
};
export type DoorRefused = NotASession | CapabilityMissing | PositionCode | C.PlanUnknown | C.PlanClosed | C.PlanMoved;

/** What a refusal to act names: the project where it is of the caller's place in it. */
export const ofProject = (code: NotASession | CapabilityMissing | PositionCode, project: string | null) =>
  code === "not_a_session" || code === "capability_missing" || project === null ? {} : naming(project);
/** Why the caller may not do this act on the plan now, sight before position, and both before how the plan stands. */
function judged(
  state: State,
  ctx: CallContext,
  { plan, seen, overStale }: { readonly plan: string; readonly seen?: string; readonly overStale?: true },
): Outcome<{ readonly door: Door; readonly stillSo: boolean }, DoorRefused, OffendingItems> {
  const door = doorOf(state, ctx, plan);
  if (door === null) return refuse("plan_unknown", naming(plan));
  if (door.refused !== null) return refuse(door.refused, ofProject(door.refused, door.rows.project));
  if (door.rows.is === "closed") return refuse("plan_closed", { ...naming(plan), ...telling({ state: "closed" }) });
  const stillSo = seen === undefined || seenOf(door.rows, door.eyes) === seen;
  return stillSo || overStale === true ? accept({ door, stillSo }) : refuse("plan_moved", naming(plan));
}

type Asked = { readonly plan: string; readonly seen?: string; readonly overStale?: true };
/** Runs an act on a plan in a transaction that is open, another package's too, and waits for nothing: judged, written,
 *  told to the record. What it refuses its caller undoes. */
export function actWithin<R, K extends string>(
  tx: Transaction,
  state: State,
  ctx: CallContext,
  asked: Asked & { readonly write: (working: Working) => Outcome<R, K, OffendingItems> },
): Outcome<R, K | DoorRefused, OffendingItems> {
  // There before what is written is compared, in a copy put back too.
  state.secret(tx);
  const now = judged(state, ctx, asked);
  if (!now.ok) return now;
  const { door, stillSo } = now.value;
  const { rows, eyes } = door;
  const at = state.instant();
  const begin = () => beginAct(tx, state, rows.plan, ctx.caller, at);
  const written = asked.write({ tx, state, ctx, door, rows, eyes, at, stillSo, begin });
  if (written.ok) tellRecord(tx, state, ctx, rows.plan);
  return written;
}

/** Runs an act on a plan, and answers what its `write` did, once the commit has landed. `prepare` may wait, writes
 *  nothing, and is given the plan as the call sees it then; `write` waits for nothing. `arms` is said by an act that
 *  makes work for the consumer. */
// canon:343836 — A write over a stale base is never silently applied
export async function actOn<R, K extends string, P = null>(
  state: State,
  ctx: CallContext,
  asked: Asked & {
    readonly arms?: true;
    readonly prepare?: (door: Door) => Promise<Outcome<P, K, OffendingItems>>;
    readonly write: (working: Working, prepared: P) => Outcome<R, K, OffendingItems>;
  },
): Promise<Outcome<R, K | DoorRefused, OffendingItems>> {
  const first = judged(state, ctx, asked);
  if (!first.ok) return first;
  const prepared = asked.prepare === undefined ? null : await asked.prepare(first.value.door);
  if (prepared !== null && !prepared.ok) return prepared;
  const done = state.transact(ctx, (tx) =>
    actWithin<R, K>(tx, state, ctx, {
      ...asked,
      write: (working) => asked.write(working, (prepared === null ? null : prepared.value) as P),
    }),
  );
  if (done.ok && asked.arms === true) await arm(state.given.scheduler);
  return done;
}

/** The same for an act that puts nothing in the place of what stood, and so is given no reading of the plan, which can't
 *  have moved then. */
export async function actAdding<R, K extends string, P = null>(
  state: State,
  ctx: CallContext,
  asked: Omit<Parameters<typeof actOn<R, K, P>>[2], "seen" | "overStale">,
): Promise<Outcome<R, K | Exclude<DoorRefused, C.PlanMoved>, OffendingItems>> {
  const done = await actOn<R, K, P>(state, ctx, asked);
  if (!done.ok && done.code === "plan_moved") throw new TypeError("plans: an act was given no reading");
  return done as Outcome<R, K | Exclude<DoorRefused, C.PlanMoved>, OffendingItems>;
}
