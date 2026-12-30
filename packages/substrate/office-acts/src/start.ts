// Starting this package: its ops provided and its handle made; and its two slots.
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
import { registerWordsForgetter } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { askForRun } from "./asking.ts";
import * as D from "./declare.ts";
import { forgetOfficeActsWords } from "./expunged.ts";
import { accept, refuse } from "./outcome.ts";
import { acceptRun, openRun, proposeRun, setAsideRun } from "./proposals.ts";
import { readRun } from "./reading.ts";
import { ActsState } from "./state.ts";
import { stateNoneRun, stateRun, withdrawRun } from "./stating.ts";

type Run<T extends JsonValue> = (
  state: ActsState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, string, OffendingItems>>;

/** Each handler marks the package as serving, which closes its slots, and runs its op's parser first, as the door does,
 *  so a package's call is held to the same checks as a request from outside. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startOfficeActs(
  start: C.OfficeActsStart,
): Outcome<
  C.OfficeActs,
  C.RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new ActsState(start);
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
  for (const provided of [
    provide(D.stateOfAct, stateRun),
    provide(D.stateNoneOfAct, stateNoneRun),
    provide(D.withdrawStatement, withdrawRun),
    provide(D.readOfficeActs, readRun),
    provide(D.askForOfficeActs, askForRun),
    provide(D.proposeToOfficeActs, proposeRun),
    provide(D.openOfficeActsProposals, openRun),
    provide(D.acceptOfficeActsProposal, acceptRun),
    provide(D.setAsideOfficeActsProposal, setAsideRun),
  ]) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("office-acts: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const forgets = registerWordsForgetter(start.work, forgetOfficeActsWords(state));
  if (!forgets.ok) return refuse("registration_refused", { kernel: "kernel/work", kernelCode: forgets.code });
  const held: object = state;
  return accept(held as C.OfficeActs);
}

// canon:g666ab — The machine never names an unstated reason
export function registerTextReader(acts: C.OfficeActs, reader: C.TextReader): Outcome<true, C.SlotClosed> {
  const state = ActsState.of(acts);
  if (state.texts !== null || state.served) return refuse("slot_closed");
  state.texts = reader;
  return accept(true);
}

// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function registerKeptReader(acts: C.OfficeActs, kept: C.KeptReader): Outcome<true, C.SlotClosed> {
  const state = ActsState.of(acts);
  if (state.kept !== null || state.served) return refuse("slot_closed");
  state.kept = kept;
  return accept(true);
}
