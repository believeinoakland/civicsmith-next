// Starting this package: its producer of items and its consumer registered, every op provided, and its handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import { consumerOf, filesGone } from "./consumer.ts";
import { differRun, dismissRun, noDifferenceRun, reopenRun, wrongRun } from "./deciding.ts";
import * as D from "./declare.ts";
import { producer } from "./items.ts";
import { askRun as askJudgmentsRun, flagRun, proposeRun, toJudgeRun } from "./judging.ts";
import { accept, refuse } from "./outcome.ts";
import { pairsRun } from "./pairing.ts";
import { concludeRun, exploreRun, questionRun, takeUpRun } from "./questions.ts";
import { asideRun, askRun as askRespectsRun, faredRun, openRun, recommendRun } from "./recommendations.ts";
import { ActsState } from "./state.ts";

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startContradictionActs: typeof C.startContradictionActs = (start) => {
  const state = new ActsState(start);
  const held: object = state;
  const produced = registerItemProducer(start.items, producer(state));
  if (!produced.ok) return refuse("registration_refused", { package: "kernel/notice", packageCode: produced.code });
  for (const consumer of [consumerOf(state), filesGone(state)]) {
    const consumed = registerConsumer(start.scheduler, consumer);
    if (!consumed.ok)
      return refuse("registration_refused", { package: "kernel/scheduler", packageCode: consumed.code });
  }

  /** Provides an op whose arguments are read by its own parser first, so that a package's call is held to the same
   *  checks as a request from outside. */
  const provide = <A, T extends JsonValue, Codes extends string, N extends Nature>(
    op: Op<A, T, Codes, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (state: ActsState, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<Codes>, OffendingItems>>,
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
    provide(D.pairsToCompare, PARSE.pairsToCompare, pairsRun),
    provide(D.pairsToJudge, PARSE.pairsToJudge, toJudgeRun),
    provide(D.askForJudgments, PARSE.askForJudgments, askJudgmentsRun),
    provide(D.proposeJudgment, PARSE.proposeJudgment, proposeRun),
    provide(D.flagCandidate, PARSE.flagCandidate, flagRun),
    provide(D.askForRespects, PARSE.askForRespects, askRespectsRun),
    provide(D.recommendRespects, PARSE.recommendRespects, recommendRun),
    provide(D.openRecommendations, PARSE.openRecommendations, openRun),
    provide(D.setAsideRecommendation, PARSE.setAsideRecommendation, asideRun),
    provide(D.howJudgmentsFared, PARSE.howJudgmentsFared, faredRun),
    provide(D.sayHowTheyDiffer, PARSE.sayHowTheyDiffer, differRun),
    provide(D.sayOneIsWrong, PARSE.sayOneIsWrong, wrongRun),
    provide(D.sayNoDifference, PARSE.sayNoDifference, noDifferenceRun),
    provide(D.dismissLead, PARSE.dismissLead, dismissRun),
    provide(D.reopenCandidate, PARSE.reopenCandidate, reopenRun),
    provide(D.takeUpCandidate, PARSE.takeUpCandidate, takeUpRun),
    provide(D.exploreRespect, PARSE.exploreRespect, exploreRun),
    provide(D.concludeCandidate, PARSE.concludeCandidate, concludeRun),
    provide(D.contradictionQuestion, PARSE.contradictionQuestion, questionRun),
  ];
  for (const provided of provisions) if (!provided.ok) return refuse(provided.code);
  return accept(held as C.ContradictionActs);
};
