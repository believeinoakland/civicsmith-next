// Starting: what is registered with other packages, every op provided, and the handle made.
import { bindInboxKind } from "@civicsmith/intake-sources";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import { citationsMovedRun, citedConsumer } from "./citations.ts";
import * as D from "./declare.ts";
import { beforeDeletionRun, deleteForCauseRun } from "./deleting.ts";
import { docketDoorRun, sendToDocketRun, setClaimAsideRun } from "./door.ts";
import {
  declineFilingRun,
  fileToDocketRun,
  filingsRun,
  markPressureRun,
  readFilingRun,
  restateFilingRun,
  takeBackFilingRun,
} from "./entering.ts";
import { producer } from "./items.ts";
import { SUBMISSION_BOUNDS, SUBMISSION_BYTES_MAX } from "./limits.ts";
import { enterCourtOrderRun, withdrawEditionsRun } from "./order.ts";
import { docketOwesRun } from "./owed.ts";
import { placeEntryRun, placingConsumer, placingsRun } from "./placing.ts";
import { prepareEntryRun } from "./prepare.ts";
import { expungeFromDocketRun } from "./removing.ts";
import { isSession, type Run, State } from "./state.ts";
import { lateConsumer } from "./still.ts";
import {
  askForResponsesRun,
  openSuggestedResponsesRun,
  setResponseAsideRun,
  standingOfRun,
  subjectsOfRun,
  suggestResponseRun,
  takeUpResponseRun,
} from "./suggest.ts";
import { accept, type Parser, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startDocket: typeof C.startDocket = (start) => {
  const state = new State(start);
  const held: object = state;
  const kind = (name: string, discardable: boolean) =>
    bindInboxKind(start.sources, {
      name,
      bounds: SUBMISSION_BOUNDS,
      bytesMax: SUBMISSION_BYTES_MAX,
      discardable,
      seen: isSession,
    });
  // A claimed response ends by an owner's act alone, so nobody discards one in the inbox.
  const response = kind("docket_response", false);
  const submission = kind("docket_submission", true);
  if (response.ok && submission.ok) state.inbox = { response: response.value, submission: submission.value };
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["intake/sources", () => response],
    ["intake/sources", () => submission],
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, placingConsumer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, citedConsumer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, lateConsumer(state))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: Parser<A>,
    run: Run<Op<A, T, K, N>>,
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
    provide(D.docketDoor, PARSE.docketDoor, docketDoorRun),
    provide(D.sendToDocket, PARSE.sendToDocket, sendToDocketRun),
    provide(D.setClaimAside, PARSE.setClaimAside, setClaimAsideRun),
    provide(D.fileToDocket, PARSE.fileToDocket, fileToDocketRun),
    provide(D.filings, PARSE.filings, filingsRun),
    provide(D.readFiling, PARSE.readFiling, readFilingRun),
    provide(D.restateFiling, PARSE.restateFiling, restateFilingRun),
    provide(D.takeBackFiling, PARSE.takeBackFiling, takeBackFilingRun),
    provide(D.declineFiling, PARSE.declineFiling, declineFilingRun),
    provide(D.markPressure, PARSE.markPressure, markPressureRun),
    provide(D.askForResponses, PARSE.askForResponses, askForResponsesRun),
    provide(D.suggestResponse, PARSE.suggestResponse, suggestResponseRun),
    provide(D.openSuggestedResponses, PARSE.openSuggestedResponses, openSuggestedResponsesRun),
    provide(D.takeUpResponse, PARSE.takeUpResponse, takeUpResponseRun),
    provide(D.setResponseAside, PARSE.setResponseAside, setResponseAsideRun),
    provide(D.subjectsOf, PARSE.subjectsOf, subjectsOfRun),
    provide(D.standingOf, PARSE.standingOf, standingOfRun),
    provide(D.docketOwes, PARSE.docketOwes, docketOwesRun),
    provide(D.prepareEntry, PARSE.prepareEntry, prepareEntryRun),
    provide(D.placeEntry, PARSE.placeEntry, placeEntryRun),
    provide(D.withdrawEditions, PARSE.withdrawEditions, withdrawEditionsRun),
    provide(D.enterCourtOrder, PARSE.enterCourtOrder, enterCourtOrderRun),
    provide(D.placings, PARSE.placings, placingsRun),
    provide(D.beforeDeletion, PARSE.beforeDeletion, beforeDeletionRun),
    provide(D.deleteForCause, PARSE.deleteForCause, deleteForCauseRun),
    provide(D.citationsMoved, PARSE.citationsMoved, citationsMovedRun),
    provide(D.expungeFromDocket, PARSE.expungeFromDocket, expungeFromDocketRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.Docket);
};
