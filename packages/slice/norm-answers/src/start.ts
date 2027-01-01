// Starting: the consumer registered, every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import { runAsk } from "./asking.ts";
import { consumer } from "./consumer.ts";
import { runAgreeHanded, runSayHanded, runTakeBackHanded } from "./handed.ts";
import { runLay, runReadBeforeLaying } from "./laying.ts";
import { runLeave } from "./leaving.ts";
import * as ops from "./ops.ts";
import { runReadNormAnswers } from "./reading.ts";
import { State } from "./state.ts";
import { runSayOfSums } from "./sums.ts";
import { accept, refuse } from "./values.ts";

export const startNormAnswers: typeof C.startNormAnswers = (start) => {
  const state = State.begin(start);
  const handle: object = state;
  const registered = registerConsumer(start.scheduler, consumer(state));
  if (!registered.ok)
    return refuse("registration_refused", { package: "kernel/scheduler", packageCode: registered.code });
  const provided: readonly ReturnType<typeof provideOp>[] = [
    provide(state, ops.readNormAnswers, ops.PARSE.read, runReadNormAnswers),
    provide(state, ops.readBeforeLaying, ops.PARSE.before, runReadBeforeLaying),
    provide(state, ops.lay, ops.PARSE.lay, runLay),
    provide(state, ops.leaveOut, ops.PARSE.leave, runLeave),
    provide(state, ops.sayOfSums, ops.PARSE.sums, runSayOfSums),
    provide(state, ops.sayHanded, ops.PARSE.sayHanded, runSayHanded),
    provide(state, ops.agreeHanded, ops.PARSE.ofHanded, runAgreeHanded),
    provide(state, ops.takeBackHanded, ops.PARSE.ofHanded, runTakeBackHanded),
    provide(state, ops.askForMissing, ops.PARSE.ask, runAsk),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  state.makeSecret();
  return accept(handle as C.NormAnswers);
};
/** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
  state: State,
  op: Op<A, T, K, N>,
  parse: (input: unknown) => Outcome<A, "arguments_malformed">,
  run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
) =>
  provideOp(
    state.given.ops,
    op,
    async (ctx, given) => {
      const args = parse(given);
      return args.ok ? run(state.during(ctx), ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
    },
    null,
    null,
  );
