// Starting understanding: the resolvers of its three kinds of row registered with the record, its dimension, its producer
// of items and its consumers, every op provided, and its handle made; and the slots the packages above fill.
import { registerDimension } from "@civicsmith/kernel-dimension";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import * as A from "./aspirations.ts";
import * as B from "./bearings.ts";
import { movesOf, orphansOf } from "./consumers.ts";
import { listRun as contactsRun, judgeRun } from "./contacts.ts";
import * as F from "./deciding.ts";
import * as D from "./declare.ts";
import { declarationOf } from "./dimension.ts";
import { expungeRun } from "./expunge.ts";
import * as G from "./goals.ts";
import * as H from "./hypotheses.ts";
import { ASPIRATION_ID, GOAL_ID, HYPOTHESIS_ID } from "./ids.ts";
import { producer } from "./items.ts";
import { keptRun } from "./kept.ts";
import * as N from "./notes.ts";
import { accept, refuse } from "./outcome.ts";
import * as P from "./proposals.ts";
import { deadEndRun, pursuitRun } from "./pursuit.ts";
import * as R from "./reevaluating.ts";
import { Eyes } from "./sight.ts";
import { UnderstandingState } from "./state.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startUnderstanding: typeof C.startUnderstanding = (start) => {
  const state = new UnderstandingState(start);
  const held: object = state;
  // Drawn now, so that no read has to.
  state.secret();
  const seen = (ctx: CallContext) => (ctx.class === "stranger" ? null : new Eyes(state, ctx));
  const registrations: readonly (readonly [string, () => Registered])[] = [
    [
      "kernel/record",
      () => registerRowKind(start.record, HYPOTHESIS_ID, (id, ctx) => (seen(ctx)?.hypothesis(id) ?? null) !== null),
    ],
    [
      "kernel/record",
      () =>
        registerRowKind(start.record, ASPIRATION_ID, (id, ctx) => {
          const eyes = seen(ctx);
          return eyes !== null && A.aspirationSeen(eyes, id) !== null;
        }),
    ],
    [
      "kernel/record",
      () =>
        registerRowKind(start.record, GOAL_ID, (id, ctx) => ctx.class !== "stranger" && G.goalHeld(state, id) !== null),
    ],
    [
      "kernel/dimension",
      () => {
        const kinds = registerDimension(start.dimension, declarationOf(state));
        if (kinds.ok) state.hunch = kinds.value[0] ?? null;
        return kinds;
      },
    ],
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, movesOf(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, orphansOf(state))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }

  /** Provides an op whose arguments are read by its own parser first, so that a package's call is held to the same
   *  checks as a request from outside. */
  const provide = <A, T extends JsonValue, Codes extends string, N extends Nature>(
    op: Op<A, T, Codes, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (
      state: UnderstandingState,
      ctx: CallContext,
      args: A,
    ) => Promise<Outcome<NoInfer<T>, NoInfer<Codes>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, Codes, OffendingItems>);
      },
      null,
      null,
    );
  const { PARSE } = D;
  const provisions = [
    provide(D.holdHypothesis, PARSE.holdHypothesis, H.holdRun),
    provide(D.reviseHypothesis, PARSE.reviseHypothesis, H.reviseRun),
    provide(D.withdrawHypothesis, PARSE.withdrawHypothesis, H.withdrawRun),
    provide(D.hypotheses, PARSE.hypotheses, H.listRun),
    provide(D.readHypothesis, PARSE.readHypothesis, H.readRun),
    provide(D.sayBearing, PARSE.sayBearing, B.sayRun),
    provide(D.weighSideBySide, PARSE.weighSideBySide, B.sideBySideRun),
    provide(D.proposeHypothesis, PARSE.proposeHypothesis, P.proposeRun),
    provide(D.askForHypotheses, PARSE.askForHypotheses, P.askRun),
    provide(D.openHypothesisProposals, PARSE.openHypothesisProposals, P.openRun),
    provide(D.readHypothesisProposal, PARSE.readHypothesisProposal, P.readRun),
    provide(D.takeUpHypothesis, PARSE.takeUpHypothesis, P.takeUpRun),
    provide(D.takeUpHypothesisForTeam, PARSE.takeUpHypothesisForTeam, P.forTeamRun),
    provide(D.setHypothesisAside, PARSE.setHypothesisAside, P.asideRun),
    provide(D.writeNote, PARSE.writeNote, N.writeRun),
    provide(D.reviseNote, PARSE.reviseNote, N.reviseRun),
    provide(D.deleteNote, PARSE.deleteNote, N.deleteRun),
    provide(D.noteBecame, PARSE.noteBecame, N.becameRun),
    provide(D.notes, PARSE.notes, N.listRun),
    provide(D.reevaluationOf, PARSE.reevaluationOf, R.ofRun),
    provide(D.reevaluations, PARSE.reevaluations, R.listRun),
    provide(D.reachedFrom, PARSE.reachedFrom, R.reachedRun),
    provide(D.recordReevaluation, PARSE.recordReevaluation, R.recordRun),
    provide(D.declareAspiration, PARSE.declareAspiration, A.declareRun),
    provide(D.reviseAspiration, PARSE.reviseAspiration, A.reviseRun),
    provide(D.retireAspiration, PARSE.retireAspiration, A.retireRun),
    provide(D.departFromAspiration, PARSE.departFromAspiration, A.departRun),
    provide(D.aspirations, PARSE.aspirations, A.listRun),
    provide(D.readAspiration, PARSE.readAspiration, A.readRun),
    provide(D.contacts, PARSE.contacts, contactsRun),
    provide(D.judgeContact, PARSE.judgeContact, judgeRun),
    provide(D.declareGoal, PARSE.declareGoal, G.declareRun),
    provide(D.reviseGoal, PARSE.reviseGoal, G.reviseRun),
    provide(D.linkObjective, PARSE.linkObjective, G.linkRun),
    provide(D.closeGoal, PARSE.closeGoal, G.closeRun),
    provide(D.readGoal, PARSE.readGoal, G.readRun),
    provide(D.goals, PARSE.goals, G.listRun),
    provide(D.recordDeadEnd, PARSE.recordDeadEnd, deadEndRun),
    provide(D.pursuit, PARSE.pursuit, pursuitRun),
    provide(D.noticedFindings, PARSE.noticedFindings, F.listRun),
    provide(D.readNoticed, PARSE.readNoticed, F.readRun),
    provide(D.noticedDecisions, PARSE.noticedDecisions, F.decisionsRun),
    provide(D.decideNoticed, PARSE.decideNoticed, F.decideRun),
    provide(D.askOfNoticed, PARSE.askOfNoticed, F.askRun),
    provide(D.surfaceNoticed, PARSE.surfaceNoticed, F.surfaceRun),
    provide(D.wordsKept, PARSE.wordsKept, keptRun),
    provide(D.expungeWords, PARSE.expungeWords, expungeRun),
  ];
  for (const provided of provisions) if (!provided.ok) return refuse(provided.code);
  return accept(held as C.Understanding);
};

// ---- the slots ----

// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export const registerFalseAlarms: typeof C.registerFalseAlarms = (understanding, reader) => {
  const state = UnderstandingState.of(understanding);
  if (state.falseAlarms !== null) return refuse("false_alarms_registered");
  state.falseAlarms = reader;
  return accept(true);
};
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const registerOpenGaps: typeof C.registerOpenGaps = (understanding, reader) => {
  const state = UnderstandingState.of(understanding);
  if (state.openGaps !== null) return refuse("open_gaps_registered");
  state.openGaps = reader;
  return accept(true);
};
// canon:z0917b — Pursuit record
export const registerPursuitSource: typeof C.registerPursuitSource = (understanding, name, source) => {
  const state = UnderstandingState.of(understanding);
  if (state.pursuits.has(name)) return refuse("source_taken");
  state.pursuits.set(name, source);
  return accept(true);
};
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
export const registerNoticedSource: typeof C.registerNoticedSource = (understanding, name, reader) => {
  const state = UnderstandingState.of(understanding);
  if (state.noticed.has(name)) return refuse("source_taken");
  state.noticed.set(name, reader);
  return accept(true);
};
