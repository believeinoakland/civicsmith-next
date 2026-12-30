// Starting this package: its one consumer registered with `kernel/scheduler`, every op provided, its handle made, and the
// slot the composition root fills.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
} from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerWordsForgetter } from "@civicsmith/kernel-work";
import type { SlotClosed } from "@civicsmith/substrate-datasets";
import type * as C from "../contract.ts";
import type { AnalysisProposals, AnalysisProposalsStart, RegistrationRefused, SuggestionsReader } from "../contract.ts";
import { askForAnalysisRun, analysisWorkStands as stands } from "./asking.ts";
import * as D from "./declare.ts";
import { forgetAnalysisWords, proposalsExpunged } from "./expunged.ts";
import { accept, refuse } from "./outcome.ts";
import { acceptProposalRun, openAnalysisProposalsRun, proposeRun, setAsideProposalRun } from "./proposals.ts";
import { ProposalsState } from "./state.ts";

type Run = (
  state: ProposalsState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<JsonValue, string, OffendingItems>>;

/** Takes what this package is given and starts it. Each handler marks it as serving, closing its slot, and runs its op's
 *  parser first. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startAnalysisProposals(
  start: AnalysisProposalsStart,
): Outcome<
  AnalysisProposals,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new ProposalsState(start);
  const added = registerConsumer(state.scheduler, proposalsExpunged(state));
  if (!added.ok) return refuse("registration_refused", { kernel: "scheduler", kernelCode: added.code });
  const forgets = registerWordsForgetter(state.work, forgetAnalysisWords(state));
  if (!forgets.ok) return refuse("registration_refused", { kernel: "work", kernelCode: forgets.code });
  const provide = <A, T extends JsonValue, C extends string, N extends "look" | "authored" | "propose">(
    op: Op<A, T, C, N>,
    run: Run,
  ) =>
    provideOp(
      state.ops,
      op,
      (ctx, given) => run(state.serve(), ctx, given) as Promise<Outcome<T, C, OffendingItems>>,
      null,
      null,
    );
  const provisions = [
    provide(D.askForAnalysis, askForAnalysisRun),
    provide(D.proposeToAnalysis, proposeRun),
    provide(D.openAnalysisProposals, openAnalysisProposalsRun),
    provide(D.acceptAnalysisProposal, acceptProposalRun),
    provide(D.setAsideAnalysisProposal, setAsideProposalRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("analysis-proposals: an op's provision does not match its declaration");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as AnalysisProposals);
}

export function registerSuggestionsReader(
  proposals: AnalysisProposals,
  reader: SuggestionsReader,
): Outcome<true, SlotClosed> {
  const state = ProposalsState.of(proposals);
  if (state.served || state.suggestions !== null) return refuse("slot_closed");
  state.suggestions = reader;
  return accept(true);
}

export const analysisWorkStands: typeof C.analysisWorkStands = (proposals, ctx, project, ask) =>
  stands(ProposalsState.of(proposals).serve(), ctx, project, ask);
