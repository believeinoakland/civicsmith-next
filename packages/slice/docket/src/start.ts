// Starting the docket: its kinds of inbox item bound, its producer of items and its consumers registered, every op
// provided, and its handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import {
  type CallContext,
  type Nature,
  type OffendingItems,
  type Op,
  provideOp,
  type StandingCheck,
} from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import {
  declineRun,
  declineStanding,
  pressureRun,
  pressureStanding,
  restateRun,
  restateStanding,
  takeBackRun,
  takeBackStanding,
} from "./acts.ts";
import { citedConsumer, movedRun } from "./cited.ts";
import * as D from "./declare.ts";
import { fileRun } from "./entering.ts";
import { expungeRun } from "./expunge.ts";
import { listRun, readRun } from "./filing.ts";
import { bindInbox, claimAsideRun, claimAsideStanding, doorRun, sendRun } from "./inbox.ts";
import { producer } from "./items.ts";
import { accept, refuse } from "./outcome.ts";
import { owesRun } from "./owed.ts";
import { beforeRun, deleteRun, orderRun, placeRun, placingConsumer, placingsRun, withdrawRun } from "./placing.ts";
import { prepareRun } from "./prepare.ts";
import { standingRun, subjectsRun } from "./standing.ts";
import { DocketState } from "./state.ts";
import { lateConsumer } from "./still.ts";
import { asideRun, askRun, openRun, suggestRun, takeUpRun } from "./suggestions.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startDocket: typeof C.startDocket = (start) => {
  const state = new DocketState(start);
  const held: object = state;
  const bound = bindInbox(state);
  if (!bound.ok) return refuse("registration_refused", { package: "intake/sources", packageCode: bound.code });
  state.inbox = bound.value;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
    ...[placingConsumer, citedConsumer, lateConsumer].map(
      (consumer) => ["kernel/scheduler", () => registerConsumer(start.scheduler, consumer(state))] as const,
    ),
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
      state: DocketState,
      ctx: CallContext,
      args: A,
    ) => Promise<Outcome<NoInfer<T>, NoInfer<Codes>, OffendingItems>>,
    standing: ((state: DocketState) => StandingCheck<string>) | null = null,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, Codes, OffendingItems>);
      },
      null,
      standing === null ? null : (standing(state) as StandingCheck<Codes>),
    );
  const { PARSE } = D;
  const provisions = [
    provide(D.docketDoor, PARSE.docketDoor, doorRun),
    provide(D.sendToDocket, PARSE.sendToDocket, sendRun),
    provide(D.setClaimAside, PARSE.setClaimAside, claimAsideRun, claimAsideStanding),
    provide(D.fileToDocket, PARSE.fileToDocket, fileRun),
    provide(D.filings, PARSE.filings, listRun),
    provide(D.readFiling, PARSE.readFiling, readRun),
    provide(D.restateFiling, PARSE.restateFiling, restateRun, restateStanding),
    provide(D.takeBackFiling, PARSE.takeBackFiling, takeBackRun, takeBackStanding),
    provide(D.declineFiling, PARSE.declineFiling, declineRun, declineStanding),
    provide(D.markPressure, PARSE.markPressure, pressureRun, pressureStanding),
    provide(D.askForResponses, PARSE.askForResponses, askRun),
    provide(D.suggestResponse, PARSE.suggestResponse, suggestRun),
    provide(D.openSuggestedResponses, PARSE.openSuggestedResponses, openRun),
    provide(D.takeUpResponse, PARSE.takeUpResponse, takeUpRun),
    provide(D.setResponseAside, PARSE.setResponseAside, asideRun),
    provide(D.subjectsOf, PARSE.subjectsOf, subjectsRun),
    provide(D.standingOf, PARSE.standingOf, standingRun),
    provide(D.docketOwes, PARSE.docketOwes, owesRun),
    provide(D.prepareEntry, PARSE.prepareEntry, prepareRun),
    provide(D.placeEntry, PARSE.placeEntry, placeRun),
    provide(D.withdrawEditions, PARSE.withdrawEditions, withdrawRun),
    provide(D.enterCourtOrder, PARSE.enterCourtOrder, orderRun),
    provide(D.placings, PARSE.placings, placingsRun),
    provide(D.beforeDeletion, PARSE.beforeDeletion, beforeRun),
    provide(D.deleteForCause, PARSE.deleteForCause, deleteRun),
    provide(D.citationsMoved, PARSE.citationsMoved, movedRun),
    provide(D.expungeFromDocket, PARSE.expungeFromDocket, expungeRun),
  ];
  for (const provided of provisions) if (!provided.ok) return refuse(provided.code);
  return accept(held as C.Docket);
};
