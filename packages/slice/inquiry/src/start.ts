// Starting inquiry: its checks, edge kinds, file references, focus and release registered with `kernel/record`, its
// dimension, its producer of items, its consumers, every op provided, and its handle made.

import { registerDimension } from "@civicsmith/kernel-dimension";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import {
  registerCheck,
  registerEdgeKind,
  registerFileReferences,
  registerFocusReader,
  registerReleaseJudge,
} from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import {
  makeTeamRun,
  mayRelease,
  openRun,
  personsRun,
  rewordRun,
  surfaceRun,
  takeUpForTeamRun,
  takeUpRun,
  tieRun,
} from "./asking.ts";
import { changeRun, citeRun, clearRun, groupRun, hunchesRun, restoreRun, withdrawRun } from "./citing.ts";
import { consumersOf } from "./consumers.ts";
import * as D from "./declare.ts";
import { drawingsRun } from "./drawings.ts";
import { expungeRun } from "./expunge.ts";
import { findDeclaration, HUNCH_KIND, neighboursOf } from "./find.ts";
import { fileReferences, focusReader, questionFormed } from "./formed.ts";
import { INQUIRY_TYPE, INQUIRY_TYPES } from "./ids.ts";
import { producer } from "./items.ts";
import { applyRun, bearingRun } from "./lensing.ts";
import { asideRun, concludeRun, divideRun, reopenRun } from "./life.ts";
import { adoptRun, keepRun, narrowRun, noticedRun, partsRun } from "./narrowing.ts";
import { accept, refuse } from "./outcome.ts";
import { questionOf } from "./question.ts";
import { conclusionConditions, historyRun, listRun as questionsRun, readRun, restingRun } from "./reads.ts";
import { InquiryState } from "./state.ts";
import { acceptRun, askRun, openProposalsRun, setAsideRun, suggestRun } from "./suggestions.ts";
import { compareRun, hideRun, listRun, moveRun, readVersionRun, strengthRun, whatIfRun, writeRun } from "./versions.ts";
import { answerRun, remindRun, setRun } from "./waits.ts";
import { EDGE_MEANING } from "./write.ts";

