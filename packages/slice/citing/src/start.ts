// Starting: what is registered with other packages, every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { arm, registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerLeftWords, registerWordsForgetter } from "@civicsmith/kernel-work";
import { armQuestions, registerQuestionWake } from "@civicsmith/slice-question-keeping";
import { registerSuggestedVersions } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { hideVersionRun, moveVersionRun, writeVersionRun } from "./accounts.ts";
import { sayWhetherRun, suggestedAgainstRun } from "./against.ts";
import { citationsConsumer } from "./citations.ts";
import { concludeRun } from "./concluding.ts";
import * as D from "./declare.ts";
import { divideRun } from "./dividing.ts";
import { expungeRun } from "./expunging.ts";
import { forgetVersionWords, takeLeftWords } from "./free-words.ts";
import { groupRun } from "./grounds.ts";
import { clearRun } from "./hunches.ts";
import { noticedRun, producer } from "./items.ts";
import { changeRun, citeRun, restoreRun, withdrawRun } from "./legs.ts";
import { adoptRun, keepRun, narrowRun } from "./moves.ts";
import { newerConsumer } from "./newer.ts";
import { partsRun } from "./parts.ts";
import { State } from "./state.ts";
import { applyRun, bearingRun } from "./statements.ts";
import { suggestedReader } from "./suggested.ts";
import { acceptForTeamRun, acceptRun, askRun, openRun, setAsideRun, suggestRun } from "./suggestions.ts";
import { accept, refuse } from "./values.ts";
import { compareRun, versionRun, versionsRun } from "./versions.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armCiting: typeof C.armCiting = (citing) => armQuestions(State.of(citing).given.held);

export const startCiting: typeof C.startCiting = (start) => {
  const state = new State(start);
  const held: object = state;
  /** What is registered with others, each under the name of the package it is registered with. */
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["slice/question-reading", () => registerSuggestedVersions(start.reading, suggestedReader(state))],
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
    ["kernel/work", () => registerWordsForgetter(start.work, forgetVersionWords(state))],
    ["kernel/work", () => registerLeftWords(start.work, takeLeftWords(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, citationsConsumer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, newerConsumer(state))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  registerQuestionWake(start.held, D.PACKAGE_NAME, async () => void (await arm(start.scheduler)));
  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      null,
    );
  const { PARSE } = D;
  const provided = [
    provide(D.citeLeg, PARSE.citeLeg, citeRun),
    provide(D.withdrawLeg, PARSE.withdrawLeg, withdrawRun),
    provide(D.restoreLeg, PARSE.restoreLeg, restoreRun),
    provide(D.changeLeg, PARSE.changeLeg, changeRun),
    provide(D.clearHunch, PARSE.clearHunch, clearRun),
    provide(D.groupLegs, PARSE.groupLegs, groupRun),
    provide(D.versionsOf, PARSE.versionsOf, versionsRun),
    provide(D.readVersion, PARSE.readVersion, versionRun),
    provide(D.compareVersionsOf, PARSE.compareVersionsOf, compareRun),
    provide(D.writeVersion, PARSE.writeVersion, writeVersionRun),
    provide(D.moveVersion, PARSE.moveVersion, moveVersionRun),
    provide(D.hideVersion, PARSE.hideVersion, hideVersionRun),
    provide(D.suggestVersion, PARSE.suggestVersion, suggestRun),
    provide(D.askForVersions, PARSE.askForVersions, askRun),
    provide(D.openSuggestedVersions, PARSE.openSuggestedVersions, openRun),
    provide(D.acceptSuggestedVersion, PARSE.acceptSuggestedVersion, acceptRun),
    provide(D.acceptSuggestedForTeam, PARSE.acceptSuggestedForTeam, acceptForTeamRun),
    provide(D.setAsideSuggestedVersion, PARSE.setAsideSuggestedVersion, setAsideRun),
    provide(D.sayWhetherAgainst, PARSE.sayWhetherAgainst, sayWhetherRun),
    provide(D.suggestedAgainst, PARSE.suggestedAgainst, suggestedAgainstRun),
    provide(D.narrowerParts, PARSE.narrowerParts, partsRun),
    provide(D.narrowLeg, PARSE.narrowLeg, narrowRun),
    provide(D.adoptNewerCopy, PARSE.adoptNewerCopy, adoptRun),
    provide(D.keepCited, PARSE.keepCited, keepRun),
    provide(D.applyStatement, PARSE.applyStatement, applyRun),
    provide(D.statementsBearing, PARSE.statementsBearing, bearingRun),
    provide(D.concludeQuestion, PARSE.concludeQuestion, concludeRun),
    provide(D.divideQuestion, PARSE.divideQuestion, divideRun),
    provide(D.expungeFromQuestion, PARSE.expungeFromQuestion, expungeRun),
    provide(D.newerCopiesNoticed, PARSE.newerCopiesNoticed, noticedRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.Citing);
};
