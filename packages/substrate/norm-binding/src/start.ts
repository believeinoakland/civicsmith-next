// Starting this package: its row kind registered with `kernel/record`, norms' slot for what stands beside a norm filled,
// its ops provided, and its handle made; and the slot for commitments made under contracts.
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
import { registerRowKind } from "@civicsmith/kernel-record";
import { registerWordsForgetter } from "@civicsmith/kernel-work";
import { registerBesideNorms, type SlotClosed } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { besideNorms, bindsAtRun, outsideOfRun, whomItBindsRun } from "./binding.ts";
import * as D from "./declare.ts";
import { forgetNormsWords } from "./expunged.ts";
import {
  declareBenchmarkRun,
  factSeen,
  recordAdoptionRun,
  recordImpositionRun,
  recordOutsideRun,
  recordRelianceRun,
  withdrawBindingRun,
} from "./facts.ts";
import { accept, refuse } from "./outcome.ts";
import {
  acceptNormsProposalRun,
  proposalsRun,
  proposeToNormsRun,
  readProposalRun,
  setAsideNormsProposalRun,
} from "./proposals.ts";
import { readNormRun } from "./reads.ts";
import { BindingState } from "./state.ts";

type Run<T extends JsonValue> = (
  state: BindingState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, string, OffendingItems>>;

/** Takes what this package is given and starts it. Each handler marks it as serving, closing its slot, and runs its op's
 *  parser first, as the door does, so a package's call is held to the same checks as a request from outside. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startNormBinding(
  start: C.NormBindingStart,
): Outcome<
  C.NormBindings,
  C.RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new BindingState(start);
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  const row = registerRowKind(start.record, D.BINDING_FACT_ID, (id, ctx) => factSeen(state, ctx, id) !== null);
  if (!row.ok) return refuse("registration_refused", { kernel: "kernel/record", kernelCode: row.code });
  const hold = registerBesideNorms(start.norms, besideNorms(state));
  if (!hold.ok) return refuse("registration_refused", { kernel: "substrate/norms", kernelCode: hold.code });
  state.held(hold.value);
  const forgets = registerWordsForgetter(start.work, forgetNormsWords(state));
  if (!forgets.ok) return refuse("registration_refused", { kernel: "kernel/work", kernelCode: forgets.code });
  const held: object = state;
  const provide = <A, T extends JsonValue, Codes extends string, N extends "look" | "authored" | "propose">(
    op: Op<A, T, Codes, N>,
    run: Run<T>,
  ) =>
    provideOp(
      start.ops,
      op,
      (ctx, given) => run(state.serve(), ctx, given) as Promise<Outcome<T, Codes, OffendingItems>>,
      null,
      null,
    );
  const provisions = [
    provide(D.recordAdoption, recordAdoptionRun),
    provide(D.recordImposition, recordImpositionRun),
    provide(D.recordReliance, recordRelianceRun),
    provide(D.recordOutside, recordOutsideRun),
    provide(D.outsideOf, outsideOfRun),
    provide(D.declareBenchmark, declareBenchmarkRun),
    provide(D.bindsAt, bindsAtRun),
    provide(D.whomItBinds, whomItBindsRun),
    provide(D.withdrawBinding, withdrawBindingRun),
    provide(D.proposeToNorms, proposeToNormsRun),
    provide(D.acceptNormsProposal, acceptNormsProposalRun),
    provide(D.setAsideNormsProposal, setAsideNormsProposalRun),
    provide(D.readProposal, readProposalRun),
    provide(D.proposals, proposalsRun),
    provide(D.readNorm, readNormRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("norm-binding: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  return accept(held as C.NormBindings);
}

/** Registers the commitments reader, while none is and no call has been served. */
// canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
export function registerCommitmentsReader(
  bindings: C.NormBindings,
  reader: C.CommitmentsReader,
): Outcome<true, SlotClosed> {
  const state = BindingState.of(bindings);
  if (state.commitments !== null || state.served) return refuse("slot_closed");
  state.commitments = reader;
  return accept(true);
}

/** Registers what tells the editions of one norm, while none is and no call has been served. */
// canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
export function registerEditionsReader(bindings: C.NormBindings, reader: C.EditionsReader): Outcome<true, SlotClosed> {
  const state = BindingState.of(bindings);
  if (state.editions !== null || state.served) return refuse("slot_closed");
  state.editions = reader;
  return accept(true);
}