type Refused = { readonly ok: false; readonly code: string };
/** Runs registrations in turn, answering the first that was refused. */
function first(...steps: readonly (() => { readonly ok: true } | Refused)[]): Refused | null {
  for (const step of steps) {
    const done = step();
    if (!done.ok) return done;
  }
  return null;
}

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const startInquiry: typeof C.startInquiry = (start) => {
  const state = new InquiryState(start);
  const { record } = start;
  const [rests, relies, divided] = [
    registerEdgeKind(record, "rests_on", EDGE_MEANING.rests),
    registerEdgeKind(record, "relies_on", EDGE_MEANING.relies),
    registerEdgeKind(record, "divided_from", EDGE_MEANING.divided),
  ];
  const refusedBy = (name: string, refused: Refused) =>
    refuse("registration_refused", { package: name, code: refused.code }) as never;
  for (const edge of [rests, relies, divided]) if (!edge.ok) return refusedBy("kernel/record", edge);
  if (rests.ok && relies.ok && divided.ok)
    state.edges = { rests: rests.value, relies: relies.value, divided: divided.value };

  const onRecord = first(
    () => registerCheck(record, questionFormed(state)),
    ...INQUIRY_TYPES.flatMap(({ name }) => [
      () => registerFileReferences(record, name, fileReferences),
      () => registerFocusReader(record, name, focusReader(state)),
      () =>
        registerReleaseJudge(record, name, (ctx, bundle) => {
          const question = questionOf(state, ctx, bundle);
          return question !== null && mayRelease(state, ctx, question);
        }),
    ]),
  );
  if (onRecord !== null) return refusedBy("kernel/record", onRecord);
  const kind = registerDimension(start.dimension, {
    recordTypes: [INQUIRY_TYPE],
    relationshipKinds: [HUNCH_KIND],
    neighbours: (ctx, ask) => {
      const [name] = kind.ok ? kind.value : [];
      if (name === undefined) throw new TypeError("inquiry: its kind of relationship was never registered");
      return neighboursOf(state, name, ctx, ask);
    },
    find: findDeclaration(state),
  });
  if (!kind.ok) return refusedBy("kernel/dimension", kind);
  const told = registerItemProducer(start.items, producer(state));
  if (!told.ok) return refusedBy("kernel/notice", told);
  for (const spec of consumersOf(state)) {
    const added = registerConsumer(start.scheduler, spec);
    if (!added.ok) return refusedBy("kernel/scheduler", added);
  }

  /** Provides an op whose arguments are read by its own parser first, so that a package's call is held to the same
   *  checks as a request from outside. */
  const provide = <A, T extends JsonValue, Codes extends string, N extends Nature>(
    op: Op<A, T, Codes, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (
      state: InquiryState,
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
    provide(D.personsNamed, PARSE.personsNamed, personsRun),
    provide(D.openQuestion, PARSE.openQuestion, openRun),
    provide(D.surfaceQuestion, PARSE.surfaceQuestion, surfaceRun),
    provide(D.takeUpQuestion, PARSE.takeUpQuestion, takeUpRun),
    provide(D.takeUpForTeam, PARSE.takeUpForTeam, takeUpForTeamRun),
    provide(D.rewordQuestion, PARSE.rewordQuestion, rewordRun),
    provide(D.tieSubjects, PARSE.tieSubjects, tieRun),
    provide(D.makeTeamQuestion, PARSE.makeTeamQuestion, makeTeamRun),
    provide(D.citeLeg, PARSE.citeLeg, citeRun),
    provide(D.withdrawLeg, PARSE.withdrawLeg, withdrawRun),
    provide(D.restoreLeg, PARSE.restoreLeg, restoreRun),
    provide(D.changeLeg, PARSE.changeLeg, changeRun),
    provide(D.clearHunch, PARSE.clearHunch, clearRun),
    provide(D.hunchesToClear, PARSE.hunchesToClear, hunchesRun),
    provide(D.groupLegs, PARSE.groupLegs, groupRun),
    provide(D.strengthOf, PARSE.strengthOf, strengthRun),
    provide(D.whatIf, PARSE.whatIf, whatIfRun),
    provide(D.versionsOf, PARSE.versionsOf, listRun),
    provide(D.readVersion, PARSE.readVersion, readVersionRun),
    provide(D.compareVersionsOf, PARSE.compareVersionsOf, compareRun),
    provide(D.writeVersion, PARSE.writeVersion, writeRun),
    provide(D.moveVersion, PARSE.moveVersion, moveRun),
    provide(D.hideVersion, PARSE.hideVersion, hideRun),
    provide(D.suggestVersion, PARSE.suggestVersion, suggestRun),
    provide(D.askForVersions, PARSE.askForVersions, askRun),
    provide(D.openSuggestedVersions, PARSE.openSuggestedVersions, openProposalsRun),
    provide(D.acceptSuggestedVersion, PARSE.acceptSuggestedVersion, acceptRun),
    provide(D.setAsideSuggestedVersion, PARSE.setAsideSuggestedVersion, setAsideRun),
    provide(D.narrowerParts, PARSE.narrowerParts, partsRun),
    provide(D.narrowLeg, PARSE.narrowLeg, narrowRun),
    provide(D.adoptNewerCopy, PARSE.adoptNewerCopy, adoptRun),
    provide(D.keepCited, PARSE.keepCited, keepRun),
    provide(D.newerCopiesNoticed, PARSE.newerCopiesNoticed, noticedRun),
    provide(D.applyStatement, PARSE.applyStatement, applyRun),
    provide(D.statementsBearing, PARSE.statementsBearing, bearingRun),
    provide(D.concludeQuestion, PARSE.concludeQuestion, (of, ctx, args) =>
      concludeRun(of, ctx, args, (question) => conclusionConditions(of, ctx, question)),
    ),
    provide(D.reopenQuestion, PARSE.reopenQuestion, reopenRun),
    provide(D.setQuestionAside, PARSE.setQuestionAside, asideRun),
    provide(D.divideQuestion, PARSE.divideQuestion, divideRun),
    provide(D.expungeFromQuestion, PARSE.expungeFromQuestion, expungeRun),
    provide(D.setWait, PARSE.setWait, setRun),
    provide(D.answerWait, PARSE.answerWait, answerRun),
    provide(D.remindMeOfWait, PARSE.remindMeOfWait, remindRun),
    provide(D.drawingsOf, PARSE.drawingsOf, drawingsRun),
    provide(D.readQuestion, PARSE.readQuestion, readRun),
    provide(D.questions, PARSE.questions, questionsRun),
    provide(D.questionHistory, PARSE.questionHistory, historyRun),
    provide(D.restingOn, PARSE.restingOn, restingRun),
  ];
  for (const provided of provisions) if (!provided.ok) return refuse(provided.code);
  const held: object = state;
  return accept(held as C.Inquiries);
};
