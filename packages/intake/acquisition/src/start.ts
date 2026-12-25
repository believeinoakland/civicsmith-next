// Starting: what is registered with other packages, and the handle made; and the slots, filled after it.
import { registerAbove } from "@civicsmith/intake-interpretation";
import { registerDocumentForgetter } from "@civicsmith/intake-withholding";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerFrontierSource, registerRepairReader } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { readAgainRun, rereadCostRun } from "./asking.ts";
import {
  calibrationsRun,
  measureEngineRun,
  recordCalibrationRun,
  restingOnWorseRun,
  signalEngineRun,
} from "./calibrating.ts";
import { liveRow } from "./calibrations.ts";
import * as D from "./declare.ts";
import { forgetDocument } from "./forgetting.ts";
import { endedProducer, worseProducer } from "./items.ts";
import { heldFrontier } from "./log.ts";
import { calibrationConsumer } from "./measuring.ts";
import { repairReader } from "./repairs.ts";
import { textOfRun } from "./standing.ts";
import { State } from "./state.ts";
import { transcribePagesRun, transcriptionCostRun } from "./transcribing.ts";
import { askedConsumer, readingConsumer } from "./turns.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startAcquisition: typeof C.startAcquisition = (start) => {
  const state = new State(start);
  const above = {
    measured: (engine: string, version: string) => liveRow(state, engine, version) !== null,
    serves: (document: Parameters<State["serves"]>[0]) => state.serves(document),
  };
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["intake/interpretation", () => registerAbove(start.kinds, above)],
    ["slice/looks", () => registerFrontierSource(start.looks, "content", "held", heldFrontier(state))],
    ["slice/looks", () => registerRepairReader(start.looks, "content", repairReader(state))],
    ["intake/withholding", () => registerDocumentForgetter(start.withholding, D.PACKAGE_NAME, forgetDocument(state))],
    ["kernel/notice", () => registerItemProducer(start.items, endedProducer(state))],
    ["kernel/notice", () => registerItemProducer(start.items, worseProducer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, askedConsumer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, readingConsumer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, calibrationConsumer(state))],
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
  const { PARSE } = D;
  const provided = [
    provide(D.rereadCost, PARSE.rereadCost, rereadCostRun),
    provide(D.readAgain, PARSE.readAgain, readAgainRun),
    provide(D.transcriptionCost, PARSE.transcriptionCost, transcriptionCostRun),
    provide(D.transcribePages, PARSE.transcribePages, transcribePagesRun),
    provide(D.textOf, PARSE.textOf, textOfRun),
    provide(D.calibrations, PARSE.calibrations, calibrationsRun),
    provide(D.recordCalibration, PARSE.recordCalibration, recordCalibrationRun),
    provide(D.measureEngine, PARSE.measureEngine, measureEngineRun),
    provide(D.signalEngine, PARSE.signalEngine, signalEngineRun),
    provide(D.restingOnWorse, PARSE.restingOnWorse, restingOnWorseRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(state as object as C.Acquiring);
};

export const registerWorkOrder: typeof C.registerWorkOrder = (acquiring, order) => {
  const state = State.of(acquiring);
  if (state.order !== null) return refuse("work_order_registered");
  state.order = order;
  return accept(true);
};
