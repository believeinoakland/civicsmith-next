// Starting obligations: its obligations registered as a row kind with `kernel/record`, its kinds, their read and its
// answer to a search with `kernel/dimension`, its two consumers with `kernel/scheduler`, every op provided, and its handle made.
import { registerDimension } from "@civicsmith/kernel-dimension";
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
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerWordsForgetter } from "@civicsmith/kernel-work";
import type { Obligations, ObligationsStart, RegistrationRefused } from "../contract.ts";
import { declareRun, fromRuleRun, reviseRun, withdrawRun } from "./acts.ts";
import * as D from "./declare.ts";
import { forgetObligationsWords, obligationsExpunged } from "./expunged.ts";
import { findDeclaration, OBLIGATION_TYPE } from "./find.ts";
import { seenHeld } from "./held.ts";
import { matchRun } from "./matching.ts";
import { setAgainstRun } from "./money.ts";
import { HUB_BOUND, neighboursOf, rederiveOf } from "./neighbours.ts";
import { startedByEventRun } from "./occurrence-at.ts";
import { arisingRun, occurrencesRun } from "./occurrence-reads.ts";
import { accept, refuse } from "./outcome.ts";
import { linkRun, powersRun, usesRun } from "./powers.ts";
import { acceptRun, openObligationsProposalsRun, proposeRun, setAsideObligationsProposalRun } from "./proposals.ts";
import { namesRun, obligationsOfRun, readRun } from "./reads.ts";
import { relationshipsRemoved } from "./removed.ts";
import { ObligationsState } from "./state.ts";
import { transitionsConsumer, transitionsRun } from "./transitions.ts";

type Run<T extends JsonValue, C extends string> = (
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, C, OffendingItems>>;

/** The kinds obligations registers, in the order their names come back. */
const KINDS = [
  { name: "owes", graded: true, hubBound: HUB_BOUND, class: "evidenced" },
  { name: "owed_to", graded: true, hubBound: HUB_BOUND, class: "evidenced" },
  { name: "holds_power", graded: true, hubBound: HUB_BOUND, class: "evidenced" },
  { name: "met_by", graded: true, hubBound: HUB_BOUND, class: "derived" },
  { name: "used_in", graded: true, hubBound: HUB_BOUND, class: "derived" },
] as const;

/** Takes what obligations is given and starts it. An obligation is a row kind whose resolver answers it only where the
 *  call may see everything it rests on, so nobody cites an obligation they cannot see; the rules the record's gate
 *  keeps for a bundle are kept at obligations' one write site, since a row never passes the gate. Each handler marks
 *  obligations as serving, closing its slots, and runs its op's parser first. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:7sqce2 — An office's powers are among what the one exploration walks, each hop cited and graded
// canon:5zj7n7 — Each change of an occurrence's state is recorded, append-only, the one stored exception to deriving occurrences on read
// canon:6jqt37 — Whether an obligation is in force is derived, never stored
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startObligations(
  start: ObligationsStart,
): Outcome<
  Obligations,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new ObligationsState(start);
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  const row = registerRowKind(state.record, D.OBLIGATION_ID, (id, ctx) => seenHeld(state, ctx, id) !== null);
  if (!row.ok) return refuse("registration_refused", { kernel: "record", kernelCode: row.code });
  const registered = registerDimension(state.dimension, {
    recordTypes: [OBLIGATION_TYPE],
    relationshipKinds: KINDS,
    neighbours: (ctx, ask) => neighboursOf(state.serve(), ctx, ask),
    removed: (ctx, ask) => relationshipsRemoved(state.serve(), ctx, ask),
    rederive: (ctx, ask) => rederiveOf(state.serve(), ctx, ask),
    find: findDeclaration(state),
  });
  if (!registered.ok) return refuse("registration_refused", { kernel: "dimension", kernelCode: registered.code });
  const [owes, owedTo, holdsPower, metBy, usedIn] = registered.value;
  if (
    owes === undefined ||
    owedTo === undefined ||
    holdsPower === undefined ||
    metBy === undefined ||
    usedIn === undefined
  )
    throw new TypeError("obligations: the registry named fewer kinds than registered");
  state.kinds = { owes, owedTo, holdsPower, metBy, usedIn };
  for (const spec of [transitionsConsumer(state), obligationsExpunged(state)]) {
    const consumer = registerConsumer(state.scheduler, spec);
    if (!consumer.ok) return refuse("registration_refused", { kernel: "scheduler", kernelCode: consumer.code });
  }
  const forgets = registerWordsForgetter(state.work, forgetObligationsWords(state));
  if (!forgets.ok) return refuse("registration_refused", { kernel: "work", kernelCode: forgets.code });
  const provide = <A, T extends JsonValue, C extends string, N extends "look" | "authored" | "propose">(
    op: Op<A, T, C, N>,
    run: Run<T, C>,
  ) => provideOp(state.ops, op, (ctx, given) => run(state.serve(), ctx, given), null, null);
  const provisions = [
    provide(D.declareObligation, declareRun),
    provide(D.reviseObligation, reviseRun),
    provide(D.withdrawObligation, withdrawRun),
    provide(D.proposeFromRule, fromRuleRun),
    provide(D.readObligation, readRun),
    provide(D.obligationsOf, obligationsOfRun),
    provide(D.namesOfObligations, namesRun),
    provide(D.occurrencesOf, occurrencesRun),
    provide(D.matchOccurrence, matchRun),
    provide(D.transitionsOf, transitionsRun),
    provide(D.arisingIn, arisingRun),
    provide(D.startedByEvent, startedByEventRun),
    provide(D.setAgainst, setAgainstRun),
    provide(D.powersOf, powersRun),
    provide(D.usesOfPower, usesRun),
    provide(D.linkUse, linkRun),
    provide(D.proposeToObligations, proposeRun),
    provide(D.openObligationsProposals, openObligationsProposalsRun),
    provide(D.acceptObligationsProposal, acceptRun),
    provide(D.setAsideObligationsProposal, setAsideObligationsProposalRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("obligations: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as Obligations);
}
