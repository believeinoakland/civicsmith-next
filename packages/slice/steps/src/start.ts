// Starting steps: a step's kind of row registered with the record, who may see one with the log of looks, its producer
// of items, its consumers, every op provided, and its handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerLeftWords, registerWordsForgetter } from "@civicsmith/kernel-work";
import { registerAuthority } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { alikeRun } from "./alike.ts";
import { consumersOf } from "./consumers.ts";
import { addRun, removeRun, sharedRun, writeRun } from "./costs.ts";
import { remindRun, setDayRun } from "./dates.ts";
import * as D from "./declare.ts";
import { asideRun, endRun, judgeRun, startRun } from "./doing.ts";
import { expungeProposalRun, expungeRun } from "./expunge.ts";
import { behindRun, findsRun, recordRun, tieRun, untieRun } from "./finds.ts";
import { choicesRun, followRun } from "./following.ts";
import { forgetStepWords, takeLeftWords } from "./free-words.ts";
import { stepReader } from "./handle.ts";
import { STEP_ID } from "./ids.ts";
import { producer } from "./items.ts";
import { accept, refuse } from "./outcome.ts";
import { deleteRun, planRun, referRun, rewordRun, unreferRun } from "./planning.ts";
import { acceptRun, askRun, declineRun, openRun, proposeRun } from "./proposals.ts";
import { historyRun, listRun, readRun } from "./reading.ts";
import { StepsState } from "./state.ts";
import { endRun as endWaitRun, setRun as setWaitRun } from "./waits.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startSteps: typeof C.startSteps = (start) => {
  const state = new StepsState(start);
  const held: object = state;
  const handle = held as C.Steps;
  // Drawn now, so that no read has to.
  state.secret();
  const seen = stepReader(handle);
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["kernel/record", () => registerRowKind(start.record, STEP_ID, (id, ctx) => seen(ctx, id))],
    ["slice/looks", () => registerAuthority(start.looks, "step", seen)],
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
    ["kernel/work", () => registerWordsForgetter(start.work, forgetStepWords(state))],
    ["kernel/work", () => registerLeftWords(start.work, takeLeftWords(state))],
    ...consumersOf(state).map((spec) => ["kernel/scheduler", () => registerConsumer(start.scheduler, spec)] as const),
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
    run: (state: StepsState, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<Codes>, OffendingItems>>,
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
    provide(D.alikeSteps, PARSE.alikeSteps, alikeRun),
    provide(D.planStep, PARSE.planStep, planRun),
    provide(D.referStep, PARSE.referStep, referRun),
    provide(D.unreferStep, PARSE.unreferStep, unreferRun),
    provide(D.deleteStep, PARSE.deleteStep, deleteRun),
    provide(D.rewordStep, PARSE.rewordStep, rewordRun),
    provide(D.startStep, PARSE.startStep, startRun),
    provide(D.endStep, PARSE.endStep, endRun),
    provide(D.setStepAside, PARSE.setStepAside, asideRun),
    provide(D.judgeOutcome, PARSE.judgeOutcome, judgeRun),
    provide(D.recordStepLook, PARSE.recordStepLook, recordRun),
    provide(D.tieProduct, PARSE.tieProduct, tieRun),
    provide(D.untieProduct, PARSE.untieProduct, untieRun),
    provide(D.stepFinds, PARSE.stepFinds, findsRun),
    provide(D.stepsBehind, PARSE.stepsBehind, behindRun),
    provide(D.setStepWait, PARSE.setStepWait, setWaitRun),
    provide(D.endStepWait, PARSE.endStepWait, endWaitRun),
    provide(D.setStepDay, PARSE.setStepDay, setDayRun),
    provide(D.remindMeOfStep, PARSE.remindMeOfStep, remindRun),
    provide(D.addStepCost, PARSE.addStepCost, addRun),
    provide(D.removeStepCost, PARSE.removeStepCost, removeRun),
    provide(D.sharedCosts, PARSE.sharedCosts, sharedRun),
    provide(D.writeToSharers, PARSE.writeToSharers, writeRun),
    provide(D.readStep, PARSE.readStep, readRun),
    provide(D.steps, PARSE.steps, listRun),
    provide(D.stepHistory, PARSE.stepHistory, historyRun),
    provide(D.followQuestion, PARSE.followQuestion, followRun),
    provide(D.followChoices, PARSE.followChoices, choicesRun),
    provide(D.proposeStep, PARSE.proposeStep, proposeRun),
    provide(D.askForSteps, PARSE.askForSteps, askRun),
    provide(D.openStepProposals, PARSE.openStepProposals, openRun),
    provide(D.acceptStep, PARSE.acceptStep, acceptRun),
    provide(D.declineStep, PARSE.declineStep, declineRun),
    provide(D.expungeFromStep, PARSE.expungeFromStep, expungeRun),
    provide(D.expungeStepProposal, PARSE.expungeStepProposal, expungeProposalRun),
  ];
  for (const provided of provisions) if (!provided.ok) return refuse(provided.code);
  return accept(handle);
};
