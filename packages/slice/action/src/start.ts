// Starting action: its type, links, checks and kinds of row registered with the record, its reader of holds given to the
// drafts of cases, its producer of items, its consumers, every op provided, and its handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerCheck, registerEdgeKind, registerFocusReader, registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerDraftHolds } from "@civicsmith/slice-case-drafts";
import type * as C from "../contract.ts";
import { fileRun } from "./calendar.ts";
import { changeReasonedRun, changeRun, moveRun } from "./changing.ts";
import { clocksProposedRun, clocksRun, remindRun, settleClockRun, stateClockRun } from "./clocks.ts";
import { consumersOf } from "./consumers.ts";
import { focusOfAction, publicationHeld } from "./covering.ts";
import * as D from "./declare.ts";
import { claimChecked } from "./document.ts";
import { expungeRun } from "./expunging.ts";
import { beforeReleaseRun, holdsRun, noHoldRun, noticeRun, placeRun, releaseRun } from "./holds.ts";
import { ACTION_TYPE, ENTRY_ID, LINKS, PRESSURE_ID } from "./ids.ts";
import { producer } from "./items.ts";
import { accept, refuse } from "./outcome.ts";
import { markRun, pressuresRun, recordRun } from "./pressure.ts";
import { endPromiseRun, promiseRun } from "./promises.ts";
import { acceptRun, askRun, openRun, proposeRun, setAsideRun } from "./proposing.ts";
import {
  correspondenceRun,
  glanceRun,
  historyRun,
  kindsRun,
  listRun,
  officesRun,
  outlineRun,
  readRun,
  responsesRun,
} from "./reading.ts";
import { noResponseRun, receiptRun, receivedRun, sentRun, takeBackRun } from "./recording.ts";
import { askFromRun, layOutRun, linkRun, notQuotableRun } from "./replying.ts";
import { Eyes } from "./sight.ts";
import { beforeRun, createRun } from "./starting.ts";
import { ActionState } from "./state.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export const startActions: typeof C.startActions = (start) => {
  const state = new ActionState(start);
  const held: object = state;
  const handle = held as C.Actions;
  // Drawn now, so that no read has to.
  state.secret();
  const { record } = start;
  const link = (name: keyof typeof LINKS) => () => {
    const made = registerEdgeKind(record, name, LINKS[name]);
    if (made.ok && name === "action_basis") state.edge = made.value;
    return made;
  };
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ...(Object.keys(LINKS) as (keyof typeof LINKS)[]).map((name) => ["kernel/record", link(name)] as const),
    ["kernel/record", () => registerRowKind(record, ENTRY_ID, (id, ctx) => new Eyes(state, ctx).entry(id))],
    ["kernel/record", () => registerRowKind(record, PRESSURE_ID, (id, ctx) => new Eyes(state, ctx).pressure(id))],
    ["kernel/record", () => registerCheck(record, claimChecked)],
    ["kernel/record", () => registerFocusReader(record, ACTION_TYPE, focusOfAction(state))],
    [
      "slice/case-drafts",
      () => registerDraftHolds(start.caseDrafts, (project, of) => publicationHeld(handle, project, of)),
    ],
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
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
    run: (
      state: ActionState,
      ctx: CallContext,
      args: A,
    ) => Promise<Outcome<NoInfer<T>, NoInfer<Codes>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        state.served = true;
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, Codes, OffendingItems>);
      },
      null,
      null,
    );
  const { PARSE } = D;
  const provisions = [
    provide(D.actionKinds, PARSE.actionKinds, kindsRun),
    provide(D.suggestOffices, PARSE.suggestOffices, officesRun),
    provide(D.beforeStarting, PARSE.beforeStarting, beforeRun),
    provide(D.createAction, PARSE.createAction, createRun),
    provide(D.changeAction, PARSE.changeAction, changeRun),
    provide(D.changeWithReason, PARSE.changeWithReason, changeReasonedRun),
    provide(D.moveAction, PARSE.moveAction, moveRun),
    provide(D.recordSent, PARSE.recordSent, sentRun),
    provide(D.recordReceived, PARSE.recordReceived, receivedRun),
    provide(D.recordNoResponse, PARSE.recordNoResponse, noResponseRun),
    provide(D.recordReceipt, PARSE.recordReceipt, receiptRun),
    provide(D.takeBackEntry, PARSE.takeBackEntry, takeBackRun),
    provide(D.layOutReply, PARSE.layOutReply, layOutRun),
    provide(D.sayNotQuotable, PARSE.sayNotQuotable, notQuotableRun),
    provide(D.linkArisen, PARSE.linkArisen, linkRun),
    provide(D.askFromAction, PARSE.askFromAction, askFromRun),
    provide(D.correspondence, PARSE.correspondence, correspondenceRun),
    provide(D.responsesOf, PARSE.responsesOf, responsesRun),
    provide(D.stateClock, PARSE.stateClock, stateClockRun),
    provide(D.settleClock, PARSE.settleClock, settleClockRun),
    provide(D.clocks, PARSE.clocks, clocksRun),
    provide(D.clocksProposed, PARSE.clocksProposed, clocksProposedRun),
    provide(D.remindMe, PARSE.remindMe, remindRun),
    provide(D.deadlinesFile, PARSE.deadlinesFile, fileRun),
    provide(D.recordPromise, PARSE.recordPromise, promiseRun),
    provide(D.endPromise, PARSE.endPromise, endPromiseRun),
    provide(D.readAction, PARSE.readAction, readRun),
    provide(D.actions, PARSE.actions, listRun),
    provide(D.actionsAtAGlance, PARSE.actionsAtAGlance, glanceRun),
    provide(D.projectActions, PARSE.projectActions, outlineRun),
    provide(D.actionHistory, PARSE.actionHistory, historyRun),
    provide(D.askAboutAction, PARSE.askAboutAction, askRun),
    provide(D.markActionPressure, PARSE.markActionPressure, markRun),
    provide(D.recordPressure, PARSE.recordPressure, recordRun),
    provide(D.pressures, PARSE.pressures, pressuresRun),
    provide(D.placeHold, PARSE.placeHold, placeRun),
    provide(D.beforeReleasing, PARSE.beforeReleasing, beforeReleaseRun),
    provide(D.releaseLitigationHold, PARSE.releaseLitigationHold, releaseRun),
    provide(D.sayNoHoldNeeded, PARSE.sayNoHoldNeeded, noHoldRun),
    provide(D.litigationHolds, PARSE.litigationHolds, holdsRun),
    provide(D.recordHoldNotice, PARSE.recordHoldNotice, noticeRun),
    provide(D.expungeFromAction, PARSE.expungeFromAction, expungeRun),
    provide(D.proposeForAction, PARSE.proposeForAction, proposeRun),
    provide(D.openActionProposals, PARSE.openActionProposals, openRun),
    provide(D.acceptForAction, PARSE.acceptForAction, acceptRun),
    provide(D.setActionProposalAside, PARSE.setActionProposalAside, setAsideRun),
  ];
  for (const provided of provisions) if (!provided.ok) return refuse(provided.code);
  return accept(handle);
};
