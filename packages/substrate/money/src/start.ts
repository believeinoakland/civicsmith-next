// Starting money: its facts registered as a row kind with `kernel/record`, the flow kind, its read and find's with
// `kernel/dimension`, the detectors' consumer with `kernel/scheduler`, every op provided, and its handle made.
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
import type { Money, MoneyStart, RegistrationRefused } from "../contract.ts";
import { contractChecksRun, flowChecksRun, stateParameterRun } from "./checks.ts";
import * as D from "./declare.ts";
import {
  defineDetectorRun,
  detectorResultsRun,
  detectorsConsumer,
  detectorsRun,
  recordGateRun,
  switchDetectorRun,
} from "./detectors.ts";
import { seenRow } from "./facts.ts";
import { moneyFind } from "./find.ts";
import { authorityChainRun, followFlowRun, HUB_BOUND, neighboursOf } from "./flows.ts";
import { fundTypeOfRun, setFundTypeRun } from "./funds.ts";
import { accept, refuse } from "./outcome.ts";
import {
  acceptMoneyProposalRun,
  openMoneyProposalsRun,
  proposeToMoneyRun,
  setAsideMoneyProposalRun,
} from "./proposals.ts";
import { factLabelsOfRun, factsFromPassageRun, moneyOfRun, readFactRun, reconcileRun, summableRun } from "./reads.ts";
import { attestFigureRun, recordFactRun, withdrawFactRun, writeFactsFromTableRun } from "./record.ts";
import { actInSetRun, createSetRun, readSetRun, setsOfRun } from "./sets.ts";
import { MoneyState } from "./state.ts";

type Run<T extends JsonValue, C extends string> = (
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, C, OffendingItems>>;

/** Takes what money is given and starts it. A fact is a row kind whose resolver answers a held fact for any sight: the
 *  record gives it a bare sight, and a fact's sight follows a document's restriction, which no item of `kernel/record`
 *  applies to a bare sight, or a binding, which the resolver judges only for a call's context. Until the record gives
 *  a row kind's resolver the call's context, money's own reads apply the call's sight. Each handler marks money as
 *  serving, closing its slots, and runs its op's parser first. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:qyacpe — Following a flow is a preset of the one exploration, each hop cited and graded
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startMoney(
  start: MoneyStart,
): Outcome<
  Money,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new MoneyState(start);
  // A fact resolves to a call only where the call may see what it rests on, the root document's sight or the binding.
  // canon:m6svhy — A money fact follows its source's visibility
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  const row = registerRowKind(state.record, D.MONEY_FACT_ID, (id, ctx) => seenRow(state, ctx, id) !== null);
  if (!row.ok) return refuse("registration_refused", { kernel: "record", kernelCode: row.code });
  const registered = registerDimension(state.dimension, {
    recordTypes: [D.MONEY_FACT_TYPE],
    relationshipKinds: [{ name: "money_flow", graded: true, hubBound: HUB_BOUND, class: "evidenced" }],
    neighbours: (ctx, ask) => neighboursOf(state.serve(), ctx, ask),
    find: moneyFind(state),
  });
  if (!registered.ok) return refuse("registration_refused", { kernel: "dimension", kernelCode: registered.code });
  const [flow] = registered.value;
  if (flow === undefined) throw new TypeError("money: the registry named no flow kind");
  state.flow = flow;
  const consumer = registerConsumer(state.scheduler, detectorsConsumer(state));
  if (!consumer.ok) return refuse("registration_refused", { kernel: "scheduler", kernelCode: consumer.code });
  const provide = <A, T extends JsonValue, C extends string, N extends "look" | "authored" | "propose">(
    op: Op<A, T, C, N>,
    run: Run<T, C>,
  ) => provideOp(state.ops, op, (ctx, given) => run(state.serve(), ctx, given), null, null);
  const provisions = [
    provide(D.recordFact, recordFactRun),
    provide(D.withdrawFact, withdrawFactRun),
    provide(D.attestFigure, attestFigureRun),
    provide(D.writeFactsFromTable, writeFactsFromTableRun),
    provide(D.readFact, readFactRun),
    provide(D.moneyOf, moneyOfRun),
    provide(D.factsFromPassage, factsFromPassageRun),
    provide(D.factLabelsOf, factLabelsOfRun),
    provide(D.summable, summableRun),
    provide(D.reconcile, reconcileRun),
    provide(D.createSet, createSetRun),
    provide(D.actInSet, actInSetRun),
    provide(D.readSet, readSetRun),
    provide(D.setsOf, setsOfRun),
    provide(D.authorityChain, authorityChainRun),
    provide(D.followFlow, followFlowRun),
    provide(D.setFundType, setFundTypeRun),
    provide(D.fundTypeOf, fundTypeOfRun),
    provide(D.stateCheckParameter, stateParameterRun),
    provide(D.contractChecks, contractChecksRun),
    provide(D.flowChecks, flowChecksRun),
    provide(D.defineDetector, defineDetectorRun),
    provide(D.switchDetector, switchDetectorRun),
    provide(D.recordDetectorGate, recordGateRun),
    provide(D.detectors, detectorsRun),
    provide(D.detectorResults, detectorResultsRun),
    provide(D.proposeToMoney, proposeToMoneyRun),
    provide(D.openMoneyProposals, openMoneyProposalsRun),
    provide(D.acceptMoneyProposal, acceptMoneyProposalRun),
    provide(D.setAsideMoneyProposal, setAsideMoneyProposalRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("money: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as Money);
}
