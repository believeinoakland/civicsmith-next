// Starting bias: its bundle's check, edge kind, file references and focus registered with `kernel/record`, its two
// consumers with `kernel/scheduler`, every op provided, and its handle made.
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
import {
  registerCheck,
  registerEdgeKind,
  registerFileReferences,
  registerFocusReader,
} from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type { Bias, BiasStart, RegistrationRefused } from "../contract.ts";
import { adoptRun, withdrawRun } from "./adoptions.ts";
import { CITES_MEANING, setFileReferences, setFocus, setFormed } from "./bundle.ts";
import { debtConsumer, debtsRun, readDebtRun, resolveRun, settlementsRun } from "./debts.ts";
import * as D from "./declare.ts";
import { evidenceRun, keepRun, measuresConsumer } from "./evidence.ts";
import { openingRun } from "./handle.ts";
import { readLensRun, readStandingRun } from "./lens.ts";
import { accept, refuse } from "./outcome.ts";
import { acceptRun, askRun, openProposalsRun, proposeRun, readPolicyRun, setAsideRun } from "./policy.ts";
import { checkRun, createRun, historyRun, listRun, moveRun, readRun, reviseRun } from "./sets.ts";
import { BiasState } from "./state.ts";

/** The consumers' phases: after the packages whose changes a measure counts. */
const DEBT_PHASE = 2;
const MEASURES_PHASE = 3;

/** Takes what bias is given and starts it. Each handler marks bias as serving, closing its slots, and is given its
 *  arguments as the op's parser reads them, so a package's call is held to the same checks as a request from outside. */
// canon:b85yvp — Nothing is refused because a lens exists or changed; only a set's own structure is
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startBias(
  start: BiasStart,
): Outcome<
  Bias,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new BiasState(start);
  const edge = registerEdgeKind(start.record, "bias_cites", CITES_MEANING);
  if (!edge.ok) return refuse("registration_refused", { kernel: "kernel/record", kernelCode: edge.code });
  state.cites = edge.value;
  for (const registered of [
    registerCheck(start.record, setFormed),
    // canon:p80hn5 — A fact from a public document follows that document's visibility
    registerFileReferences(start.record, D.BIAS_TYPE, setFileReferences),
    registerFocusReader(start.record, D.BIAS_TYPE, setFocus(state)),
  ])
    if (!registered.ok) return refuse("registration_refused", { kernel: "kernel/record", kernelCode: registered.code });
  for (const consumer of [debtConsumer(state, DEBT_PHASE), measuresConsumer(state, MEASURES_PHASE)]) {
    const added = registerConsumer(start.scheduler, consumer);
    if (!added.ok) return refuse("registration_refused", { kernel: "kernel/scheduler", kernelCode: added.code });
  }

  const provide = <A, T extends JsonValue, Codes extends string, N extends "look" | "authored" | "propose">(
    op: Op<A, T, Codes, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (state: BiasState, ctx: CallContext, args: A) => Promise<Outcome<T, Codes, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        // A parser's one refusal is among every op's codes.
        return args.ok ? run(state.serve(), ctx, args.value) : (args as unknown as Outcome<T, Codes, OffendingItems>);
      },
      null,
      null,
    );
  const provisions = [
    provide(D.checkBiasSet, D.PARSE.checkBiasSet, checkRun),
    provide(D.createBiasSet, D.PARSE.createBiasSet, createRun),
    provide(D.reviseBiasSet, D.PARSE.reviseBiasSet, reviseRun),
    provide(D.moveBiasSet, D.PARSE.moveBiasSet, moveRun),
    provide(D.readBiasSet, D.PARSE.readBiasSet, readRun),
    provide(D.biasSets, D.PARSE.biasSets, listRun),
    provide(D.biasSetHistory, D.PARSE.biasSetHistory, historyRun),
    provide(D.biasOpeningText, D.PARSE.biasOpeningText, openingRun),
    provide(D.adoptBiasSet, D.PARSE.adoptBiasSet, adoptRun),
    provide(D.withdrawBiasAdoption, D.PARSE.withdrawBiasAdoption, withdrawRun),
    provide(D.readLens, D.PARSE.readLens, readLensRun),
    provide(D.readStatementStanding, D.PARSE.readStatementStanding, readStandingRun),
    provide(D.readBiasDebt, D.PARSE.readBiasDebt, readDebtRun),
    provide(D.biasDebtSettlements, D.PARSE.biasDebtSettlements, settlementsRun),
    provide(D.biasDebts, D.PARSE.biasDebts, debtsRun),
    provide(D.resolveBiasDebt, D.PARSE.resolveBiasDebt, resolveRun),
    provide(D.statementEvidence, D.PARSE.statementEvidence, evidenceRun),
    provide(D.keepStatement, D.PARSE.keepStatement, keepRun),
    provide(D.readPolicy, D.PARSE.readPolicy, readPolicyRun),
    provide(D.proposeStatements, D.PARSE.proposeStatements, proposeRun),
    provide(D.askForPolicyReading, D.PARSE.askForPolicyReading, askRun),
    provide(D.openStatementProposals, D.PARSE.openStatementProposals, openProposalsRun),
    provide(D.acceptStatements, D.PARSE.acceptStatements, acceptRun),
    provide(D.setAsideStatements, D.PARSE.setAsideStatements, setAsideRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("bias: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as Bias);
}
