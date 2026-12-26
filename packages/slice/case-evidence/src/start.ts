// Starting: what is registered with other packages, every op provided, and the handle made; and what the packages above
// read through the handle.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { type CaseDay, dayOf } from "@civicsmith/slice-case-facts";
import type * as C from "../contract.ts";
import { goneConsumer } from "./consumer.ts";
import * as D from "./declare.ts";
import { bytesIn } from "./files.ts";
import { checkRun, homeRun } from "./look.ts";
import { materialIn } from "./material.ts";
import { reachIn } from "./reach.ts";
import { knowsRun, leaveRun, readyRun } from "./ready.ts";
import { statedOn } from "./standing.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startCaseEvidence: typeof C.startCaseEvidence = (start) => {
  const state = new State(start);
  const held: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["kernel/scheduler", () => registerConsumer(start.scheduler, goneConsumer(state))],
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
    provide(D.readyEvidence, PARSE.readyEvidence, readyRun),
    provide(D.leaveOutOfCase, PARSE.leaveOutOfCase, leaveRun),
    provide(D.sayHowTheyKnow, PARSE.sayHowTheyKnow, knowsRun),
    provide(D.homeDetails, PARSE.homeDetails, homeRun),
    provide(D.checkHomeDetails, PARSE.checkHomeDetails, checkRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.Evidencing);
};

export const reachOf: typeof C.reachOf = (evidencing, ctx, asked) => reachIn(State.of(evidencing), ctx, asked);
export const materialOf: typeof C.materialOf = (evidencing, ctx, reach, of) =>
  materialIn(State.of(evidencing), ctx, reach, of);
export const momentOf: typeof C.momentOf = (days, at) => statedOn(days as readonly CaseDay[], at, dayOf);
export const bytesOf: typeof C.bytesOf = (evidencing, ctx, file, range) =>
  bytesIn(State.of(evidencing), ctx, file, range);
