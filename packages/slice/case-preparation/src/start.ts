// Starting: what is registered with other packages, every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import { agreeRun, withholdRun } from "./agreeing.ts";
import { checkRun } from "./checking.ts";
import { consumer } from "./consumer.ts";
import * as D from "./declare.ts";
import { endRun } from "./ending.ts";
import { expungeRun } from "./expunging.ts";
import { producer } from "./items.ts";
import { prepareRun } from "./preparing.ts";
import { settleRun } from "./settling.ts";
import { listRun, readRun } from "./shown.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startCasePreparation: typeof C.startCasePreparation = (start) => {
  const state = new State(start);
  const held: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, consumer(state))],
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
    provide(D.checkCase, PARSE.checkCase, checkRun),
    provide(D.prepareCase, PARSE.prepareCase, prepareRun),
    provide(D.preparedCases, PARSE.preparedCases, listRun),
    provide(D.readPrepared, PARSE.readPrepared, readRun),
    provide(D.settlePrepared, PARSE.settlePrepared, settleRun),
    provide(D.agreeToCase, PARSE.agreeToCase, agreeRun),
    provide(D.withholdAgreement, PARSE.withholdAgreement, withholdRun),
    provide(D.endHold, PARSE.endHold, endRun),
    provide(D.expungeFromPreparation, PARSE.expungeFromPreparation, expungeRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.Preparing);
};
