// Starting looks: the log opened where it never was, every op provided, and its handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
  type StandingCheck,
  type StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { Looks, LooksStart } from "../contract.ts";
import * as D from "./declare.ts";
import { expungeWordsRun } from "./expunge.ts";
import { readFrontierRun } from "./frontier.ts";
import {
  leadLookStands,
  listLeadsRun,
  readLeadRun,
  recordLeadLookRun,
  recordLeadRun,
  shareLeadRun,
  shareLeadStands,
} from "./leads.ts";
import { openLog } from "./missing.ts";
import { accept } from "./outcome.ts";
import { carryEarlierShared } from "./shared.ts";
import { LooksState } from "./state.ts";

type Run<A, T extends JsonValue, C extends string> = (
  state: LooksState,
  ctx: CallContext,
  args: A,
) => Promise<Outcome<T, C, OffendingItems>>;

type Stands<C extends string> = (state: LooksState, ctx: CallContext, target: string) => ReturnType<StandingCheck<C>>;

// canon:kj10z9 — A hidden project's run never moves the earliest-look date
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startLooks(
  start: LooksStart,
): Outcome<Looks, OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch> {
  const state = new LooksState(start);
  openLog(state);
  carryEarlierShared(state);
  const provide = <A, T extends JsonValue, C extends string, N extends "look" | "authored">(
    op: Op<A, T, C, N>,
    run: Run<A, T, C>,
    stands: Stands<C> | null = null,
  ) =>
    provideOp(
      state.ops,
      op,
      (ctx, args) => run(state, ctx, args),
      null,
      stands === null ? null : (ctx, target) => stands(state, ctx, target),
    );
  const provisions = [
    provide(D.recordLead, recordLeadRun),
    provide(D.shareLead, shareLeadRun, shareLeadStands),
    provide(D.recordLeadLook, recordLeadLookRun, leadLookStands),
    provide(D.readLead, readLeadRun),
    provide(D.listLeads, listLeadsRun),
    provide(D.expungeWords, expungeWordsRun),
    provide(D.readFrontier, readFrontierRun),
  ];
  for (const provided of provisions) if (!provided.ok) return provided;
  const held: object = state;
  return accept(held as Looks);
}
