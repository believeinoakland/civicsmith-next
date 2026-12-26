// Starting: every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerPlacings } from "@civicsmith/slice-docket";
import type * as C from "../contract.ts";
import { citationsMovedRun, citedConsumer } from "./citations.ts";
import * as D from "./declare.ts";
import { beforeDeletionRun, deleteRun } from "./deleting.ts";
import { expungeRun } from "./expunging.ts";
import { itemProducer } from "./items.ts";
import { letInRun } from "./letting.ts";
import { numbersSaidRun, settleCaseRun, settleFindingRun } from "./numbers.ts";
import { docketOwesRun } from "./owed.ts";
import { placeRun, placingConsumer, stopsPlacing, withdrawRun } from "./placing.ts";
import { placingsRun } from "./placings.ts";
import { prepareRun } from "./prepare.ts";
import { lateConsumer } from "./removed.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startDocketSigning: typeof C.startDocketSigning = (start) => {
  const state = new State(start);
  const held: object = state;
  /** What is registered with other packages, each by the package's name. */
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["slice-docket", () => registerPlacings(start.docket, stopsPlacing(state))],
    ["kernel-scheduler", () => registerConsumer(start.scheduler, placingConsumer(state))],
    ["kernel-scheduler", () => registerConsumer(start.scheduler, citedConsumer(state))],
    ["kernel-scheduler", () => registerConsumer(start.scheduler, lateConsumer(state))],
    ["kernel-notice", () => registerItemProducer(start.items, itemProducer(state))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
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
  const provided = [
    provide(D.prepareEntry, D.PARSE.prepareEntry, prepareRun),
    provide(D.placeEntry, D.PARSE.placeEntry, placeRun),
    provide(D.withdrawEditions, D.PARSE.withdrawEditions, withdrawRun),
    provide(D.placings, D.PARSE.placings, placingsRun),
    provide(D.docketOwes, D.PARSE.docketOwes, docketOwesRun),
    provide(D.citationsMoved, D.PARSE.citationsMoved, citationsMovedRun),
    provide(D.beforeDeletion, D.PARSE.beforeDeletion, beforeDeletionRun),
    provide(D.deleteForCause, D.PARSE.deleteForCause, deleteRun),
    provide(D.letMaterialIn, D.PARSE.letMaterialIn, letInRun),
    provide(D.settleCaseNumbers, D.PARSE.settleCaseNumbers, settleCaseRun),
    provide(D.settleFindingNumbers, D.PARSE.settleFindingNumbers, settleFindingRun),
    provide(D.numbersSaid, D.PARSE.numbersSaid, numbersSaidRun),
    provide(D.expungeReasons, D.PARSE.expungeReasons, expungeRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.DocketSigning);
};
