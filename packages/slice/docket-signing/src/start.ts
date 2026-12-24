// Starting: what is registered with other packages, every op provided, and the handle made.
import { registerPublishedReader } from "@civicsmith/intake-capture";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerPlacings } from "@civicsmith/slice-docket";
import type * as C from "../contract.ts";
import { citationsMovedRun, citedConsumer } from "./citations.ts";
import * as D from "./declare.ts";
import { beforeDeletionRun, deleteForCauseRun } from "./deleting.ts";
import { producer } from "./items.ts";
import { letMaterialInRun } from "./letting-in.ts";
import { docketOwesRun } from "./owed.ts";
import { enterCourtOrderRun, placeEntryRun, placingConsumer, withdrawEditionsRun } from "./placing.ts";
import { placingsRun } from "./placings.ts";
import { prepareEntryRun } from "./prepare.ts";
import { expungeReasonsRun } from "./removing.ts";
import { type Run, State } from "./state.ts";
import { lateConsumer, placesHolding } from "./still.ts";
import { stopsFiling } from "./underway.ts";
import { accept, type Parser, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startDocketSigning: typeof C.startDocketSigning = (start) => {
  const state = new State(start);
  const held: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["slice/docket", () => registerPlacings(start.docket, stopsFiling(state))],
    ["intake/capture", () => registerPublishedReader(start.capturing, (capture) => placesHolding(state, [capture]))],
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
    provide(D.docketOwes, PARSE.docketOwes, docketOwesRun),
    provide(D.prepareEntry, PARSE.prepareEntry, prepareEntryRun),
    provide(D.placeEntry, PARSE.placeEntry, placeEntryRun),
    provide(D.withdrawEditions, PARSE.withdrawEditions, withdrawEditionsRun),
    provide(D.enterCourtOrder, PARSE.enterCourtOrder, enterCourtOrderRun),
    provide(D.placings, PARSE.placings, placingsRun),
    provide(D.beforeDeletion, PARSE.beforeDeletion, beforeDeletionRun),
    provide(D.deleteForCause, PARSE.deleteForCause, deleteForCauseRun),
    provide(D.letMaterialIn, PARSE.letMaterialIn, letMaterialInRun),
    provide(D.citationsMoved, PARSE.citationsMoved, citationsMovedRun),
    provide(D.expungeReasons, PARSE.expungeReasons, expungeReasonsRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.DocketSigning);
};
