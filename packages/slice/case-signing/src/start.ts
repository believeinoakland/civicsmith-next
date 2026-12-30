// Starting: what is registered with other packages, every op provided, and the handle made; and the slot filled after it.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerOpened } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { goOnRun, openRequestsRun, signRun, whatToSignRun } from "./acts.ts";
import { askedToSignRun, askToSignRun } from "./asking.ts";
import { publishingConsumer } from "./consumer.ts";
import * as D from "./declare.ts";
import { producer } from "./items.ts";
import { judgeThinkingRun, thinkingJudgedRun } from "./judging.ts";
import { signingsRun } from "./reads.ts";
import { referencesConsumer } from "./references.ts";
import { State } from "./state.ts";
import { openedReader } from "./thinking.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startCaseSigning: typeof C.startCaseSigning = (start) => {
  const state = new State(start);
  const held: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["slice/project-stances", () => registerOpened(start.stances, openedReader(state))],
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, publishingConsumer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, referencesConsumer(state))],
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
    provide(D.whatToSign, PARSE.whatToSign, whatToSignRun),
    provide(D.openRequests, PARSE.openRequests, openRequestsRun),
    provide(D.signCase, PARSE.signCase, signRun),
    provide(D.goOnPublishing, PARSE.goOnPublishing, goOnRun),
    provide(D.signings, PARSE.signings, signingsRun),
    provide(D.askToSign, PARSE.askToSign, askToSignRun),
    provide(D.askedToSign, PARSE.askedToSign, askedToSignRun),
    provide(D.judgeThinking, PARSE.judgeThinking, judgeThinkingRun),
    provide(D.thinkingJudged, PARSE.thinkingJudged, thinkingJudgedRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.CaseSigning);
};

export const registerOpenRequests: typeof C.registerOpenRequests = (handle, reader) => {
  const state = State.of(handle);
  if (state.requests !== null) return refuse("slot_filled");
  state.requests = reader;
  return accept(true);
};
